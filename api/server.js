import { createServer } from 'node:http'
import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto'
import { Buffer } from 'node:buffer'
import process from 'node:process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { products as seedProducts } from '../src/data/products.js'

const root = dirname(fileURLToPath(import.meta.url))
loadLocalEnv()
const databasePath = resolve(root, 'data', 'db.json')
const port = Number(process.env.API_PORT || 3001)
const allowedOrigins = new Set(['http://localhost:5173', 'http://127.0.0.1:5173'])

function loadLocalEnv() {
  const envPath = resolve(root, '.env')
  if (!existsSync(envPath)) return
  for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '')
  }
}

function initialDatabase() {
  return { products: structuredClone(seedProducts), users: [], sessions: [], resetTokens: [], carts: [], orders: [] }
}

function readDatabase() {
  mkdirSync(dirname(databasePath), { recursive: true })
  if (!existsSync(databasePath)) writeFileSync(databasePath, JSON.stringify(initialDatabase(), null, 2))
  return JSON.parse(readFileSync(databasePath, 'utf8'))
}

function writeDatabase(database) {
  writeFileSync(databasePath, JSON.stringify(database, null, 2))
}

function digest(value) {
  return createHash('sha256').update(value).digest('hex')
}

function passwordRecord(password) {
  const salt = randomBytes(16).toString('hex')
  const hash = scryptSync(password, salt, 64).toString('hex')
  return { salt, hash }
}

function verifyPassword(password, user) {
  const actual = Buffer.from(scryptSync(password, user.salt, 64).toString('hex'), 'hex')
  const expected = Buffer.from(user.passwordHash, 'hex')
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role }
}

function issueSession(database, user) {
  const token = randomBytes(32).toString('base64url')
  const expiresAt = Date.now() + 1000 * 60 * 60 * 24 * 30
  database.sessions = database.sessions.filter((session) => session.expiresAt > Date.now())
  database.sessions.push({ tokenHash: digest(token), userId: user.id, expiresAt })
  return { token, expiresAt }
}

function getUser(request, database) {
  const token = request.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1]
  if (!token) return null
  const session = database.sessions.find((entry) => entry.tokenHash === digest(token) && entry.expiresAt > Date.now())
  return session ? database.users.find((user) => user.id === session.userId) ?? null : null
}

function requireUser(request, database, role) {
  const user = getUser(request, database)
  if (!user) throw Object.assign(new Error('Sign in to continue.'), { status: 401 })
  if (role && user.role !== role) throw Object.assign(new Error('You do not have permission to do that.'), { status: 403 })
  return user
}

function parseBody(request) {
  return new Promise((resolveBody, reject) => {
    let raw = ''
    request.on('data', (chunk) => {
      raw += chunk
      if (raw.length > 64 * 1024) reject(Object.assign(new Error('Request body is too large.'), { status: 413 }))
    })
    request.on('end', () => {
      if (!raw) return resolveBody({})
      try { resolveBody(JSON.parse(raw)) } catch { reject(Object.assign(new Error('Request body must be valid JSON.'), { status: 400 })) }
    })
    request.on('error', reject)
  })
}

function send(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  response.end(JSON.stringify(body))
}

function productPayload(input, existing = {}) {
  const name = String(input.name ?? existing.name ?? '').trim()
  const category = String(input.category ?? existing.category ?? '').trim()
  const priceValue = Number(input.priceValue ?? existing.priceValue)
  const image = String(input.image ?? existing.image ?? '').trim()
  const description = String(input.description ?? existing.description ?? '').trim()
  if (!name || name.length > 100) throw Object.assign(new Error('Product name is required and must be under 100 characters.'), { status: 400 })
  if (!['Cakes', 'Cupcakes', 'Pastries', 'Gift boxes'].includes(category)) throw Object.assign(new Error('Choose a valid product category.'), { status: 400 })
  if (!Number.isSafeInteger(priceValue) || priceValue < 1) throw Object.assign(new Error('Enter a valid price.'), { status: 400 })
  if (!/^photo-[a-zA-Z0-9-]+$/.test(image)) throw Object.assign(new Error('Enter a valid Unsplash image ID.'), { status: 400 })
  if (!description) throw Object.assign(new Error('Product description is required.'), { status: 400 })
  return { name, category, priceValue, price: `₦${priceValue.toLocaleString('en-NG')}`, image, description, label: String(input.label ?? existing.label ?? 'NEW').trim().slice(0, 24), size: String(input.size ?? existing.size ?? '6–8 slices').trim(), preparation: String(input.preparation ?? existing.preparation ?? 'Please allow 48 hours for preparation.').trim() }
}

function cartView(database, cart) {
  const items = cart.items.map(({ productId, quantity }) => {
    const product = database.products.find((entry) => entry.id === productId)
    return product ? { ...product, quantity } : null
  }).filter(Boolean)
  return { id: cart.id, items, count: items.reduce((sum, item) => sum + item.quantity, 0), subtotal: items.reduce((sum, item) => sum + item.quantity * item.priceValue, 0) }
}

function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.ADMIN_PASSWORD
  if (!email || !password) return
  if (password.length < 12) throw new Error('ADMIN_PASSWORD must contain at least 12 characters.')
  const database = readDatabase()
  const found = database.users.find((user) => user.email === email)
  if (found) {
    found.role = 'admin'
    writeDatabase(database)
    return
  }
  const credentials = passwordRecord(password)
  database.users.push({ id: randomBytes(12).toString('hex'), name: 'Shaytee Admin', email, role: 'admin', salt: credentials.salt, passwordHash: credentials.hash, createdAt: new Date().toISOString() })
  writeDatabase(database)
}

async function handle(request, response) {
  const origin = request.headers.origin
  if (origin && allowedOrigins.has(origin)) response.setHeader('Access-Control-Allow-Origin', origin)
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  response.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS')
  if (request.method === 'OPTIONS') return send(response, 204, {})

  try {
    const url = new URL(request.url, `http://${request.headers.host || 'localhost'}`)
    const parts = url.pathname.split('/').filter(Boolean).map(decodeURIComponent)
    if (parts[0] !== 'api') return send(response, 404, { error: 'Route not found.' })
    if (parts[1] === 'health' && request.method === 'GET') return send(response, 200, { ok: true })
    const database = readDatabase()
    database.resetTokens ??= []
    const body = ['POST', 'PUT', 'PATCH'].includes(request.method) ? await parseBody(request) : {}

    if (parts[1] === 'auth' && parts[2] === 'signup' && request.method === 'POST') {
      const name = String(body.name ?? '').trim()
      const email = String(body.email ?? '').trim().toLowerCase()
      const password = String(body.password ?? '')
      if (name.length < 2 || name.length > 100) throw Object.assign(new Error('Enter your name.'), { status: 400 })
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw Object.assign(new Error('Enter a valid email address.'), { status: 400 })
      if (password.length < 8 || password.length > 128) throw Object.assign(new Error('Password must be at least 8 characters.'), { status: 400 })
      if (database.users.some((user) => user.email === email)) throw Object.assign(new Error('An account with that email already exists.'), { status: 409 })
      const credentials = passwordRecord(password)
      const user = { id: randomBytes(12).toString('hex'), name, email, role: 'customer', salt: credentials.salt, passwordHash: credentials.hash, createdAt: new Date().toISOString() }
      database.users.push(user)
      const session = issueSession(database, user)
      writeDatabase(database)
      return send(response, 201, { user: publicUser(user), ...session })
    }

    if (parts[1] === 'auth' && parts[2] === 'login' && request.method === 'POST') {
      const email = String(body.email ?? '').trim().toLowerCase()
      const user = database.users.find((entry) => entry.email === email)
      if (!user || !verifyPassword(String(body.password ?? ''), user)) throw Object.assign(new Error('Email or password is incorrect.'), { status: 401 })
      const session = issueSession(database, user)
      writeDatabase(database)
      return send(response, 200, { user: publicUser(user), ...session })
    }

    if (parts[1] === 'auth' && parts[2] === 'me' && request.method === 'GET') {
      const user = requireUser(request, database)
      return send(response, 200, { user: publicUser(user) })
    }

    if (parts[1] === 'auth' && parts[2] === 'logout' && request.method === 'POST') {
      const token = request.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1]
      database.sessions = database.sessions.filter((session) => session.tokenHash !== digest(token || ''))
      writeDatabase(database)
      return send(response, 200, { ok: true })
    }

    if (parts[1] === 'auth' && parts[2] === 'forgot-password' && request.method === 'POST') {
      const email = String(body.email ?? '').trim().toLowerCase()
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw Object.assign(new Error('Enter a valid email address.'), { status: 400 })
      const user = database.users.find((entry) => entry.email === email)
      if (user) {
        const token = randomBytes(32).toString('base64url')
        database.resetTokens = database.resetTokens.filter((entry) => entry.userId !== user.id && entry.expiresAt > Date.now())
        database.resetTokens.push({ tokenHash: digest(token), userId: user.id, expiresAt: Date.now() + 30 * 60 * 1000 })
        writeDatabase(database)
        console.log(`Local password reset link for ${email}: http://localhost:5173/reset-password?token=${token}`)
      }
      return send(response, 200, { message: 'If an account exists for that email, a reset link has been prepared. In local development, check the API terminal for the link.' })
    }

    if (parts[1] === 'auth' && parts[2] === 'reset-password' && request.method === 'POST') {
      const token = String(body.token ?? '')
      const password = String(body.password ?? '')
      if (password.length < 8 || password.length > 128) throw Object.assign(new Error('Password must be at least 8 characters.'), { status: 400 })
      const reset = database.resetTokens.find((entry) => entry.tokenHash === digest(token) && entry.expiresAt > Date.now())
      if (!reset) throw Object.assign(new Error('This reset link is invalid or expired. Request a new one.'), { status: 400 })
      const user = database.users.find((entry) => entry.id === reset.userId)
      if (!user) throw Object.assign(new Error('This reset link is invalid or expired. Request a new one.'), { status: 400 })
      const credentials = passwordRecord(password)
      user.salt = credentials.salt
      user.passwordHash = credentials.hash
      database.resetTokens = database.resetTokens.filter((entry) => entry.userId !== user.id)
      database.sessions = database.sessions.filter((entry) => entry.userId !== user.id)
      writeDatabase(database)
      return send(response, 200, { ok: true })
    }

    if (parts[1] === 'products' && parts.length === 2 && request.method === 'GET') return send(response, 200, { products: database.products })
    if (parts[1] === 'products' && parts.length === 2 && request.method === 'POST') {
      requireUser(request, database, 'admin')
      const product = productPayload(body)
      product.id = Math.max(0, ...database.products.map((entry) => entry.id)) + 1
      database.products.push(product)
      writeDatabase(database)
      return send(response, 201, { product })
    }
    if (parts[1] === 'products' && parts.length === 3) {
      const id = Number(parts[2])
      const index = database.products.findIndex((entry) => entry.id === id)
      if (index < 0) throw Object.assign(new Error('Product not found.'), { status: 404 })
      if (request.method === 'GET') return send(response, 200, { product: database.products[index] })
      requireUser(request, database, 'admin')
      if (request.method === 'PUT' || request.method === 'PATCH') {
        database.products[index] = { ...productPayload(body, database.products[index]), id }
        writeDatabase(database)
        return send(response, 200, { product: database.products[index] })
      }
      if (request.method === 'DELETE') {
        database.products.splice(index, 1)
        for (const cart of database.carts) cart.items = cart.items.filter((item) => item.productId !== id)
        writeDatabase(database)
        return send(response, 200, { ok: true })
      }
    }

    if (parts[1] === 'carts' && parts.length === 2 && request.method === 'POST') {
      const cart = { id: randomBytes(18).toString('base64url'), items: [], updatedAt: new Date().toISOString() }
      database.carts.push(cart)
      writeDatabase(database)
      return send(response, 201, { cart: cartView(database, cart) })
    }
    if (parts[1] === 'carts' && parts.length >= 3) {
      const cart = database.carts.find((entry) => entry.id === parts[2])
      if (!cart) throw Object.assign(new Error('Cart not found.'), { status: 404 })
      if (parts.length === 3 && request.method === 'GET') return send(response, 200, { cart: cartView(database, cart) })
      if (parts.length === 5 && parts[3] === 'items' && (request.method === 'PUT' || request.method === 'DELETE')) {
        const productId = Number(parts[4])
        const product = database.products.find((entry) => entry.id === productId)
        if (!product && request.method === 'PUT') throw Object.assign(new Error('Product not found.'), { status: 404 })
        if (request.method === 'DELETE') cart.items = cart.items.filter((item) => item.productId !== productId)
        else {
          const quantity = Number(body.quantity)
          if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) throw Object.assign(new Error('Quantity must be between 1 and 99.'), { status: 400 })
          const item = cart.items.find((entry) => entry.productId === productId)
          if (item) item.quantity = quantity
          else cart.items.push({ productId, quantity })
        }
        cart.updatedAt = new Date().toISOString()
        writeDatabase(database)
        return send(response, 200, { cart: cartView(database, cart) })
      }
    }

    if (parts[1] === 'orders' && parts.length === 2 && request.method === 'POST') {
      const cartId = String(body.cartId ?? '')
      const cart = database.carts.find((entry) => entry.id === cartId)
      if (!cart || !cart.items.length) throw Object.assign(new Error('Your cart is empty.'), { status: 400 })
      const name = String(body.name ?? '').trim()
      const email = String(body.email ?? '').trim().toLowerCase()
      const phone = String(body.phone ?? '').trim()
      if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || phone.length < 7) throw Object.assign(new Error('Enter your name, a valid email, and phone number.'), { status: 400 })
      const cartSummary = cartView(database, cart)
      if (!cartSummary.items.length) throw Object.assign(new Error('Those products are no longer available.'), { status: 400 })
      const order = { id: randomBytes(5).toString('hex').toUpperCase(), customer: { name, email, phone, note: String(body.note ?? '').trim().slice(0, 1000) }, items: cartSummary.items.map((item) => ({ productId: item.id, name: item.name, quantity: item.quantity, unitPrice: item.priceValue })), total: cartSummary.subtotal, status: 'new', createdAt: new Date().toISOString() }
      database.orders.unshift(order)
      cart.items = []
      writeDatabase(database)
      return send(response, 201, { order })
    }
    if (parts[1] === 'admin' && parts[2] === 'orders' && parts.length === 3 && request.method === 'GET') {
      requireUser(request, database, 'admin')
      return send(response, 200, { orders: database.orders })
    }
    if (parts[1] === 'admin' && parts[2] === 'orders' && parts.length === 4 && request.method === 'PATCH') {
      requireUser(request, database, 'admin')
      const order = database.orders.find((entry) => entry.id === parts[3])
      if (!order) throw Object.assign(new Error('Order not found.'), { status: 404 })
      if (!['new', 'confirmed', 'completed', 'cancelled'].includes(body.status)) throw Object.assign(new Error('Choose a valid order status.'), { status: 400 })
      order.status = body.status
      writeDatabase(database)
      return send(response, 200, { order })
    }

    return send(response, 404, { error: 'Route not found.' })
  } catch (error) {
    return send(response, error.status || 500, { error: error.message || 'Unexpected server error.' })
  }
}

seedAdmin()
createServer((request, response) => { void handle(request, response) }).listen(port, () => {
  console.log(`Shaytee API listening at http://localhost:${port}`)
})
