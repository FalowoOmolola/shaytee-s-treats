import { BrowserRouter, Route, Routes } from 'react-router'
import SiteLayout from './components/SiteLayout'
import HomePage from './pages/HomePage'
import CatalogPage from './pages/CatalogPage'
import ProductDetailPage from './pages/ProductDetailPage'
import SplashPage from './pages/SplashPage'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import AdminPage from './pages/AdminPage'
import CheckoutPage from './pages/CheckoutPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import ProductProvider from './context/ProductProvider'
import AuthProvider from './context/AuthProvider'
import AboutPage from './pages/AboutPage'
import ContactPage from './pages/ContactPage'
import { CartProvider } from './context/CartContext'
import './App.css'

function App() {
  return <AuthProvider><ProductProvider><CartProvider><BrowserRouter><Routes><Route element={<SiteLayout />}>
    <Route path="/" element={<SplashPage />} />
    <Route path="/home" element={<HomePage />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/admin/login" element={<LoginPage adminOnly />} />
    <Route path="/signup" element={<SignupPage />} />
    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
    <Route path="/catalog" element={<CatalogPage />} />
    <Route path="/catalog/:productId" element={<ProductDetailPage />} />
    <Route path="/about" element={<AboutPage />} />
    <Route path="/contact" element={<ContactPage />} />
    <Route path="/admin" element={<AdminPage />} />
    <Route path="/checkout" element={<CheckoutPage />} />
  </Route></Routes></BrowserRouter></CartProvider></ProductProvider></AuthProvider>
}

export default App
