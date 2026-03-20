import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import Carousel3D from '@/components/landing/Carousel3D.tsx'
import LoginCard from '@/components/login/LoginCard.tsx'
import QRModal from '@/components/landing/QRModal.tsx'
import qrImg from '@/assets/qr/mobile_qr.png'

const accentColors = [
  { from: '#2F2960', to: '#388FCD' },  // Auto
  { from: '#388FCD', to: '#50A9D3' },  // Home
  { from: '#A25CCC', to: '#F357F6' },  // Health
  { from: '#EF7C31', to: '#F4D23B' },  // Workers
]

export default function LoginPage() {
  const [colorIdx, setColorIdx] = useState(0)
  const [qrOpen, setQrOpen] = useState(false)

  const handleSlideChange = useCallback((index: number) => {
    setColorIdx(index % accentColors.length)
  }, [])

  const accent = accentColors[colorIdx]

  return (
    <div className="min-h-screen flex bg-white relative overflow-hidden">

      {/* ═══ Left — 3D Carousel Showcase ═══ */}
      <div className="hidden lg:flex lg:w-[58%] bg-[#F7F7F7] relative overflow-hidden items-center justify-center">
        {/* Subtle background texture */}
        <div className="absolute inset-0 bg-[#F7F7F7]" />

        {/* Animated color accent that syncs with carousel */}
        <motion.div
          className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full blur-[120px] opacity-[0.08]"
          animate={{ background: `radial-gradient(circle, ${accent.from}, transparent)` }}
          transition={{ duration: 1.5 }}
        />
        <motion.div
          className="absolute bottom-[-15%] left-[-5%] w-[400px] h-[400px] rounded-full blur-[100px] opacity-[0.06]"
          animate={{ background: `radial-gradient(circle, ${accent.to}, transparent)` }}
          transition={{ duration: 1.5 }}
        />

        {/* QR Scanner — top left */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="absolute top-5 left-5 z-20 flex items-center gap-3 bg-white/90 backdrop-blur-sm border border-gray-200/60 rounded-xl px-3 py-2 cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all duration-300"
          onClick={() => setQrOpen(true)}
        >
          <img src={qrImg} className="w-9 h-9 rounded-md" alt="QR" />
          <div>
            <p className="text-[9px] text-text-muted uppercase tracking-wide font-semibold">Try on mobile</p>
            <p className="text-[11px] font-bold text-text-main">Scan QR Code</p>
          </div>
        </motion.div>

        <div className="relative z-10 w-full">
          <Carousel3D onSlideChange={handleSlideChange} />
        </div>

        <QRModal isOpen={qrOpen} onClose={() => setQrOpen(false)} />
      </div>

      {/* ═══ Right — Login with full color-changing background ═══ */}
      <div className="w-full lg:w-[42%] flex items-center justify-center px-6 py-10 relative overflow-hidden">

        {/* Full background color wash — fills entire panel */}
        <motion.div
          className="absolute inset-0"
          animate={{ background: `linear-gradient(145deg, ${accent.from}15, ${accent.to}10, #F7F3F0)` }}
          transition={{ duration: 1.5, ease: 'easeInOut' }}
        />

        {/* Flowing organic shape — top right (like HTC website) */}
        <motion.div
          className="absolute top-[-10%] right-[-20%] w-[80%] h-[70%] rounded-[40%_60%_70%_30%/40%_50%_60%_50%] blur-[60px]"
          animate={{ background: `linear-gradient(135deg, ${accent.from}25, ${accent.to}20, transparent)`, borderRadius: ['40%_60%_70%_30%/40%_50%_60%_50%', '50%_50%_60%_40%/50%_40%_50%_60%', '40%_60%_70%_30%/40%_50%_60%_50%'] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Second flowing shape — bottom left */}
        <motion.div
          className="absolute bottom-[-15%] left-[-15%] w-[70%] h-[60%] rounded-[60%_40%_30%_70%/50%_60%_40%_50%] blur-[50px]"
          animate={{ background: `linear-gradient(315deg, ${accent.to}20, ${accent.from}15, transparent)`, borderRadius: ['60%_40%_30%_70%/50%_60%_40%_50%', '50%_50%_40%_60%/60%_40%_50%_50%', '60%_40%_30%_70%/50%_60%_40%_50%'] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
        />

        {/* Warm base tint */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#F7F3F0]/80 via-transparent to-[#F7F3F0]/60" />

        {/* Vertical accent line on left edge */}
        <motion.div
          className="absolute left-0 top-[10%] w-[3px] h-[80%] rounded-full"
          animate={{ background: `linear-gradient(to bottom, transparent, ${accent.from}50, ${accent.to}50, transparent)` }}
          transition={{ duration: 1.2 }}
        />

        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 w-full max-w-[420px]"
        >
          <LoginCard accentFrom={accent.from} accentTo={accent.to} />
        </motion.div>
      </div>
    </div>
  )
}
