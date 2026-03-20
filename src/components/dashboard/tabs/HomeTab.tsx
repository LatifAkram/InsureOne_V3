import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import Card from '@/components/ui/Card.tsx'
import Badge from '@/components/ui/Badge.tsx'
import Spinner from '@/components/ui/Spinner.tsx'
import { useAuthStore } from '@/stores/auth.store.ts'
import { dashboardApi } from '@/lib/api/dashboard.api.ts'
import { formatCurrency, formatDate } from '@/lib/format.ts'
import { cn } from '@/lib/cn.ts'
import type { DashboardSummary, Activity } from '@/types/index.ts'
import { Shield, CreditCard, FileText, ArrowRight, ChevronRight } from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend,
} from 'recharts'

/* ── Chart data ── */
const premiumTrend = [
  { month: 'Oct', premium: 1250, claims: 0 }, { month: 'Nov', premium: 1250, claims: 200 },
  { month: 'Dec', premium: 1320, claims: 0 }, { month: 'Jan', premium: 1320, claims: 850 },
  { month: 'Feb', premium: 1450, claims: 300 }, { month: 'Mar', premium: 1450, claims: 0 },
]

const coverageMix = [
  { name: 'Auto', value: 55, fill: '#2F2960' },
  { name: 'Home', value: 45, fill: '#388FCD' },
]

const billingStatus = [
  { month: 'Jan', paid: 250, due: 250 }, { month: 'Feb', paid: 225, due: 225 },
  { month: 'Mar', paid: 225, due: 225 }, { month: 'Apr', paid: 225, due: 225 },
  { month: 'May', paid: 225, due: 225 }, { month: 'Jun', paid: 100, due: 225 },
]

const claimsByType = [
  { type: 'Collision', count: 12 }, { type: 'Theft', count: 5 },
  { type: 'Weather', count: 8 }, { type: 'Medical', count: 3 },
  { type: 'Fire', count: 2 }, { type: 'Other', count: 4 },
]

const policyPerformance = [
  { month: 'Oct', score: 88 }, { month: 'Nov', score: 90 },
  { month: 'Dec', score: 85 }, { month: 'Jan', score: 92 },
  { month: 'Feb', score: 94 }, { month: 'Mar', score: 91 },
]

const dotColors: Record<string, string> = {
  purple: 'bg-htc-primary', blue: 'bg-htc-blue', green: 'bg-green-500', red: 'bg-red-500', yellow: 'bg-htc-yellow',
}

const ttStyle = { borderRadius: 12, border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.12)', fontSize: 12, background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(8px)' }

export default function HomeTab() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showAllActivities, setShowAllActivities] = useState(false)
  const [allActivities, setAllActivities] = useState<Activity[]>([])

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true)
        const [s, a] = await Promise.all([dashboardApi.getSummary(), dashboardApi.getActivities(5)])
        setSummary(s); setActivities(a.activities)
      } catch (err) { setError((err as Error).message) }
      finally { setLoading(false) }
    }
    fetchData()
  }, [])

  if (loading) return <div className="flex items-center justify-center py-20"><Spinner size="md" className="text-htc-primary" /></div>
  if (error) return <div className="text-center py-20"><p className="text-red-500 font-medium">{error}</p><button onClick={() => window.location.reload()} className="mt-4 text-sm font-semibold text-htc-primary">Retry</button></div>

  const stats = [
    { label: 'Active Policies', value: String(summary?.activePolicies ?? 0), trend: 'All active', trendType: 'success' as const, tab: 'policies', iconBg: 'bg-gradient-to-br from-htc-primary to-htc-primary-dark', icon: <Shield size={20} strokeWidth={2} /> },
    { label: 'Next Payment', value: summary?.nextPayment ? formatCurrency(summary.nextPayment.amount / 100) : 'None', trend: summary?.nextPayment ? `Due ${formatDate(summary.nextPayment.dueDate)}` : 'No upcoming', trendType: (summary?.nextPayment ? 'warning' : 'neutral') as 'warning' | 'neutral', tab: 'billing', iconBg: 'bg-gradient-to-br from-htc-blue to-htc-blue-light', icon: <CreditCard size={20} strokeWidth={2} /> },
    { label: 'Open Claims', value: String(summary?.openClaims ?? 0), trend: summary?.openClaims ? 'In Review' : 'None open', trendType: (summary?.openClaims ? 'info' : 'success') as 'info' | 'success', tab: 'claims', iconBg: 'bg-gradient-to-br from-htc-orange to-htc-orange-dark', icon: <FileText size={20} strokeWidth={2} /> },
  ]

  const userName = user?.name?.split(' ')[0] ?? 'there'

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto pb-10">
      {/* Header — no AI agent button */}
      <div>
        <h1 className="font-display text-htc-h4 text-gray-900 tracking-tight">Dashboard Overview</h1>
        <p className="text-gray-500 text-htc-body2 mt-0.5">Welcome back, {userName}. Here is your portfolio analytics.</p>
      </div>

      {/* Top Stats */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="bg-white/60 backdrop-blur-2xl border border-white/80 p-1 flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-gray-200/50 shadow-sm rounded-2xl overflow-hidden">
          {stats.map(s => (
            <div key={s.label} onClick={() => navigate(`/dashboard/${s.tab}`)} className="flex-1 px-5 py-4 flex items-center gap-4 cursor-pointer hover:bg-white/50 transition-colors group">
              <div className={cn('w-12 h-12 rounded-full flex shrink-0 items-center justify-center shadow-md text-white group-hover:scale-110 transition-transform duration-500', s.iconBg)}>{s.icon}</div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-semibold text-gray-500 uppercase tracking-wider">{s.label}</p>
                <div className="flex items-center gap-3 mt-0.5">
                  <h3 className="text-2xl font-display font-bold text-gray-900 truncate">{s.value}</h3>
                  <Badge variant={s.trendType} className="shadow-sm px-2 py-0.5 text-[10px]">{s.trend}</Badge>
                </div>
              </div>
            </div>
          ))}
        </Card>
      </motion.div>

      {/* ═══ Row 1: Premium + Coverage Mix ═══ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Premium & Claims Trend (span 7) */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="lg:col-span-7">
          <Card className="bg-white/60 backdrop-blur-2xl border border-white/80 p-5 shadow-sm rounded-2xl h-full">
            <h3 className="font-display font-bold text-sm text-gray-900 mb-4">Premium vs Claims (6mo)</h3>
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={premiumTrend} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gPrem" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#2F2960" stopOpacity={0.25} /><stop offset="95%" stopColor="#2F2960" stopOpacity={0} /></linearGradient>
                    <linearGradient id="gClaim" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#EF7C31" stopOpacity={0.2} /><stop offset="95%" stopColor="#EF7C31" stopOpacity={0} /></linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#777' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#777' }} tickFormatter={v => `$${v}`} />
                  <RechartsTooltip contentStyle={ttStyle} />
                  <Area type="monotone" dataKey="premium" stroke="#2F2960" strokeWidth={2.5} fill="url(#gPrem)" name="Premium" dot={{ r: 3, fill: '#2F2960' }} />
                  <Area type="monotone" dataKey="claims" stroke="#EF7C31" strokeWidth={2} fill="url(#gClaim)" name="Claims" dot={{ r: 3, fill: '#EF7C31' }} strokeDasharray="4 4" />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 10, fontWeight: 600 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>

        {/* Coverage Mix Donut (span 5) */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="lg:col-span-5">
          <Card className="bg-white/60 backdrop-blur-2xl border border-white/80 p-5 shadow-sm rounded-2xl h-full">
            <h3 className="font-display font-bold text-sm text-gray-900 mb-4">Coverage Mix</h3>
            <div className="h-[190px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={coverageMix} cx="50%" cy="50%" innerRadius={45} outerRadius={72} paddingAngle={4} dataKey="value" strokeWidth={0}>
                    {coverageMix.map((e, i) => <Cell key={i} fill={e.fill} />)}
                  </Pie>
                  <RechartsTooltip contentStyle={ttStyle} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 justify-center mt-1">
              {coverageMix.map(c => <span key={c.name} className="flex items-center gap-1.5 text-[10px] font-bold text-text-muted"><span className="w-2.5 h-2.5 rounded-full" style={{ background: c.fill }} />{c.name} ({c.value}%)</span>)}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* ═══ Row 2: Billing Payments + Claims by Type + Policy Health ═══ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Billing: Paid vs Due */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <Card className="bg-white/60 backdrop-blur-2xl border border-white/80 p-5 shadow-sm rounded-2xl">
            <h3 className="font-display font-bold text-sm text-gray-900 mb-4">Billing: Paid vs Due</h3>
            <div className="h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={billingStatus} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#777' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#777' }} tickFormatter={v => `$${v}`} />
                  <RechartsTooltip contentStyle={ttStyle} />
                  <Bar dataKey="due" fill="#e5e7eb" radius={[4, 4, 0, 0]} name="Due" />
                  <Bar dataKey="paid" radius={[4, 4, 0, 0]} name="Paid" fill="url(#billingBarGrad)" />
                  <defs><linearGradient id="billingBarGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#388FCD" /><stop offset="100%" stopColor="#2F2960" /></linearGradient></defs>
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 10, fontWeight: 600 }} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>

        {/* Claims by Type */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="bg-white/60 backdrop-blur-2xl border border-white/80 p-5 shadow-sm rounded-2xl">
            <h3 className="font-display font-bold text-sm text-gray-900 mb-4">Claims by Type</h3>
            <div className="h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={claimsByType} layout="vertical" margin={{ top: 5, right: 15, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#777' }} />
                  <YAxis type="category" dataKey="type" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#777' }} width={60} />
                  <RechartsTooltip contentStyle={ttStyle} />
                  <Bar dataKey="count" radius={[0, 6, 6, 0]} name="Claims" fill="url(#claimHBarGrad)" barSize={16} />
                  <defs><linearGradient id="claimHBarGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#2F2960" /><stop offset="100%" stopColor="#50A9D3" /></linearGradient></defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>

        {/* Policy Health Score */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
          <Card className="bg-white/60 backdrop-blur-2xl border border-white/80 p-5 shadow-sm rounded-2xl">
            <h3 className="font-display font-bold text-sm text-gray-900 mb-4">Policy Health Score</h3>
            <div className="h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={policyPerformance} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#777' }} />
                  <YAxis domain={[70, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#777' }} />
                  <RechartsTooltip contentStyle={ttStyle} formatter={(v: number) => [`${v}/100`, 'Score']} />
                  <Line type="monotone" dataKey="score" stroke="#2F2960" strokeWidth={2.5} dot={{ r: 4, fill: '#2F2960', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6, strokeWidth: 0, fill: '#388FCD' }} name="Health" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* ═══ Row 3: Quick Actions + Activity Log ═══ */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Quick Actions */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="bg-white/60 backdrop-blur-2xl border border-white/80 p-5 shadow-sm rounded-2xl">
            <h3 className="font-display font-bold text-sm text-gray-900 mb-4">Quick Actions</h3>
            <div className="flex flex-col gap-2.5">
              {[
                { label: 'File a Claim', desc: 'Start new report', iconBg: 'bg-red-100 text-red-600', tab: 'claims', icon: <FileText size={15} strokeWidth={2.5} /> },
                { label: 'Pay Bill', desc: 'Outstanding balance', iconBg: 'bg-blue-100 text-blue-600', tab: 'billing', icon: <CreditCard size={15} strokeWidth={2.5} /> },
                { label: 'View Policies', desc: 'Active coverage', iconBg: 'bg-emerald-100 text-emerald-600', tab: 'policies', icon: <Shield size={15} strokeWidth={2.5} /> },
              ].map(a => (
                <button key={a.label} onClick={() => navigate(`/dashboard/${a.tab}`)} className="group flex items-center gap-3 p-2.5 rounded-lg border border-gray-100 hover:border-transparent bg-white hover:shadow-md transition-all text-left">
                  <div className={cn('w-9 h-9 rounded-lg flex shrink-0 items-center justify-center group-hover:scale-110 transition-transform', a.iconBg)}>{a.icon}</div>
                  <div className="flex-1"><span className="block text-sm font-semibold text-gray-900">{a.label}</span><span className="block text-[10px] text-gray-500">{a.desc}</span></div>
                  <ChevronRight size={14} className="text-gray-300 group-hover:text-htc-primary transition-colors" />
                </button>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Activity Log (span 3) */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="lg:col-span-3">
          <Card className="bg-white/60 backdrop-blur-2xl border border-white/80 p-0 shadow-sm rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100/60 flex items-center justify-between bg-white/40">
              <h3 className="font-display font-bold text-sm text-gray-900">
                Activity Log {showAllActivities && <span className="text-text-muted font-normal">({(showAllActivities ? allActivities : activities).length} items)</span>}
              </h3>
              <button
                onClick={async () => {
                  if (!showAllActivities && allActivities.length === 0) {
                    try {
                      const res = await dashboardApi.getActivities(50)
                      setAllActivities(res.activities)
                    } catch {}
                  }
                  setShowAllActivities(!showAllActivities)
                }}
                className="text-[10px] font-bold text-htc-primary hover:text-htc-btn-hover flex items-center gap-1 group bg-bg-4 px-3 py-1 rounded-full"
              >
                {showAllActivities ? 'Show Less' : 'View All'} <ArrowRight size={12} className={cn('transition-transform', showAllActivities ? 'rotate-90' : 'group-hover:translate-x-0.5')} />
              </button>
            </div>
            <div className={cn('divide-y divide-gray-100/60', showAllActivities && 'max-h-[400px] overflow-y-auto')}>
              {(showAllActivities ? allActivities : activities).length === 0 ? (
                <div className="text-center py-10"><p className="text-sm text-gray-500">No recent activity.</p></div>
              ) : (showAllActivities ? allActivities : activities).map(a => (
                <div key={a.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-white/60 transition-colors cursor-pointer group">
                  <div className={cn('w-2 h-2 rounded-full shrink-0', dotColors[a.color] || 'bg-gray-400')} />
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-1 md:gap-4 items-center">
                    <p className="text-sm font-semibold text-gray-900 group-hover:text-htc-primary transition-colors truncate">{a.title}</p>
                    <p className="text-xs text-gray-500 truncate">{a.description}</p>
                    <p className="text-[10px] font-medium text-gray-400 uppercase tracking-wider md:text-right">{formatDate(a.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
