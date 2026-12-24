import { useEffect } from 'react'
import { useLocation } from 'react-router'

export default function ScrollMotion() {
  const { pathname } = useLocation()

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const elements = document.querySelectorAll('main.home-page > section, main.inner-page > section, main.inner-page > .about-feature, main.inner-page > .about-values, main.inner-page > .contact-panel, main.inner-page > .detail-layout, main.inner-page > .related-products, main.inner-page > .checkout-layout')
    if (!('IntersectionObserver' in window)) return undefined
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('motion-visible')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' })
    elements.forEach((element) => {
      element.classList.add('motion-item')
      observer.observe(element)
    })
    const pastryObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('pastry-reveal-visible')
          pastryObserver.unobserve(entry.target)
        }
      })
    }, { threshold: 0.18, rootMargin: '0px 0px -24px 0px' })
    const observedPastries = new Set()
    const observePastries = (root = document) => {
      const cards = root.matches?.('.product-grid .product-card')
        ? [root, ...root.querySelectorAll('.product-grid .product-card')]
        : root.querySelectorAll?.('.product-grid .product-card') ?? []
      cards.forEach((card) => {
        if (observedPastries.has(card)) return
        const siblings = [...card.parentElement.children].filter((sibling) => sibling.matches('.product-card'))
        const index = siblings.indexOf(card)
        card.style.setProperty('--pastry-delay', `${(index % 6) * 110}ms`)
        card.classList.add('pastry-reveal')
        observedPastries.add(card)
        pastryObserver.observe(card)
      })
    }
    observePastries()
    const productMutationObserver = new MutationObserver((mutations) => {
      mutations.forEach(({ addedNodes }) => {
        addedNodes.forEach((node) => {
          if (node instanceof Element) observePastries(node)
        })
      })
    })
    productMutationObserver.observe(document.body, { childList: true, subtree: true })
    return () => {
      observer.disconnect()
      pastryObserver.disconnect()
      productMutationObserver.disconnect()
      elements.forEach((element) => element.classList.remove('motion-item', 'motion-visible'))
      observedPastries.forEach((card) => {
        card.classList.remove('pastry-reveal', 'pastry-reveal-visible')
        card.style.removeProperty('--pastry-delay')
      })
    }
  }, [pathname])

  return null
}
