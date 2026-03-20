import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Badge from '@/components/ui/Badge.tsx'
import Button from '@/components/ui/Button.tsx'
import Spinner from '@/components/ui/Spinner.tsx'
import { claimsApi } from '@/lib/api/claims.api.ts'
import { formatCurrency, formatDate } from '@/lib/format.ts'
import { useNotificationStore } from '@/stores/notification.store.ts'
import { cn } from '@/lib/cn.ts'
import { ArrowLeft, ChevronLeft, ChevronRight, Check, Info, Phone, MapPin, Shield, UserCheck, Activity, FileText, MessageSquare, Car, Wrench } from 'lucide-react'
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts'
import type { Claim, ClaimStatus } from '@/types/index.ts'

interface ClaimDetailViewProps { claimId: string; onBack: () => void }

const statusBadge: Record<ClaimStatus, 'success' | 'warning' | 'info' | 'error' | 'neutral'> = { reported: 'info', review: 'warning', estimation: 'warning', approved: 'success', denied: 'error', paid: 'success', closed: 'neutral' }

const autoCoverages = [
  { category: 'Personal Injury Protection - PA', items: ['Funeral Benefits', 'Medical', 'Replacement Services', 'Survivor Benefits', 'Work Loss'] },
  { category: 'Property Damage - PA', items: ['Property Damage - Property', 'Property Damage - Vehicle'] },
  { category: 'Property Protection Insurance', items: ['Property Protection - Property', 'Property Protection - Vehicle'] },
  { category: 'Bodily Injury', items: ['Bodily Injury Liability'] },
  { category: 'Limited Property Damage', items: ['Limited Property Damage'] },
  { category: 'Underinsured Motorist - BI', items: ['Underinsured Motorist BI'] },
  { category: 'Uninsured Motorist - BI', items: ['Uninsured Motorist BI'] },
  { category: 'Vehicle Coverage', items: ['Emergency Roadside Service', 'Physical Damage - Collision', 'Physical Damage - Comprehensive', 'Rental Reimbursement'] },
]

const homeCoverages = [
  { category: 'Dwelling Coverage', items: ['Structure Protection', 'Attached Structures', 'Rebuilding Cost'] },
  { category: 'Personal Property', items: ['Contents Coverage', 'Scheduled Personal Property', 'Off-Premises Coverage'] },
  { category: 'Liability Protection', items: ['Personal Liability', 'Guest Medical Payments'] },
  { category: 'Additional Living Expenses', items: ['Temporary Housing', 'Extra Living Costs', 'Loss of Rental Income'] },
  { category: 'Other Structures', items: ['Detached Garage', 'Fences', 'Sheds'] },
  { category: 'Water Backup & Sump', items: ['Sewer Backup', 'Sump Overflow'] },
  { category: 'Ordinance or Law', items: ['Demolition Cost', 'Increased Construction Cost'] },
]

const claimantTypes = ['<none>', 'Insured', 'Member of household', "Driver of insured's vehicle", 'Owner of other vehicle', 'Driver of other vehicle', "Occupant of insured's vehicle", 'Occupant of other vehicle', 'Pedestrian or bystander', 'Owner of lost/damaged property', 'Customer', 'Employee', 'Other third party']

function F({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-2 gap-4 py-2 border-b border-gray-50 last:border-0">
      <span className="text-sm text-gray-500 font-medium">{label}</span>
      <span className="text-sm text-gray-900 font-semibold">{value}</span>
    </div>
  )
}

const stepConfig = [
  { id: 'overview', label: 'Overview', icon: Info },
  { id: 'reported', label: 'Reported By', icon: Phone },
  { id: 'loss', label: 'Loss Details', icon: MapPin },
  { id: 'services', label: 'Services', icon: Car },
  { id: 'exposure', label: 'Exposures', icon: Shield },
  { id: 'claimant', label: 'Claimant', icon: UserCheck },
  { id: 'injury', label: 'Injury', icon: Activity },
  { id: 'timeline', label: 'Timeline', icon: Wrench },
  { id: 'docs', label: 'Docs & Notes', icon: FileText },
]

export default function ClaimDetailView({ claimId, onBack }: ClaimDetailViewProps) {
  const addNotification = useNotificationStore((s) => s.addNotification)
  const [claim, setClaim] = useState<Claim | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentStep, setCurrentStep] = useState(0)
  const [noteText, setNoteText] = useState('')
  const [addingNote, setAddingNote] = useState(false)
  const [settlementLoading, setSettlementLoading] = useState<string | null>(null)
  const [selectedClaimantType, setSelectedClaimantType] = useState('<none>')
  const [injuryDescription, setInjuryDescription] = useState('')

  const fetchClaim = async () => {
    try { setLoading(true); setError(null); const res = await claimsApi.getDetail(claimId); setClaim(res.claim) }
    catch (err) { setError((err as Error).message || 'Failed to load') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchClaim() }, [claimId])

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault(); if (!noteText.trim()) return
    try { setAddingNote(true); await claimsApi.addNote(claimId, noteText.trim()); setNoteText(''); addNotification('Note added.'); await fetchClaim() }
    catch (err) { addNotification(`Failed: ${(err as Error).message}`, 'error') }
    finally { setAddingNote(false) }
  }

  if (loading) return <div className="flex items-center justify-center py-20"><Spinner size="md" className="text-htc-primary" /></div>
  if (error || !claim) return <div className="text-center py-20"><p className="text-red-500 font-medium">{error || 'Claim not found'}</p><button onClick={onBack} className="mt-4 text-sm font-semibold text-htc-primary">Back</button></div>

  const canSettle = claim.status === 'approved' || claim.status === 'estimation'
  const progress = (currentStep / (stepConfig.length - 1)) * 100
  const activeId = stepConfig[currentStep].id

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-[1100px] mx-auto pb-8">
      <button onClick={onBack} className="inline-flex items-center gap-2 text-htc-body2 font-semibold text-text-muted hover:text-htc-primary mb-5 group">
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Claims
      </button>

      <div className="bg-white rounded-2xl shadow-[0_20px_60px_rgba(47,41,96,0.08)] border border-white/60 overflow-hidden">
        {/* Header */}
        <div className="relative px-8 pt-7 pb-5 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-htc-blue via-htc-primary to-htc-primary-dark" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(80,169,211,0.2),transparent_60%)]" />
          <div className="relative flex items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-white font-display text-lg font-bold">{claim.claimNumber}</h1>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/15 text-white/90 backdrop-blur-sm border border-white/10">{claim.status}</span>
              </div>
              <p className="text-white/50 text-xs mt-1">{claim.type} &bull; Filed {formatDate(claim.filedDate)}{claim.policyNumber && <> &bull; Policy {claim.policyNumber}</>}</p>
            </div>
            <div className="text-right">
              <p className="text-white/40 text-[10px] uppercase tracking-wider font-bold">Claimed</p>
              <p className="text-white text-xl font-display font-bold font-mono tracking-tight">{formatCurrency(claim.amountClaimed / 100)}</p>
              {claim.amountApproved != null && claim.amountApproved > 0 && <p className="text-green-300 text-xs font-mono mt-0.5">Approved: {formatCurrency(claim.amountApproved / 100)}</p>}
            </div>
          </div>
        </div>

        {/* Step Indicator */}
        <div className="px-8 py-6 bg-gradient-to-b from-gray-50 to-white border-b border-gray-100">
          <div className="relative mb-2">
            <div className="absolute top-4 left-0 right-0 h-[3px] bg-gray-200 rounded-full" />
            <motion.div className="absolute top-4 left-0 h-[3px] rounded-full" style={{ background: 'linear-gradient(90deg, #50A9D3, #2F2960, #388FCD)' }} animate={{ width: `${progress}%` }} transition={{ duration: 0.5, ease: [0.25, 1, 0.5, 1] }} />
            <div className="relative flex justify-between">
              {stepConfig.map((step, i) => {
                const Icon = step.icon
                const done = i < currentStep, active = i === currentStep, future = i > currentStep
                return (
                  <button key={step.id} onClick={() => setCurrentStep(i)} className="flex flex-col items-center group" style={{ width: `${100 / stepConfig.length}%` }}>
                    <motion.div className={cn('relative w-8 h-8 rounded-full flex items-center justify-center z-10 transition-all duration-300',
                      done && 'bg-htc-primary shadow-[0_0_0_3px_rgba(47,41,96,0.15)]',
                      active && 'bg-white border-[3px] border-htc-primary shadow-[0_0_0_4px_rgba(47,41,96,0.1),0_4px_12px_rgba(47,41,96,0.2)]',
                      future && 'bg-white border-2 border-gray-200'
                    )} animate={active ? { scale: [1, 1.1, 1] } : {}} transition={{ duration: 1.5, repeat: active ? Infinity : 0, ease: 'easeInOut' }}>
                      {done ? <Check size={14} className="text-white" strokeWidth={3} /> : <Icon size={14} className={active ? 'text-htc-primary' : 'text-gray-300'} strokeWidth={2} />}
                    </motion.div>
                    <span className={cn('text-[9px] font-bold uppercase tracking-wider mt-2 whitespace-nowrap', active ? 'text-htc-primary' : done ? 'text-htc-primary/60' : 'text-gray-300')}>{step.label}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="px-8 py-8 min-h-[350px]">
          <AnimatePresence mode="wait">
            <motion.div key={activeId} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.3, ease: [0.25, 1, 0.5, 1] }}>

              {activeId === 'overview' && (() => {
                const claimProgress = [
                  { stage: 'Reported', days: 1 }, { stage: 'Review', days: 3 }, { stage: 'Estimation', days: 5 }, { stage: 'Approval', days: 2 }, { stage: 'Settlement', days: 4 },
                ]
                const lossByType = claim.policyType === 'auto'
                  ? [
                    { name: 'Collision', value: 45, fill: '#2F2960' },
                    { name: 'Theft', value: 20, fill: '#388FCD' },
                    { name: 'Weather', value: 18, fill: '#50A9D3' },
                    { name: 'Vandalism', value: 10, fill: '#EF7C31' },
                    { name: 'Other', value: 7, fill: '#A25CCC' },
                  ]
                  : [
                    { name: 'Weather', value: 35, fill: '#2F2960' },
                    { name: 'Water', value: 25, fill: '#388FCD' },
                    { name: 'Fire', value: 18, fill: '#EF7C31' },
                    { name: 'Theft', value: 12, fill: '#50A9D3' },
                    { name: 'Other', value: 10, fill: '#A25CCC' },
                  ]
                return (
                <div className="space-y-6">
                  {/* Stat Cards */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { l: 'Incident Date', v: claim.incidentDate ? formatDate(claim.incidentDate) : '—' },
                      { l: 'Location', v: claim.incidentLocation || '—' },
                      { l: 'Adjuster', v: claim.adjusterName || '—' },
                      { l: 'Est. Resolution', v: claim.estimatedResolution || '—' },
                    ].map(s => (
                      <div key={s.l} className="bg-gradient-to-br from-htc-primary/5 to-transparent rounded-xl p-4 border border-gray-100/50">
                        <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider">{s.l}</p>
                        <p className="text-sm font-display font-bold mt-1">{s.v}</p>
                      </div>
                    ))}
                  </div>

                  {/* Charts */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Processing Time */}
                    <div className="bg-white rounded-xl border border-gray-100 p-4">
                      <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-3">Avg. Processing Days by Stage</p>
                      <div className="h-[160px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={claimProgress} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                            <XAxis dataKey="stage" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#777' }} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#777' }} />
                            <RechartsTooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: 12 }} formatter={(v: number) => [`${v} days`, 'Duration']} />
                            <Bar dataKey="days" radius={[6, 6, 0, 0]} fill="url(#claimBarGrad)" />
                            <defs><linearGradient id="claimBarGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#388FCD" /><stop offset="100%" stopColor="#2F2960" /></linearGradient></defs>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Loss Type Distribution */}
                    <div className="bg-white rounded-xl border border-gray-100 p-4">
                      <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-3">Loss Type Distribution</p>
                      <div className="h-[160px] flex items-center">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie data={lossByType} cx="50%" cy="50%" innerRadius={38} outerRadius={60} paddingAngle={3} dataKey="value" strokeWidth={0}>
                              {lossByType.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                            </Pie>
                            <RechartsTooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: 12 }} formatter={(v: number) => [`${v}%`, 'Share']} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 justify-center">
                        {lossByType.map(c => <span key={c.name} className="flex items-center gap-1 text-[9px] font-semibold text-text-muted"><span className="w-2 h-2 rounded-full" style={{ background: c.fill }} />{c.name}</span>)}
                      </div>
                    </div>
                  </div>

                  {claim.description && <div><p className="text-xs text-text-muted uppercase font-semibold mb-1">Description</p><p className="text-htc-body2">{claim.description}</p></div>}
                  {canSettle && (
                    <div className="flex gap-3 pt-2">
                      <Button size="sm" onClick={async () => { setSettlementLoading('accept'); try { await claimsApi.acceptSettlement(claimId); addNotification('Settlement accepted!'); await fetchClaim() } catch (err) { addNotification(`Failed: ${(err as Error).message}`, 'error') } finally { setSettlementLoading(null) } }} loading={settlementLoading === 'accept'}>Accept Settlement</Button>
                      <Button size="sm" variant="ghost" onClick={async () => { setSettlementLoading('reject'); try { await claimsApi.rejectSettlement(claimId); addNotification('Settlement rejected.'); await fetchClaim() } catch (err) { addNotification(`Failed: ${(err as Error).message}`, 'error') } finally { setSettlementLoading(null) } }} loading={settlementLoading === 'reject'} className="!text-red-500 hover:!bg-red-50">Reject Settlement</Button>
                    </div>
                  )}
                </div>
                )
              })()}

              {activeId === 'reported' && (
                <div className="overflow-x-auto rounded-xl border border-gray-100">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-[#EFF0FC]">
                        <th className="text-left px-5 py-3 font-semibold text-[#2F2960] uppercase tracking-wider text-xs">How Reported</th>
                        <th className="text-left px-5 py-3 font-semibold text-[#2F2960] uppercase tracking-wider text-xs">Reporter Name</th>
                        <th className="text-left px-5 py-3 font-semibold text-[#2F2960] uppercase tracking-wider text-xs">Relation</th>
                        <th className="text-left px-5 py-3 font-semibold text-[#2F2960] uppercase tracking-wider text-xs">Date of Notice</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t border-gray-50 hover:bg-gray-50/50 transition-colors">
                        <td className="px-5 py-4 font-medium text-gray-900">Phone</td>
                        <td className="px-5 py-4 font-medium text-gray-900">John Mitchell</td>
                        <td className="px-5 py-4 font-medium text-gray-900">Self/Insured</td>
                        <td className="px-5 py-4 font-medium text-gray-900">{claim.filedDate ? formatDate(claim.filedDate) : '—'}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              {activeId === 'loss' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <F label="Loss Cause" value={claim.type || '—'} />
                    <F label="Loss Date" value={claim.incidentDate ? formatDate(claim.incidentDate) : '—'} />
                    <F label="Jurisdiction" value="MI" />
                  </div>
                  {claim.description && <div><p className="text-xs text-text-muted uppercase font-semibold mb-1">What Happened</p><p className="text-sm">{claim.description}</p></div>}
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Loss Location</h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <F label="Address" value={claim.incidentLocation || '—'} />
                    <F label="City" value="Detroit" /><F label="County" value="Wayne" />
                    <F label="State" value="MI" /><F label="ZIP" value="48201" /><F label="Country" value="United States" />
                  </div>
                </div>
              )}

              {activeId === 'services' && (() => {
                const services = claim.policyType === 'auto'
                  ? ['Rental', 'Towing', 'Appraisal', 'Auto Body Repair', 'Glass']
                  : ['Water Mitigation', 'Debris Removal', 'Temporary Housing', 'Structural Repair', 'Contents Inventory']
                return (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  {services.map(svc => (
                    <div key={svc} className="flex flex-col items-center gap-2 p-4 rounded-xl border border-gray-200 bg-gradient-to-b from-gray-50 to-white hover:border-htc-primary/30 transition-colors">
                      <div className="w-10 h-10 rounded-full bg-bg-4 flex items-center justify-center text-htc-primary"><Wrench size={18} /></div>
                      <span className="text-htc-caption font-bold text-center">{svc}</span>
                    </div>
                  ))}
                </div>
                )
              })()}

              {activeId === 'exposure' && (() => {
                const coverages = claim.policyType === 'auto' ? autoCoverages : homeCoverages
                return (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {coverages.map((c: { category: string; items: string[] }) => (
                    <div key={c.category} className="border border-gray-100 rounded-xl p-4">
                      <h4 className="text-sm font-bold text-gray-900 mb-3 pb-2 border-b border-gray-100">{c.category}</h4>
                      <div className="space-y-2">{c.items.map((item: string) => <div key={item} className="flex items-center gap-3"><div className="w-2 h-2 rounded-full bg-htc-blue shrink-0" /><span className="text-sm text-gray-700">{item}</span></div>)}</div>
                    </div>
                  ))}
                </div>
                )
              })()}

              {activeId === 'claimant' && (
                <div className="space-y-6">
                  {/* Claimant Type Selection */}
                  <div className="max-w-md">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Claimant Type</label>
                    <select value={selectedClaimantType} onChange={e => setSelectedClaimantType(e.target.value)} className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-htc-primary/20 focus:border-htc-primary transition-all">
                      {claimantTypes.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                    {selectedClaimantType !== '<none>' && (
                      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 p-4 bg-bg-4 border border-[#D6D3F0] rounded-xl">
                        <p className="text-sm text-htc-primary"><span className="font-semibold">Selected:</span> {selectedClaimantType}</p>
                      </motion.div>
                    )}
                  </div>

                  {/* Involved Vehicle(s) — Auto only */}
                  {claim.policyType === 'auto' && (
                  <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Involved Vehicle(s)</h4>
                    <div className="overflow-x-auto rounded-xl border border-gray-100">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="bg-[#EFF0FC]">
                            <th className="text-left px-5 py-3 font-semibold text-[#2F2960] uppercase tracking-wider text-xs">Vehicle</th>
                            <th className="text-left px-5 py-3 font-semibold text-[#2F2960] uppercase tracking-wider text-xs">VIN</th>
                            <th className="text-left px-5 py-3 font-semibold text-[#2F2960] uppercase tracking-wider text-xs">Year</th>
                            <th className="text-left px-5 py-3 font-semibold text-[#2F2960] uppercase tracking-wider text-xs">Make</th>
                            <th className="text-left px-5 py-3 font-semibold text-[#2F2960] uppercase tracking-wider text-xs">Model</th>
                            <th className="text-left px-5 py-3 font-semibold text-[#2F2960] uppercase tracking-wider text-xs">License Plate</th>
                            <th className="text-left px-5 py-3 font-semibold text-[#2F2960] uppercase tracking-wider text-xs">Damage Type</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-t border-gray-50 hover:bg-gray-50/50 transition-colors">
                            <td className="px-5 py-4 font-medium text-gray-900">2023 Honda Accord</td>
                            <td className="px-5 py-4 text-gray-700">1HGBH41JXMN109186</td>
                            <td className="px-5 py-4 text-gray-700">2023</td>
                            <td className="px-5 py-4 text-gray-700">Honda</td>
                            <td className="px-5 py-4 text-gray-700">Accord</td>
                            <td className="px-5 py-4 text-gray-700">MI ABC-1234</td>
                            <td className="px-5 py-4"><span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-600">Rear Impact</span></td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                  )}

                  {/* Involved Property — Home only */}
                  {claim.policyType === 'home' && (
                  <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Involved Property</h4>
                    <div className="overflow-x-auto rounded-xl border border-gray-100">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="bg-[#EFF0FC]">
                            <th className="text-left px-5 py-3 font-semibold text-[#2F2960] uppercase tracking-wider text-xs">Property Address</th>
                            <th className="text-left px-5 py-3 font-semibold text-[#2F2960] uppercase tracking-wider text-xs">Type</th>
                            <th className="text-left px-5 py-3 font-semibold text-[#2F2960] uppercase tracking-wider text-xs">Year Built</th>
                            <th className="text-left px-5 py-3 font-semibold text-[#2F2960] uppercase tracking-wider text-xs">Construction</th>
                            <th className="text-left px-5 py-3 font-semibold text-[#2F2960] uppercase tracking-wider text-xs">Damage Area</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-t border-gray-50 hover:bg-gray-50/50 transition-colors">
                            <td className="px-5 py-4 font-medium text-gray-900">456 Maple Drive, Detroit, MI 48201</td>
                            <td className="px-5 py-4 text-gray-700">Single Family</td>
                            <td className="px-5 py-4 text-gray-700">2005</td>
                            <td className="px-5 py-4 text-gray-700">Frame</td>
                            <td className="px-5 py-4"><span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-600">Roof & Gutters</span></td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                  )}
                </div>
              )}

              {activeId === 'injury' && (
                <div className="max-w-2xl space-y-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Injury Description</label>
                  <textarea value={injuryDescription} onChange={e => setInjuryDescription(e.target.value)} placeholder="Describe the injury..." rows={4}
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-htc-primary/20 focus:border-htc-primary transition-all placeholder:text-gray-400 resize-none" />
                  {claim.incidentDate && <div className="grid grid-cols-1 md:grid-cols-2 gap-4"><F label="Incident Date" value={formatDate(claim.incidentDate)} />{claim.incidentLocation && <F label="Location" value={claim.incidentLocation} />}</div>}
                </div>
              )}

              {activeId === 'timeline' && claim.steps && claim.steps.length > 0 && (
                <div className="flex items-center justify-between overflow-x-auto pb-2">
                  {claim.steps.map((step, i) => (
                    <div key={step.id || i} className="flex items-center">
                      <div className="flex flex-col items-center min-w-[80px]">
                        <div className={cn('w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold',
                          step.status === 'completed' && 'bg-green-500 text-white',
                          step.status === 'active' && 'bg-htc-primary text-white shadow-lg shadow-htc-primary/30',
                          step.status === 'pending' && 'bg-gray-100 text-text-light'
                        )}>
                          {step.status === 'completed' ? <Check size={16} strokeWidth={3} /> : i + 1}
                        </div>
                        <span className={cn('text-xs font-medium mt-2', step.status === 'pending' ? 'text-text-light' : 'text-text-main')}>{step.label}</span>
                        {step.completedAt && <span className="text-[10px] text-text-muted">{formatDate(step.completedAt)}</span>}
                      </div>
                      {i < claim.steps.length - 1 && <div className={cn('flex-1 h-0.5 mx-2 min-w-[30px]', step.status === 'completed' ? 'bg-green-500' : 'bg-gray-200')} />}
                    </div>
                  ))}
                </div>
              )}
              {activeId === 'timeline' && (!claim.steps || claim.steps.length === 0) && <p className="text-htc-body2 text-text-muted py-12 text-center">No timeline steps available.</p>}

              {activeId === 'docs' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-display font-bold mb-4">Documents</h3>
                    {(!claim.documents || claim.documents.length === 0) ? <p className="text-sm text-text-muted">No documents.</p> : (
                      <div className="space-y-3">{claim.documents.map(doc => (
                        <div key={doc.id} className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-htc-primary/20 hover:bg-bg-4/30 transition-all">
                          <div className="w-9 h-9 rounded-lg bg-bg-4 flex items-center justify-center text-htc-primary"><FileText size={16} /></div>
                          <div className="flex-1"><p className="text-sm font-medium">{doc.filename}</p><p className="text-xs text-text-muted capitalize">{doc.type.replace('_', ' ')} &bull; {formatDate(doc.uploadedAt)}</p></div>
                          <span className="text-xs text-text-muted">{(doc.fileSize / 1024).toFixed(0)} KB</span>
                        </div>
                      ))}</div>
                    )}
                  </div>
                  <div>
                    <h3 className="font-display font-bold mb-4">Notes</h3>
                    {(!claim.notes || claim.notes.length === 0) ? <p className="text-sm text-text-muted mb-4">No notes yet.</p> : (
                      <div className="space-y-3 mb-4 max-h-48 overflow-y-auto">{claim.notes.map(n => (
                        <div key={n.id} className="p-3 rounded-lg bg-gray-50">
                          <div className="flex items-center gap-2 mb-1"><span className="text-xs font-semibold capitalize">{n.authorType}</span><span className="text-xs text-text-muted">{formatDate(n.createdAt)}</span></div>
                          <p className="text-sm">{n.content}</p>
                        </div>
                      ))}</div>
                    )}
                    <form onSubmit={handleAddNote} className="flex gap-2">
                      <input type="text" value={noteText} onChange={e => setNoteText(e.target.value)} placeholder="Add a note..." className="flex-1 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-htc-primary/20 focus:border-htc-primary transition-all placeholder:text-text-light" />
                      <Button type="submit" size="sm" loading={addingNote} disabled={!noteText.trim()}>Add</Button>
                    </form>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation Footer */}
        <div className="px-8 py-4 border-t border-gray-100 bg-gray-50/30 flex items-center justify-between">
          <button onClick={() => setCurrentStep(Math.max(0, currentStep - 1))} disabled={currentStep === 0}
            className={cn('inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all', currentStep === 0 ? 'text-gray-300 cursor-not-allowed' : 'text-text-muted hover:text-htc-primary hover:bg-bg-4')}>
            <ChevronLeft size={16} /> Previous
          </button>
          <div className="flex items-center gap-1.5">
            {stepConfig.map((_, i) => <button key={i} onClick={() => setCurrentStep(i)} className={cn('rounded-full transition-all duration-300', i === currentStep ? 'w-6 h-2 bg-htc-primary' : i < currentStep ? 'w-2 h-2 bg-htc-primary/40' : 'w-2 h-2 bg-gray-200')} />)}
          </div>
          <button onClick={() => setCurrentStep(Math.min(stepConfig.length - 1, currentStep + 1))} disabled={currentStep === stepConfig.length - 1}
            className={cn('inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all', currentStep === stepConfig.length - 1 ? 'text-gray-300 cursor-not-allowed' : 'text-white bg-htc-primary hover:bg-htc-primary-dark shadow-sm hover:shadow-md')}>
            Next <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </motion.div>
  )
}
