import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Logo from '@/components/ui/Logo.tsx'
import Input from '@/components/ui/Input.tsx'
import Button from '@/components/ui/Button.tsx'
import { useAuthStore } from '@/stores/auth.store.ts'
import { cn } from '@/lib/cn.ts'

type Mode = 'credentials' | 'otp'
type OtpStep = 'phone' | 'verify'

export default function LoginCard({ accentFrom = '#2F2960', accentTo = '#388FCD' }: { accentFrom?: string; accentTo?: string }) {
  const [activeTab, setActiveTab] = useState<'customer' | 'agent'>('customer')
  const [mode, setMode] = useState<Mode>('credentials')
  const [otpStep, setOtpStep] = useState<OtpStep>('phone')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [otpCode, setOtpCode] = useState('')
  const navigate = useNavigate()
  const { login, agentLogin, sendOTP, verifyOTP, loading, error, clearError } = useAuthStore()

  useEffect(() => { clearError() }, [activeTab, mode])

  const handleCredentialSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (activeTab === 'customer') { await login(identifier, password); navigate('/dashboard/home') }
      else { await agentLogin(identifier, password); navigate('/agent/home') }
    } catch {}
  }

  const handleSendOTP = async (e: React.FormEvent) => { e.preventDefault(); try { await sendOTP(phone); setOtpStep('verify') } catch {} }
  const handleVerifyOTP = async (e: React.FormEvent) => { e.preventDefault(); try { await verifyOTP(phone, otpCode); navigate('/dashboard/home') } catch {} }

  const switchToOtp = () => { setMode('otp'); setOtpStep('phone'); setOtpCode('') }
  const switchToCredentials = () => { setMode('credentials'); setOtpStep('phone'); setOtpCode(''); setPhone('') }

  return (
    <motion.div
      className="w-full max-w-[420px] bg-white/90 backdrop-blur-xl rounded-2xl p-7 shadow-[0_20px_60px_rgba(47,41,96,0.08)] border border-white/60"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {/* Logo — no back button */}
      <div className="mb-5">
        <Logo size="sm" />
        <img src="/images/htc-logo.png" alt="HTC Global Services | HTCNXT" className="h-[13px] object-contain mt-1.5 ml-[42px] hidden lg:block" />
      </div>

      <h1 className="font-display text-htc-h4 mb-1">Welcome back</h1>
      <p className="text-htc-body2 text-text-muted mb-5">Sign in to your InsureOne dashboard</p>

      {/* Tabs — Customer Login | Customer Engage | Agent Portal */}
      <div className="flex border-b border-gray-200 mb-5">
        {([
          { id: 'customer' as const, label: 'Customer Login' },
          { id: 'agent' as const, label: 'Agent Portal' },
        ]).map((tab) => (
          <button
            key={tab.id}
            onClick={() => { setActiveTab(tab.id); if (tab.id === 'agent') switchToCredentials() }}
            className={cn(
              'flex-1 pb-2.5 text-xs font-semibold transition-all duration-200 relative',
              activeTab === tab.id
                ? 'text-htc-primary after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-htc-primary'
                : 'text-text-muted hover:text-text-main'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Error */}
      <AnimatePresence>
        {error && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">{error}</motion.div>
        )}
      </AnimatePresence>

      {/* Customer — credentials */}
      {activeTab === 'customer' && mode === 'credentials' && (
        <form onSubmit={handleCredentialSubmit} className="space-y-4">
          <Input label="Email or Username" id="identifier" type="text" placeholder="john@company.com or john_doe" value={identifier} onChange={(e) => setIdentifier(e.target.value)} required />
          <Input label="Password" id="password" type="password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-xs text-text-muted cursor-pointer"><input type="checkbox" className="rounded accent-htc-primary" /> Remember me</label>
            <a href="#" className="text-xs text-htc-primary font-medium hover:text-htc-btn-hover">Forgot password?</a>
          </div>
          <button type="submit" disabled={loading}
            className="w-full py-3 rounded-xl text-sm font-bold text-white transition-all duration-700 disabled:opacity-50 shadow-md hover:shadow-lg" style={{ background: `linear-gradient(135deg, ${accentFrom}, ${accentTo})` }}
          >
            {loading && <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2 align-middle" />}
            Sign in to Dashboard
          </button>
          <div className="flex items-center justify-center gap-3 pt-1">
            <button type="button" onClick={switchToOtp} className="text-xs text-htc-primary font-medium hover:text-htc-btn-hover">Login with OTP</button>
            <span className="text-gray-300">|</span>
            <button type="button" onClick={() => navigate('/dashboard/home')} className="text-xs text-htc-orange font-medium hover:text-htc-orange-dark">Customer Engage</button>
          </div>
        </form>
      )}

      {/* Customer — OTP phone */}
      {activeTab === 'customer' && mode === 'otp' && otpStep === 'phone' && (
        <form onSubmit={handleSendOTP} className="space-y-4">
          <Input label="Phone Number" id="phone" type="tel" placeholder="+1 (555) 123-4567" value={phone} onChange={(e) => setPhone(e.target.value)} required />
          <button type="submit" disabled={loading} className="w-full py-3 rounded-xl text-sm font-bold text-white disabled:opacity-50 shadow-md hover:shadow-lg transition-all duration-700" style={{ background: `linear-gradient(135deg, ${accentFrom}, ${accentTo})` }}>
            {loading ? 'Sending...' : 'Send OTP'}
          </button>
          <div className="flex items-center justify-center pt-1">
            <button type="button" onClick={switchToCredentials} className="text-xs text-htc-primary font-medium hover:text-htc-btn-hover">Back to password login</button>
          </div>
        </form>
      )}

      {/* Customer — OTP verify */}
      {activeTab === 'customer' && mode === 'otp' && otpStep === 'verify' && (
        <form onSubmit={handleVerifyOTP} className="space-y-4">
          <p className="text-sm text-text-muted mb-2">We sent a code to <span className="font-medium text-text-main">{phone}</span></p>
          <Input label="Verification Code" id="otp" type="text" placeholder="Enter 6-digit code" value={otpCode} onChange={(e) => setOtpCode(e.target.value)} required />
          <button type="submit" disabled={loading} className="w-full py-3 rounded-xl text-sm font-bold text-white disabled:opacity-50 shadow-md hover:shadow-lg transition-all duration-700" style={{ background: `linear-gradient(135deg, ${accentFrom}, ${accentTo})` }}>
            {loading ? 'Verifying...' : 'Verify & Sign In'}
          </button>
          <div className="flex items-center justify-center gap-4 pt-1">
            <button type="button" onClick={() => setOtpStep('phone')} className="text-xs text-htc-primary font-medium">Change number</button>
            <button type="button" onClick={() => sendOTP(phone).catch(() => {})} className="text-xs text-text-muted font-medium hover:text-text-main">Resend code</button>
          </div>
        </form>
      )}

      {/* Agent — credentials */}
      {activeTab === 'agent' && (
        <form onSubmit={handleCredentialSubmit} className="space-y-4">
          <Input label="Email address" id="agent-email" type="email" placeholder="agent@insureone.com" value={identifier} onChange={(e) => setIdentifier(e.target.value)} required />
          <Input label="Password" id="agent-password" type="password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-xs text-text-muted cursor-pointer"><input type="checkbox" className="rounded accent-htc-primary" /> Remember me</label>
            <a href="#" className="text-xs text-htc-primary font-medium hover:text-htc-btn-hover">Forgot password?</a>
          </div>
          <button type="submit" disabled={loading} className="w-full py-3 rounded-xl text-sm font-bold text-white disabled:opacity-50 shadow-md hover:shadow-lg transition-all duration-700" style={{ background: `linear-gradient(135deg, ${accentFrom}, ${accentTo})` }}>
            {loading && <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2 align-middle" />}
            Sign in to Agent Portal
          </button>
        </form>
      )}

      <p className="text-center text-xs text-text-muted mt-5">
        New to InsureOne?{' '}
        <button onClick={() => navigate('/register')} className="text-htc-primary font-semibold hover:text-htc-btn-hover">Create Account</button>
      </p>
    </motion.div>
  )
}
