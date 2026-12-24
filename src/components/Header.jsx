import { NavLink, useLocation } from 'react-router'
import { useState } from 'react'
import { useCart } from '../context/useCart'
import { useAuth } from '../context/useAuth'

const links = [['Home', '/home'], ['Catalog', '/catalog'], ['About us', '/about'], ['Contact', '/contact']]

export default function Header() {
  const { count, setIsOpen } = useCart()
  const { user, logout } = useAuth()
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  if (pathname === '/admin') return <header className="admin-header">{user?.role === 'admin' && <NavLink className="brand" to="/">shaytee<span>’s</span><small>treats & good things</small></NavLink>}{user?.role === 'admin' && <button className="login-link sign-out-button" onClick={() => { void logout().catch(() => {}) }}>SIGN OUT</button>}</header>
  if (pathname === '/' || pathname === '/login' || pathname === '/signup' || pathname === '/admin/login' || pathname === '/forgot-password') return <header className="account-header"><NavLink className="brand" to="/">shaytee<span>’s</span><small>treats & good things</small></NavLink></header>
  return <header className="site-header"><NavLink className="brand" to="/">shaytee<span>’s</span><small>treats & good things</small></NavLink><nav id="primary-navigation" className={menuOpen ? 'mobile-menu-open' : ''}>{links.map(([label, to]) => <NavLink key={to} to={to} onClick={() => setMenuOpen(false)}>{label}</NavLink>)}</nav><div className="header-actions">{user?.role === 'admin' ? <NavLink className="login-link" to="/admin">ADMIN</NavLink> : user ? <span className="login-link">HELLO, {user.name.split(' ')[0].toUpperCase()}</span> : <NavLink className="login-link" to="/login">SIGN IN</NavLink>}{user && <button className="login-link sign-out-button" onClick={() => { void logout().catch(() => {}) }}>SIGN OUT</button>}<button className="header-order" onClick={() => setIsOpen(true)}>BAG <span className="bag-count">{count.toString().padStart(2, '0')}</span></button></div><button className={`mobile-menu-toggle${menuOpen ? ' is-open' : ''}`} type="button" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={() => setMenuOpen((open) => !open)}><span /><span /><span /></button></header>
}
