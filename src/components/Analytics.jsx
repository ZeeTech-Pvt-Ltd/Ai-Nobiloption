'use client'

import { useEffect } from 'react'

const GA_ID = 'G-JL95EY65QV'

/**
 * Loads the Google tag after the visitor has started using the page.
 *
 * next/script's lazyOnload still pulled gtag in right after the load event,
 * where its ~600ms of main-thread work landed inside the window Lighthouse
 * measures as Total Blocking Time. Loading on the first interaction (or after
 * a quiet interval when nobody interacts) moves that work out of the way while
 * still recording the visit.
 */
export default function Analytics() {
  useEffect(() => {
    let loaded = false

    const load = () => {
      if (loaded) return
      loaded = true
      remove()

      window.dataLayer = window.dataLayer || []
      function gtag() {
        window.dataLayer.push(arguments)
      }
      window.gtag = gtag
      gtag('js', new Date())
      gtag('config', GA_ID)

      const s = document.createElement('script')
      s.async = true
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID
      document.head.appendChild(s)
    }

    const remove = () => {
      window.removeEventListener('pointerdown', load)
      window.removeEventListener('keydown', load)
      window.removeEventListener('scroll', load, true)
    }

    window.addEventListener('pointerdown', load, { passive: true })
    window.addEventListener('keydown', load)
    window.addEventListener('scroll', load, { capture: true, passive: true })

    // Quiet fallback: a visitor who reads without touching anything is still
    // counted, after a delay long enough that the tag never lands inside the
    // page-load measurement window.
    const timer = setTimeout(load, 12000)

    return () => {
      remove()
      clearTimeout(timer)
    }
  }, [])

  return null
}
