import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts'
import { Car, Home as HomeIcon, FileText, ChevronRight } from 'lucide-react'
import Card from '@/components/ui/Card.tsx'
import Badge from '@/components/ui/Badge.tsx'
import Spinner from '@/components/ui/Spinner.tsx'
import { policiesApi } from '@/lib/api/policies.api.ts'
import { formatCurrency, formatDate } from '@/lib/format.ts'
import { cn } from '@/lib/cn.ts'
import PolicyDetailView from './PolicyDetailView.tsx'
import type { Policy, PolicyStatus, PolicyType } from '@/types/index.ts'

const statusBadge: Record<PolicyStatus, 'success' | 'error' | 'warning' | 'neutral'> = {
  active: 'success',
  expired: 'error',
  pending: 'warning',
  cancelled: 'neutral',
  lapsed: 'error',
}

const typeLabels: Record<string, string> = {
  auto: 'Auto',
  home: 'Home',
}

const typeIcons: Record<string, { bg: string, text: string, icon: React.ReactNode }> = {
  auto: { bg: 'from-[#D6D3F0] to-[#EFF0FC]', text: 'text-htc-primary', icon: <Car size={20} className="stroke-[2.5]" /> },
  home: { bg: 'from-htc-blue/20 to-htc-blue/5', text: 'text-htc-blue', icon: <HomeIcon size={20} className="stroke-[2.5]" /> },
}

const financialData = [
  { month: 'Jan', premium: 1200 },
  { month: 'Feb', premium: 1250 },
  { month: 'Mar', premium: 1400 },
  { month: 'Apr', premium: 1350 },
  { month: 'May', premium: 1600 },
  { month: 'Jun', premium: 1550 },
  { month: 'Jul', premium: 1800 },
]

export default function PolicyCenterTab() {
  const [policies, setPolicies] = useState<Policy[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedPolicyId, setSelectedPolicyId] = useState<string | null>(null)
  const [filterType, setFilterType] = useState<string>('')
  const [filterStatus, setFilterStatus] = useState<string>('')

  const fetchPolicies = async () => {
    try {
      setLoading(true)
      setError(null)
      const filters: { type?: string; status?: string } = {}
      if (filterType) filters.type = filterType
      if (filterStatus) filters.status = filterStatus
      const res = await policiesApi.list(filters)
      setPolicies(res.policies)
    } catch (err) {
      setError((err as Error).message || 'Failed to load policies')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPolicies()
  }, [filterType, filterStatus])

  if (selectedPolicyId) {
    return (
      <PolicyDetailView
        policyId={selectedPolicyId}
        onBack={() => {
          setSelectedPolicyId(null)
          fetchPolicies()
        }}
      />
    )
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 pb-12">
      <div className="mb-2">
        <h1 className="font-display text-htc-h4 md:text-htc-h3 text-gray-900">Policies</h1>
        <p className="text-gray-500 text-sm md:text-base mt-1">Manage your active policies and track coverage performance.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white/30 backdrop-blur-2xl border border-white/50 p-2 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        <div className="flex flex-wrap gap-1 p-1 bg-white/50 rounded-xl shadow-inner border border-white/60">
          {['', 'auto', 'home'].map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={cn(
                'px-5 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 transform-gpu',
                filterType === t
                  ? 'bg-white text-htc-btn-hover shadow-sm border border-white/80 scale-[1.02]'
                  : 'text-gray-500 hover:bg-white/40 hover:text-gray-900'
              )}
            >
              {t === '' ? 'All Types' : typeLabels[t as PolicyType] || t}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1 p-1 bg-white/50 rounded-xl shadow-inner border border-white/60">
          {['', 'active', 'pending', 'expired', 'cancelled'].map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={cn(
                'px-5 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 transform-gpu',
                filterStatus === s
                  ? 'bg-white text-blue-700 shadow-sm border border-white/80 scale-[1.02]'
                  : 'text-gray-500 hover:bg-white/40 hover:text-gray-900'
              )}
            >
              {s === '' ? 'All Statuses' : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Spinner size="md" className="text-htc-primary" />
        </div>
      ) : error ? (
        <div className="text-center py-20">
          <p className="text-red-500 font-medium">{error}</p>
          <button
            onClick={fetchPolicies}
            className="mt-4 text-sm font-semibold text-htc-primary hover:text-htc-btn-hover"
          >
            Retry
          </button>
        </div>
      ) : policies.length === 0 ? (
        <Card className="text-center py-12">
          <p className="text-text-muted">No policies found.</p>
        </Card>
      ) : (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="flex flex-col gap-4">
            <AnimatePresence>
              {policies.map((policy) => {
                const iconConf = typeIcons[policy.type] || { bg: 'from-gray-100 to-gray-50', text: 'text-gray-500', icon: <FileText size={20} /> }
                return (
                  <motion.div
                    key={policy.id}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, height: 0 }}
                    onClick={() => setSelectedPolicyId(policy.id)}
                    className="group cursor-pointer bg-white/60 backdrop-blur-md border border-white/60 hover:bg-white/90 hover:border-[#B8B2E0]/50 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] transition-all duration-300 rounded-2xl p-4 flex flex-col md:flex-row items-center gap-4 relative overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-[#EFF0FC]0/0 via-[#EFF0FC]0/[0.02] to-blue-500/0 group-hover:via-[#EFF0FC]0/[0.04] transition-colors duration-300" />
                    <div className="flex items-center gap-4 flex-1 min-w-0 z-10 w-full">
                      <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shadow-sm bg-gradient-to-br transition-transform group-hover:scale-105 duration-300', iconConf.bg, iconConf.text)}>
                        {iconConf.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-display font-semibold text-base text-gray-900 group-hover:text-htc-btn-hover transition-colors truncate">
                          {policy.displayName}
                        </h3>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <span className="text-xs font-medium text-gray-500 bg-white/50 px-2 py-0.5 rounded border border-gray-100 line-clamp-1">{policy.policyNumber}</span>
                          <span className="text-xs text-gray-400">&bull;</span>
                          <span className="text-xs font-medium text-gray-500">Valid till {formatDate(policy.validUntil)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between w-full md:w-auto gap-6 z-10 px-2 md:px-0 mt-2 md:mt-0">
                      <div className="flex flex-col text-left md:text-right">
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Premium</p>
                        <p className="font-mono font-bold text-base text-gray-900">
                          {formatCurrency(policy.premium / 100)}<span className="text-xs text-gray-400 tracking-normal ml-0.5 font-sans font-medium">/{policy.premiumFrequency === 'monthly' ? 'mo' : policy.premiumFrequency === 'quarterly' ? 'qtr' : 'yr'}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant={statusBadge[policy.status] || 'neutral'} className="shadow-sm">
                          {policy.status.charAt(0).toUpperCase() + policy.status.slice(1)}
                        </Badge>
                        <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-[#D6D3F0] group-hover:text-htc-primary transition-colors duration-300">
                          <ChevronRight size={16} strokeWidth={2.5} />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}
