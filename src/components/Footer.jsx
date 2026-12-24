import { Link } from 'react-router'

export default function Footer() {
  return <footer className="site-footer"><div className="footer-brand"><Link className="brand" to="/">shaytee<span>’s</span><small>treats & good things</small></Link><p>Little joys, baked daily in Lagos.</p></div><div className="footer-column"><b>EXPLORE</b><Link to="/home">Our home</Link><Link to="/catalog">Our catalog</Link><Link to="/about">Our story</Link><Link to="/contact">Get in touch</Link></div><div className="footer-column"><b>VISIT / SAY HELLO</b><span>Lagos, Nigeria</span><a href="https://wa.me/" target="_blank" rel="noreferrer">WhatsApp orders ↗</a><a href="https://instagram.com/" target="_blank" rel="noreferrer">Instagram ↗</a></div><div className="footer-social">◎<br />↗<br />♡</div><small className="copyright">© 2026 Shaytee’s Treats · Made with love</small></footer>
}
