
'use client'

import { useEffect, useRef, useState } from 'react'
import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuLink,
} from '@/components/ui/navigation-menu'
import { gsap } from '@/lib/gsap'
import profile from '@/data/profile.json'
import styles from '@/styles/ui/Navbar.module.css'
import { FaBars, FaTimes } from 'react-icons/fa'

const PROJECT_SLIDES = profile.projects.length

const NAV_ITEMS = [
  { label: 'Home', idx: 0 },
  { label: 'About', idx: 2 },
  { label: 'Projects', idx: 3 },
  { label: 'Experience', idx: 3 + PROJECT_SLIDES },
  { label: 'Contact', idx: 5 + PROJECT_SLIDES },
]

function getIST() {
  return new Date().toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).toUpperCase()
}

export default function Navbar() {
  const [time, setTime] = useState('')
  const [onIntro, setOnIntro] = useState(true)
  const [onDark, setOnDark] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  const headerRef = useRef(null)
  const lastY = useRef(0)
  const hidden = useRef(false)
  const stopTimer = useRef(null)

  useEffect(() => {
    setTime(getIST())

    const id = setInterval(() => setTime(getIST()), 1000)

    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const scroller = document.querySelector('main')
    if (!scroller) return

    function showNavbar() {
      if (!hidden.current) return

      gsap.to(headerRef.current, {
        y: '0%',
        duration: 0.35,
        ease: 'power2.out',
      })

      hidden.current = false
    }

    function onScroll() {
      const currentY = scroller.scrollTop
      const delta = currentY - lastY.current

      const sectionIdx = Math.round(currentY / window.innerHeight)

      setOnIntro(currentY < window.innerHeight * 0.8)
      setOnDark(sectionIdx >= 3)

      if (delta > 8 && !hidden.current) {
        gsap.to(headerRef.current, {
          y: '-100%',
          duration: 0.35,
          ease: 'power2.inOut',
        })

        hidden.current = true
      } else if (delta < -6) {
        showNavbar()
      }

      lastY.current = currentY

      clearTimeout(stopTimer.current)
      stopTimer.current = setTimeout(showNavbar, 400)
    }

    scroller.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      scroller.removeEventListener('scroll', onScroll)
      clearTimeout(stopTimer.current)
    }
  }, [])

  function navigateTo(idx) {
    // Use the same navigation controller as page.js
    window.dispatchEvent(
      new CustomEvent('portfolio-navigate', {
        detail: idx,
      })
    )

    setMenuOpen(false)
  }

  return (
    <>
      <header
        ref={headerRef}
        className={`${styles.header} ${onIntro ? styles.introMode : ''} ${onDark ? styles.darkMode : ''}`}
      >
        <span className={styles.time}>
          INDIA TIME - {time}
        </span>

        <NavigationMenu className={styles.navMenu}>
          <NavigationMenuList className="flex gap-6">
            {NAV_ITEMS.map(({ label, idx }) => (
              <NavigationMenuItem key={label}>
                <NavigationMenuLink
                  className={styles.navLink}
                  onClick={() => navigateTo(idx)}
                  style={{ cursor: 'pointer' }}
                >
                  {label}
                </NavigationMenuLink>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>

        <a
          href={`mailto:${profile.email}`}
          className={`${styles.emailBtn} rounded-full text-xs font-semibold px-5 h-8`}
        >
          Email me
        </a>

        <button
          className={styles.hamburger}
          onClick={() => setMenuOpen(o => !o)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <FaTimes size={18} /> : <FaBars size={18} />}
        </button>
      </header>

      {menuOpen && (
        <div className={styles.mobileMenu}>
          {NAV_ITEMS.map(({ label, idx }) => (
            <button
              key={label}
              className={styles.mobileNavLink}
              onClick={() => navigateTo(idx)}
            >
              {label}
            </button>
          ))}

          <a
            href={`mailto:${profile.email}`}
            className={styles.mobileMailLink}
            onClick={() => setMenuOpen(false)}
          >
            {profile.email}
          </a>
        </div>
      )}
    </>
  )
}
