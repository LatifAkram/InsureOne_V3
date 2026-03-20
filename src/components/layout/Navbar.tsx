import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Logo from '@/components/ui/Logo.tsx'
import { cn } from '@/lib/cn.ts'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  return (
    <nav className="fixed top-6 left-1/2 -translate-x-1/2 w-[90%] max-w-[1200px] z-[1000]">
      <div
        className={cn(
          'flex justify-between items-center glass rounded-2xl shadow-nav transition-all duration-400 ease-smooth',
          scrolled ? 'py-2 px-5 bg-white/95' : 'py-3 px-6 bg-white/85'
        )}
      >
        <Logo />

        <div className="hidden md:flex gap-8">
          <a href="#products-section" className="text-htc-body2 font-medium text-text-muted hover:text-htc-primary transition-colors">
            Policy
            <svg className="inline ml-1" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>
          </a>
          <a href="#platform-section" className="text-htc-body2 font-medium text-text-muted hover:text-htc-primary transition-colors">Billing</a>
          <Link to="/dashboard" className="text-htc-body2 font-medium text-text-muted hover:text-htc-primary transition-colors">Claim</Link>
          <a href="#support" className="text-htc-body2 font-medium text-text-muted hover:text-htc-primary transition-colors">
            Support
            <svg className="inline ml-1" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>
          </a>
        </div>

        <div className="hidden md:flex items-center gap-3">
          <Link to="/dashboard" className="px-4 py-2 rounded-lg text-htc-body2 font-semibold border-2 border-htc-btn text-htc-btn hover:bg-htc-btn-secondary-hover transition-colors">
            Claims
          </Link>
          <Link
            to="/login"
            className="flex items-center gap-2 bg-htc-primary text-white px-5 py-2.5 rounded-lg text-htc-body2 font-semibold hover:bg-htc-primary-dark hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300 ease-smooth"
          >
            Login
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
          </Link>
        </div>

        <button
          className="md:hidden bg-transparent border-none text-text-main"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden mt-2 bg-white rounded-xl shadow-lg p-4 flex flex-col gap-3 border border-gray-100">
          <a href="#products-section" className="text-htc-body2 font-medium text-text-muted py-2 hover:text-htc-primary" onClick={() => setMobileOpen(false)}>Policy</a>
          <a href="#platform-section" className="text-htc-body2 font-medium text-text-muted py-2 hover:text-htc-primary" onClick={() => setMobileOpen(false)}>Billing</a>
          <Link to="/dashboard" className="text-htc-body2 font-medium text-text-muted py-2 hover:text-htc-primary" onClick={() => setMobileOpen(false)}>Claim</Link>
          <Link to="/login" className="bg-htc-primary text-white text-center py-2.5 rounded-lg text-htc-body2 font-semibold hover:bg-htc-primary-dark" onClick={() => setMobileOpen(false)}>Login</Link>
        </div>
      )}
    </nav>
  )
}
