import { Outlet, useLocation } from 'react-router'
import Header from './Header'
import Footer from './Footer'
import CartDrawer from './CartDrawer'
import ScrollMotion from './ScrollMotion'

export default function SiteLayout() {
  const { pathname } = useLocation()
  const hideFooter = ['/', '/login', '/signup', '/admin/login'].includes(pathname)
  return <div className="site-shell"><Header /><Outlet />{!hideFooter && <Footer />}<CartDrawer /><ScrollMotion /></div>
}
