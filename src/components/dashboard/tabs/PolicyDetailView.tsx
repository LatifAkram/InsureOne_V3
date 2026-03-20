import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Badge from '@/components/ui/Badge.tsx'
import Button from '@/components/ui/Button.tsx'
import Modal from '@/components/ui/Modal.tsx'
import Input from '@/components/ui/Input.tsx'
import Select from '@/components/ui/Select.tsx'
import Textarea from '@/components/ui/Textarea.tsx'
import Spinner from '@/components/ui/Spinner.tsx'
import PersonalAutoPolicy from './PersonalAutoPolicy.tsx'
import PersonalHomePolicy from './PersonalHomePolicy.tsx'
import { policiesApi } from '@/lib/api/policies.api.ts'
import { formatCurrency, formatDate } from '@/lib/format.ts'
import { useNotificationStore } from '@/stores/notification.store.ts'
import { cn } from '@/lib/cn.ts'
import { ArrowLeft, ChevronLeft, ChevronRight, Check, Shield, Users, Car, FileText, Home, Lock, Wrench, BarChart3 } from 'lucide-react'
import { AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts'
import type { Policy, PolicyCoverage, PolicyDocument, Endorsement, PolicyStatus } from '@/types/index.ts'

interface PolicyDetailViewProps { policyId: string; onBack: () => void }

const statusBadge: Record<PolicyStatus, 'success' | 'error' | 'warning' | 'neutral'> = { active: 'success', expired: 'error', pending: 'warning', cancelled: 'neutral', lapsed: 'error' }
const endorsementStatusBadge: Record<string, 'success' | 'warning' | 'error' | 'neutral'> = { pending: 'warning', approved: 'success', rejected: 'error' }

/* ── Step indicator icons ── */
const autoStepIcons = [BarChart3, Shield, Users, Car, Shield, FileText, FileText]
const homeStepIcons = [BarChart3, Shield, Home, Lock, Wrench, Shield, FileText, FileText]

export default function PolicyDetailView({ policyId, onBack }: PolicyDetailViewProps) {
  const addNotification = useNotificationStore((s) => s.addNotification)
  const [policy, setPolicy] = useState<Policy | null>(null)
  const [coverages, setCoverages] = useState<PolicyCoverage[]>([])
  const [documents, setDocuments] = useState<PolicyDocument[]>([])
  const [endorsements, setEndorsements] = useState<Endorsement[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentStep, setCurrentStep] = useState(0)
  const [endorsementModalOpen, setEndorsementModalOpen] = useState(false)
  const [endorsementForm, setEndorsementForm] = useState({ type: 'modify', description: '', effectiveDate: '' })
  const [submittingEndorsement, setSubmittingEndorsement] = useState(false)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const fetchAll = async () => {
    try {
      setLoading(true); setError(null)
      const [policyRes, coveragesRes, docsRes, endorsementsRes] = await Promise.all([
        policiesApi.getDetail(policyId), policiesApi.getCoverages(policyId),
        policiesApi.getDocuments(policyId), policiesApi.getEndorsements(policyId),
      ])
      setPolicy(policyRes.policy); setCoverages(coveragesRes.coverages)
      setDocuments(docsRes.documents); setEndorsements(endorsementsRes.endorsements)
    } catch (err) { setError((err as Error).message || 'Failed to load') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchAll() }, [policyId])

  const handleAction = async (action: string, fn: () => Promise<void>) => {
    try { setActionLoading(action); await fn(); await fetchAll() }
    catch (err) { addNotification(`Failed: ${(err as Error).message}`, 'error') }
    finally { setActionLoading(null) }
  }

  const handleSubmitEndorsement = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setSubmittingEndorsement(true)
      await policiesApi.submitEndorsement(policyId, { type: endorsementForm.type, description: endorsementForm.description || undefined, effectiveDate: endorsementForm.effectiveDate || undefined })
      addNotification('Endorsement request submitted!'); setEndorsementModalOpen(false)
      setEndorsementForm({ type: 'modify', description: '', effectiveDate: '' }); await fetchAll()
    } catch (err) { addNotification(`Failed: ${(err as Error).message}`, 'error') }
    finally { setSubmittingEndorsement(false) }
  }

  if (loading) return <div className="flex items-center justify-center py-20"><Spinner size="md" className="text-htc-primary" /></div>
  if (error || !policy) return (
    <div className="text-center py-20">
      <p className="text-red-500 font-medium">{error || 'Policy not found'}</p>
      <button onClick={onBack} className="mt-4 text-sm font-semibold text-htc-primary">Back</button>
    </div>
  )

  const isAuto = policy.type === 'auto'
  const isHome = policy.type === 'home'

  const steps = [
    { id: 'overview', label: 'Overview' },
    ...(isAuto ? [
      { id: 'policy-info', label: 'Policy Info' },
      { id: 'drivers', label: 'Drivers' },
      { id: 'vehicles', label: 'Vehicles' },
      { id: 'pa-coverages', label: 'PA Coverages' },
    ] : isHome ? [
      { id: 'policy-info', label: 'Policy Info' },
      { id: 'dwelling', label: 'Dwelling' },
      { id: 'protection', label: 'Protection' },
      { id: 'construction', label: 'Construction' },
      { id: 'home-coverages', label: 'Coverages' },
    ] : []),
    { id: 'documents', label: 'Documents' },
    { id: 'endorsements', label: 'Endorsements' },
  ]

  const stepIcons = isAuto ? autoStepIcons : homeStepIcons
  const progress = ((currentStep) / (steps.length - 1)) * 100
  const activeStepId = steps[currentStep]?.id

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-[1100px] mx-auto pb-8">
      {/* Back */}
      <button onClick={onBack} className="inline-flex items-center gap-2 text-htc-body2 font-semibold text-text-muted hover:text-htc-primary mb-5 group">
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Policies
      </button>

      {/* ═══ Wizard Container ═══ */}
      <div className="bg-white rounded-2xl shadow-[0_20px_60px_rgba(47,41,96,0.08)] border border-white/60 overflow-hidden">

        {/* ── Compact Header ── */}
        <div className="relative px-8 pt-7 pb-5 overflow-hidden">
          {/* Gradient bg */}
          <div className="absolute inset-0 bg-gradient-to-br from-htc-primary via-htc-primary-dark to-[#1a1545]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(162,92,204,0.15),transparent_60%)]" />
          <div className="relative flex items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-white font-display text-lg font-bold">{policy.displayName}</h1>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/15 text-white/90 backdrop-blur-sm border border-white/10">
                  {policy.status}
                </span>
              </div>
              <p className="text-white/50 text-xs mt-1">{policy.policyNumber} &bull; {formatDate(policy.validFrom)} – {formatDate(policy.validUntil)}</p>
            </div>
            <div className="text-right">
              <p className="text-white/40 text-[10px] uppercase tracking-wider font-bold">Premium</p>
              <p className="text-white text-xl font-display font-bold font-mono tracking-tight">
                {formatCurrency(policy.premium / 100)}<span className="text-white/40 text-xs font-normal ml-0.5">/{policy.premiumFrequency === 'monthly' ? 'mo' : 'yr'}</span>
              </p>
            </div>
          </div>
        </div>

        {/* ── Ultra Modern Step Indicator ── */}
        <div className="px-8 py-6 bg-gradient-to-b from-gray-50 to-white border-b border-gray-100">
          {/* Progress bar track */}
          <div className="relative mb-2">
            <div className="absolute top-4 left-0 right-0 h-[3px] bg-gray-200 rounded-full" />
            <motion.div
              className="absolute top-4 left-0 h-[3px] rounded-full"
              style={{ background: 'linear-gradient(90deg, #2F2960, #388FCD, #50A9D3)' }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5, ease: [0.25, 1, 0.5, 1] }}
            />

            {/* Step circles */}
            <div className="relative flex justify-between">
              {steps.map((step, i) => {
                const isCompleted = i < currentStep
                const isActive = i === currentStep
                const isFuture = i > currentStep
                const Icon = stepIcons[i] || FileText

                return (
                  <button
                    key={step.id}
                    onClick={() => setCurrentStep(i)}
                    className="flex flex-col items-center group relative"
                    style={{ width: `${100 / steps.length}%` }}
                  >
                    {/* Circle */}
                    <motion.div
                      className={cn(
                        'relative w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 z-10',
                        isCompleted && 'bg-htc-primary shadow-[0_0_0_3px_rgba(47,41,96,0.15)]',
                        isActive && 'bg-white border-[3px] border-htc-primary shadow-[0_0_0_4px_rgba(47,41,96,0.1),0_4px_12px_rgba(47,41,96,0.2)]',
                        isFuture && 'bg-white border-2 border-gray-200',
                      )}
                      animate={isActive ? { scale: [1, 1.1, 1] } : {}}
                      transition={{ duration: 1.5, repeat: isActive ? Infinity : 0, ease: 'easeInOut' }}
                    >
                      {isCompleted ? (
                        <Check size={14} className="text-white" strokeWidth={3} />
                      ) : (
                        <Icon size={14} className={cn(isActive ? 'text-htc-primary' : 'text-gray-300')} strokeWidth={2} />
                      )}
                    </motion.div>

                    {/* Label */}
                    <span className={cn(
                      'text-[9px] font-bold uppercase tracking-wider mt-2 transition-colors whitespace-nowrap',
                      isActive ? 'text-htc-primary' : isCompleted ? 'text-htc-primary/60' : 'text-gray-300',
                    )}>
                      {step.label}
                    </span>

                    {/* Active pill indicator */}
                    {isActive && (
                      <motion.div
                        layoutId="activeStep"
                        className="absolute -bottom-3 w-8 h-1 rounded-full bg-htc-primary"
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      />
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* ── Step Content ── */}
        <div className="px-8 py-8 min-h-[350px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStepId}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.3, ease: [0.25, 1, 0.5, 1] }}
            >
              {/* Overview with Charts */}
              {activeStepId === 'overview' && (() => {
                const premiumTrend = [{ m: 'Jan', v: 180 }, { m: 'Feb', v: 185 }, { m: 'Mar', v: 182 }, { m: 'Apr', v: 190 }, { m: 'May', v: 195 }, { m: 'Jun', v: 200 }]
                const coverageSplit = [
                  { name: 'Liability', value: 40, fill: '#2F2960' },
                  { name: 'Collision', value: 25, fill: '#388FCD' },
                  { name: 'Comprehensive', value: 20, fill: '#50A9D3' },
                  { name: 'Medical', value: 15, fill: '#EF7C31' },
                ]
                return (
                <div className="space-y-6">
                  {/* Stat Cards */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: 'Deductible', value: formatCurrency(policy.deductible / 100), color: 'from-htc-primary/5 to-htc-primary/[0.02]' },
                      { label: 'Coverage Limit', value: formatCurrency(policy.coverageLimit / 100), color: 'from-htc-blue/5 to-htc-blue/[0.02]' },
                      { label: 'Auto-Renew', value: policy.autoRenew ? 'Yes' : 'No', color: 'from-htc-orange/5 to-htc-orange/[0.02]' },
                      { label: 'Policy Type', value: policy.type.replace('_', ' '), color: 'from-htc-purple/5 to-htc-purple/[0.02]' },
                    ].map((stat) => (
                      <div key={stat.label} className={`bg-gradient-to-br ${stat.color} rounded-xl p-4 border border-gray-100/50`}>
                        <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider">{stat.label}</p>
                        <p className="text-lg font-display font-bold mt-1 capitalize">{stat.value}</p>
                      </div>
                    ))}
                  </div>

                  {/* Charts Row — 2 charts only */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Premium Trend */}
                    <div className="bg-white rounded-xl border border-gray-100 p-4">
                      <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-3">Premium Trend (6mo)</p>
                      <div className="h-[160px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={premiumTrend} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                            <defs><linearGradient id="policyGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#2F2960" stopOpacity={0.3} /><stop offset="95%" stopColor="#2F2960" stopOpacity={0} /></linearGradient></defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                            <XAxis dataKey="m" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#777' }} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#777' }} tickFormatter={v => `$${v}`} />
                            <RechartsTooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: 12 }} />
                            <Area type="monotone" dataKey="v" stroke="#2F2960" strokeWidth={2.5} fill="url(#policyGrad)" dot={{ r: 3, fill: '#2F2960' }} activeDot={{ r: 5, strokeWidth: 0 }} />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Coverage Split Donut */}
                    <div className="bg-white rounded-xl border border-gray-100 p-4">
                      <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-3">Coverage Split</p>
                      <div className="h-[160px] flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie data={coverageSplit} cx="50%" cy="50%" innerRadius={40} outerRadius={62} paddingAngle={4} dataKey="value" strokeWidth={0}>
                              {coverageSplit.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                            </Pie>
                            <RechartsTooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: 12 }} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1 justify-center">
                        {coverageSplit.map(c => <span key={c.name} className="flex items-center gap-1 text-[9px] font-semibold text-text-muted"><span className="w-2 h-2 rounded-full" style={{ background: c.fill }} />{c.name}</span>)}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <Button size="sm" onClick={() => handleAction('renewal', () => policiesApi.requestRenewal(policyId))} loading={actionLoading === 'renewal'} disabled={policy.status !== 'active'}>Renew</Button>
                    <Button size="sm" variant="ghost" onClick={() => handleAction('cancel', () => policiesApi.requestCancellation(policyId))} loading={actionLoading === 'cancel'} disabled={policy.status !== 'active'} className="!text-red-500 hover:!bg-red-50">Cancel</Button>
                    <Button size="sm" variant="secondary" onClick={() => setEndorsementModalOpen(true)}>Endorsement</Button>
                  </div>
                </div>
                )
              })()}

              {/* LOB sections */}
              {isAuto && ['policy-info', 'drivers', 'vehicles', 'pa-coverages'].includes(activeStepId) && <PersonalAutoPolicy section={activeStepId} />}
              {isHome && ['policy-info', 'dwelling', 'protection', 'construction', 'home-coverages'].includes(activeStepId) && <PersonalHomePolicy section={activeStepId} />}

              {/* Documents */}
              {activeStepId === 'documents' && (
                documents.length === 0 ? <p className="text-htc-body2 text-text-muted py-12 text-center">No documents available.</p> : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {documents.map((doc) => (
                      <div key={doc.id} className="flex items-center gap-3 p-4 rounded-xl border border-gray-100 hover:border-htc-primary/20 hover:bg-bg-4/30 transition-all cursor-pointer group">
                        <div className="w-10 h-10 rounded-xl bg-bg-4 flex items-center justify-center text-htc-primary group-hover:scale-105 transition-transform"><FileText size={18} /></div>
                        <div className="flex-1 min-w-0">
                          <p className="text-htc-body2 font-semibold truncate">{doc.filename}</p>
                          <p className="text-htc-caption text-text-muted capitalize">{doc.type.replace('_', ' ')} &bull; {formatDate(doc.uploadedAt)}</p>
                        </div>
                        <span className="text-htc-caption text-text-light">{(doc.fileSize / 1024).toFixed(0)} KB</span>
                      </div>
                    ))}
                  </div>
                )
              )}

              {/* Endorsements */}
              {activeStepId === 'endorsements' && (
                endorsements.length === 0 ? <p className="text-htc-body2 text-text-muted py-12 text-center">No endorsements on record.</p> : (
                  <div className="overflow-x-auto rounded-xl border border-gray-100">
                    <table className="w-full">
                      <thead><tr className="bg-gray-50/80">
                        {['Type', 'Description', 'Status', 'Effective', 'Requested'].map(h => (
                          <th key={h} className="text-left text-htc-caption font-bold text-text-muted uppercase py-3 px-4">{h}</th>
                        ))}
                      </tr></thead>
                      <tbody>
                        {endorsements.map((end) => (
                          <tr key={end.id} className="border-t border-gray-50 hover:bg-gray-50/50">
                            <td className="py-3 px-4 text-htc-body2 capitalize">{end.type.replace(/_/g, ' ')}</td>
                            <td className="py-3 px-4 text-htc-body2 text-text-muted">{end.description || '—'}</td>
                            <td className="py-3 px-4"><Badge variant={endorsementStatusBadge[end.status] || 'neutral'}>{end.status}</Badge></td>
                            <td className="py-3 px-4 text-htc-body2 text-text-muted">{end.effectiveDate ? formatDate(end.effectiveDate) : '—'}</td>
                            <td className="py-3 px-4 text-htc-body2 text-text-muted">{formatDate(end.createdAt)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* ── Navigation Footer ── */}
        <div className="px-8 py-4 border-t border-gray-100 bg-gray-50/30 flex items-center justify-between">
          <button
            onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
            disabled={currentStep === 0}
            className={cn(
              'inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all',
              currentStep === 0 ? 'text-gray-300 cursor-not-allowed' : 'text-text-muted hover:text-htc-primary hover:bg-bg-4'
            )}
          >
            <ChevronLeft size={16} /> Previous
          </button>

          <div className="flex items-center gap-1.5">
            {steps.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentStep(i)}
                className={cn(
                  'rounded-full transition-all duration-300',
                  i === currentStep ? 'w-6 h-2 bg-htc-primary' : i < currentStep ? 'w-2 h-2 bg-htc-primary/40' : 'w-2 h-2 bg-gray-200'
                )}
              />
            ))}
          </div>

          <button
            onClick={() => setCurrentStep(Math.min(steps.length - 1, currentStep + 1))}
            disabled={currentStep === steps.length - 1}
            className={cn(
              'inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all',
              currentStep === steps.length - 1 ? 'text-gray-300 cursor-not-allowed' : 'text-white bg-htc-primary hover:bg-htc-primary-dark shadow-sm hover:shadow-md'
            )}
          >
            Next <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Endorsement Modal */}
      <Modal isOpen={endorsementModalOpen} onClose={() => setEndorsementModalOpen(false)} title="Request Endorsement">
        <form onSubmit={handleSubmitEndorsement} className="space-y-4">
          <Select label="Type" id="end-type" value={endorsementForm.type} onChange={(e) => setEndorsementForm(p => ({ ...p, type: e.target.value }))}
            options={[
              { value: 'add_coverage', label: 'Add Coverage' },
              { value: 'remove_coverage', label: 'Remove Coverage' },
              ...(isAuto ? [
                { value: 'add_driver', label: 'Add Driver' },
                { value: 'remove_driver', label: 'Remove Driver' },
                { value: 'add_vehicle', label: 'Add Vehicle' },
              ] : []),
              { value: 'modify', label: 'General Modification' },
            ]} required />
          <Textarea label="Description" id="end-desc" value={endorsementForm.description} onChange={(e) => setEndorsementForm(p => ({ ...p, description: e.target.value }))} placeholder="Describe the change..." required />
          <Input label="Effective Date" id="end-date" type="date" value={endorsementForm.effectiveDate} onChange={(e) => setEndorsementForm(p => ({ ...p, effectiveDate: e.target.value }))} />
          <Button type="submit" loading={submittingEndorsement} className="w-full">Submit Request</Button>
        </form>
      </Modal>
    </motion.div>
  )
}
