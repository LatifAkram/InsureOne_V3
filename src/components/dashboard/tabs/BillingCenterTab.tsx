import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Badge from '@/components/ui/Badge.tsx'
import Button from '@/components/ui/Button.tsx'
import Modal from '@/components/ui/Modal.tsx'
import Input from '@/components/ui/Input.tsx'
import Select from '@/components/ui/Select.tsx'
import Spinner from '@/components/ui/Spinner.tsx'
import { billingApi } from '@/lib/api/billing.api.ts'
import { formatCurrency, formatDate } from '@/lib/format.ts'
import { useNotificationStore } from '@/stores/notification.store.ts'
import { cn } from '@/lib/cn.ts'
import { ChevronLeft, ChevronRight, Check, ClipboardList, FileText, Calendar, CreditCard, DollarSign, Receipt, Download, Printer, X } from 'lucide-react'
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts'
import type { Payment, PaymentMethod, Invoice } from '@/types/index.ts'

/* ── Mock data for both policies ── */
const billingData = {
  auto: {
    policySummary: { insured: 'John Michael Smith', policyLifetime: '01/15/2025 – 01/15/2026', effectiveDate: '01/15/2025', expirationDate: '01/15/2026', cancellationStatus: 'None', delinquencies: '0', uwCompany: 'InsureOne Underwriting Co.', currency: 'USD', billingMethod: 'Direct Bill', paymentPlan: '10-Pay Monthly' },
    policyDetails: {
      basics: { policyNumber: 'PA-2025-001847', product: 'Personal Auto', jurisdiction: 'MI', effectiveDate: '01/15/2025', expirationDate: '01/15/2026', closureStatus: 'Open', cancellationStatus: 'None', delinquencyStatus: 'None' },
      charges: { premium: '$2,450.00', otherCharges: '$55.00', total: '$2,505.00', earnedBalance: '$1,252.50' },
      payments: { paymentPlan: '10-Pay Monthly', totalPaid: '$1,252.50', paidBilledRatio: '100%', paidValueRatio: '50%' },
      amountsOutstanding: { pastDue: '$0.00', totalAdjOutstanding: '$1,252.50' },
      writeOffs: '$0.00',
      policyEquity: { equity: '$0.00', paidThrough: '07/15/2025', daysTillPTD: '120', enableEquityWarnings: 'Yes', cancellationPending: 'No', delinquencyReason: 'N/A' },
      history: { inceptionDate: '01/15/2023', termNumber: '3', nextDueDate: '08/15/2025', dueAmount: '$225.45' },
      delinquencyPlan: 'Standard',
    },
    paymentSchedule: {
      accountInfo: { accountNumber: 'ACCT-2025-98712', accountName: 'John Michael Smith' },
      paymentSettings: { plan: '10-Pay Monthly', downPayment: '$250.50', numberOfPayments: '10', lastInvoiceMinDays: '15' },
      amounts: { totalScheduled: '$2,505.00', amountReceived: '$1,252.50', balance: '$1,252.50', unbilled: '$752.50', downPayment: '$250.50', avgInstallment: '$225.45' },
      paymentHistory: [
        { date: '01/15/2025', invoiceItem: 'Down Payment', charge: '$250.50', payer: 'John M. Smith', grossAmountPaid: '$250.50' },
        { date: '02/15/2025', invoiceItem: 'Installment 1', charge: '$225.45', payer: 'John M. Smith', grossAmountPaid: '$225.45' },
        { date: '03/15/2025', invoiceItem: 'Installment 2', charge: '$225.45', payer: 'John M. Smith', grossAmountPaid: '$225.45' },
        { date: '04/15/2025', invoiceItem: 'Installment 3', charge: '$225.45', payer: 'John M. Smith', grossAmountPaid: '$225.45' },
        { date: '05/15/2025', invoiceItem: 'Installment 4', charge: '$225.45', payer: 'John M. Smith', grossAmountPaid: '$225.45' },
        { date: '06/15/2025', invoiceItem: 'Installment 5', charge: '$100.20', payer: 'John M. Smith', grossAmountPaid: '$100.20' },
      ],
    },
  },
  home: {
    policySummary: { insured: 'John Michael Smith', policyLifetime: '03/01/2025 – 03/01/2026', effectiveDate: '03/01/2025', expirationDate: '03/01/2026', cancellationStatus: 'None', delinquencies: '0', uwCompany: 'InsureOne Underwriting Co.', currency: 'USD', billingMethod: 'Direct Bill', paymentPlan: '12-Pay Monthly' },
    policyDetails: {
      basics: { policyNumber: 'HO-2025-003291', product: 'Homeowners', jurisdiction: 'MI', effectiveDate: '03/01/2025', expirationDate: '03/01/2026', closureStatus: 'Open', cancellationStatus: 'None', delinquencyStatus: 'None' },
      charges: { premium: '$1,850.00', otherCharges: '$45.00', total: '$1,895.00', earnedBalance: '$474.00' },
      payments: { paymentPlan: '12-Pay Monthly', totalPaid: '$474.00', paidBilledRatio: '100%', paidValueRatio: '25%' },
      amountsOutstanding: { pastDue: '$0.00', totalAdjOutstanding: '$1,421.00' },
      writeOffs: '$0.00',
      policyEquity: { equity: '$0.00', paidThrough: '06/01/2025', daysTillPTD: '75', enableEquityWarnings: 'Yes', cancellationPending: 'No', delinquencyReason: 'N/A' },
      history: { inceptionDate: '03/01/2024', termNumber: '2', nextDueDate: '07/01/2025', dueAmount: '$157.92' },
      delinquencyPlan: 'Standard',
    },
    paymentSchedule: {
      accountInfo: { accountNumber: 'ACCT-2025-98712', accountName: 'John Michael Smith' },
      paymentSettings: { plan: '12-Pay Monthly', downPayment: '$158.00', numberOfPayments: '12', lastInvoiceMinDays: '15' },
      amounts: { totalScheduled: '$1,895.00', amountReceived: '$474.00', balance: '$1,421.00', unbilled: '$947.00', downPayment: '$158.00', avgInstallment: '$157.92' },
      paymentHistory: [
        { date: '03/01/2025', invoiceItem: 'Down Payment', charge: '$158.00', payer: 'John M. Smith', grossAmountPaid: '$158.00' },
        { date: '04/01/2025', invoiceItem: 'Installment 1', charge: '$157.92', payer: 'John M. Smith', grossAmountPaid: '$157.92' },
        { date: '05/01/2025', invoiceItem: 'Installment 2', charge: '$157.92', payer: 'John M. Smith', grossAmountPaid: '$157.92' },
      ],
    },
  },
}

type PolicyType = 'auto' | 'home'

function F({ label, value }: { label: string; value: string }) {
  return (<div className="grid grid-cols-2 gap-4 py-2 border-b border-gray-50 last:border-0"><span className="text-sm text-gray-500 font-medium">{label}</span><span className="text-sm text-gray-900 font-semibold">{value}</span></div>)
}

const stepConfig = [
  { id: 'summary', label: 'Policy Summary', icon: ClipboardList },
  { id: 'details', label: 'Policy Details', icon: FileText },
  { id: 'schedule', label: 'Pay Schedule', icon: Calendar },
  { id: 'upcoming', label: 'Payments', icon: DollarSign },
  { id: 'methods', label: 'Methods', icon: CreditCard },
  { id: 'invoices', label: 'Invoices', icon: Receipt },
]

const invoiceStatusBadge: Record<string, 'success' | 'warning' | 'error' | 'neutral' | 'info'> = { paid: 'success', sent: 'info', overdue: 'error', draft: 'neutral', cancelled: 'neutral' }

export default function BillingCenterTab() {
  const addNotification = useNotificationStore((s) => s.addNotification)
  const [upcomingPayments, setUpcomingPayments] = useState<Payment[]>([])
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([])
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentStep, setCurrentStep] = useState(0)
  const [payingId, setPayingId] = useState<string | null>(null)
  const [addMethodOpen, setAddMethodOpen] = useState(false)
  const [addingMethod, setAddingMethod] = useState(false)
  const [paperlessEnabled, setPaperlessEnabled] = useState(false)
  const [togglingPaperless, setTogglingPaperless] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)
  const [newMethod, setNewMethod] = useState({ type: 'credit', bankName: '', lastFourDigits: '', expiryMonth: '', expiryYear: '', nickname: '' })
  const [selectedPolicy, setSelectedPolicy] = useState<PolicyType>('auto')

  const policySummary = billingData[selectedPolicy].policySummary
  const policyDetails = billingData[selectedPolicy].policyDetails
  const paymentSchedule = billingData[selectedPolicy].paymentSchedule

  const fetchAll = async () => {
    try { setLoading(true); setError(null)
      const [p, m, i] = await Promise.all([billingApi.getUpcomingPayments(), billingApi.getPaymentMethods(), billingApi.getInvoices()])
      setUpcomingPayments(p.payments); setPaymentMethods(m.paymentMethods); setInvoices(i.invoices)
    } catch (err) { setError((err as Error).message) } finally { setLoading(false) }
  }
  useEffect(() => { fetchAll() }, [])

  const handlePayNow = async (payment: Payment) => {
    const dm = paymentMethods.find(m => m.isDefault)
    if (!dm) { addNotification('Please add a payment method first.', 'warning'); return }
    try { setPayingId(payment.id); await billingApi.makePayment(payment.id, dm.id); addNotification(`Payment of ${formatCurrency(payment.amount / 100)} completed!`); await fetchAll() }
    catch (err) { addNotification(`Failed: ${(err as Error).message}`, 'error') } finally { setPayingId(null) }
  }
  const handleAddMethod = async (e: React.FormEvent) => {
    e.preventDefault()
    try { setAddingMethod(true); await billingApi.addPaymentMethod({ type: newMethod.type, bankName: newMethod.bankName, lastFourDigits: newMethod.lastFourDigits, expiryMonth: newMethod.expiryMonth ? Number(newMethod.expiryMonth) : undefined, expiryYear: newMethod.expiryYear ? Number(newMethod.expiryYear) : undefined, nickname: newMethod.nickname || undefined, isDefault: paymentMethods.length === 0 })
      addNotification('Payment method added!'); setAddMethodOpen(false); setNewMethod({ type: 'credit', bankName: '', lastFourDigits: '', expiryMonth: '', expiryYear: '', nickname: '' }); await fetchAll()
    } catch (err) { addNotification(`Failed: ${(err as Error).message}`, 'error') } finally { setAddingMethod(false) }
  }

  if (loading) return <div className="flex items-center justify-center py-20"><Spinner size="md" className="text-htc-primary" /></div>
  if (error) return <div className="text-center py-20"><p className="text-red-500 font-medium">{error}</p><button onClick={fetchAll} className="mt-4 text-sm font-semibold text-htc-primary">Retry</button></div>

  const progress = (currentStep / (stepConfig.length - 1)) * 100
  const activeId = stepConfig[currentStep].id

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-[1100px] mx-auto pb-8">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="font-display text-htc-h4 text-gray-900">Billing Center</h1>
          <p className="text-htc-body2 text-text-muted mt-0.5">Policy billing, payment schedules, and history.</p>
        </div>
        <label className="inline-flex items-center gap-3 cursor-pointer">
          <span className="text-htc-caption font-semibold text-text-muted">Paperless</span>
          <button onClick={async () => { setTogglingPaperless(true); try { const n = !paperlessEnabled; await billingApi.togglePaperless(n); setPaperlessEnabled(n); addNotification(n ? 'Paperless enabled.' : 'Paperless disabled.') } catch {} finally { setTogglingPaperless(false) } }}
            disabled={togglingPaperless} className={cn('relative inline-flex h-6 w-11 items-center rounded-full transition-colors', paperlessEnabled ? 'bg-htc-primary' : 'bg-gray-200')}>
            <span className={cn('inline-block h-4 w-4 transform rounded-full bg-white transition-transform', paperlessEnabled ? 'translate-x-6' : 'translate-x-1')} />
          </button>
        </label>
      </div>

      {/* Policy Selector */}
      <div className="relative mb-5 max-w-xs">
        <select value={selectedPolicy} onChange={e => { setSelectedPolicy(e.target.value as PolicyType); setCurrentStep(0) }}
          className="w-full appearance-none pl-4 pr-10 py-2.5 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-800 focus:outline-none focus:border-htc-primary focus:ring-1 focus:ring-htc-primary/20 transition-all cursor-pointer">
          <option value="auto">Personal Auto — PA-2025-001847</option>
          <option value="home">Homeowners — HO-2025-003291</option>
        </select>
        <ChevronRight size={14} className="absolute right-3 top-1/2 -translate-y-1/2 rotate-90 text-gray-400 pointer-events-none" />
      </div>

      <div className="bg-white rounded-2xl shadow-[0_20px_60px_rgba(47,41,96,0.08)] border border-white/60 overflow-hidden">
        {/* Header */}
        <div className="relative px-8 pt-7 pb-5 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-htc-orange via-htc-orange-dark to-htc-primary-dark" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(244,210,59,0.15),transparent_60%)]" />
          <div className="relative flex items-center justify-between gap-4">
            <div>
              <h2 className="text-white font-display text-lg font-bold">Billing Overview</h2>
              <p className="text-white/50 text-xs mt-1">{policySummary.insured} &bull; {policySummary.policyLifetime}</p>
            </div>
            <div className="text-right">
              <p className="text-white/40 text-[10px] uppercase tracking-wider font-bold">Balance</p>
              <p className="text-white text-xl font-display font-bold font-mono tracking-tight">{policyDetails.amountsOutstanding.totalAdjOutstanding}</p>
            </div>
          </div>
        </div>

        {/* Step Indicator */}
        <div className="px-8 py-6 bg-gradient-to-b from-gray-50 to-white border-b border-gray-100">
          <div className="relative mb-2">
            <div className="absolute top-4 left-0 right-0 h-[3px] bg-gray-200 rounded-full" />
            <motion.div className="absolute top-4 left-0 h-[3px] rounded-full" style={{ background: 'linear-gradient(90deg, #EF7C31, #2F2960, #388FCD)' }} animate={{ width: `${progress}%` }} transition={{ duration: 0.5, ease: [0.25, 1, 0.5, 1] }} />
            <div className="relative flex justify-between">
              {stepConfig.map((step, i) => {
                const Icon = step.icon; const done = i < currentStep, active = i === currentStep, future = i > currentStep
                return (
                  <button key={step.id} onClick={() => setCurrentStep(i)} className="flex flex-col items-center group" style={{ width: `${100 / stepConfig.length}%` }}>
                    <motion.div className={cn('relative w-8 h-8 rounded-full flex items-center justify-center z-10 transition-all duration-300',
                      done && 'bg-htc-primary shadow-[0_0_0_3px_rgba(47,41,96,0.15)]', active && 'bg-white border-[3px] border-htc-primary shadow-[0_0_0_4px_rgba(47,41,96,0.1),0_4px_12px_rgba(47,41,96,0.2)]', future && 'bg-white border-2 border-gray-200'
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

              {activeId === 'summary' && (() => {
                const paymentFlow = [{ m: 'Jan', paid: 250, due: 250 }, { m: 'Feb', paid: 225, due: 225 }, { m: 'Mar', paid: 225, due: 225 }, { m: 'Apr', paid: 225, due: 225 }, { m: 'May', paid: 225, due: 225 }, { m: 'Jun', paid: 100, due: 225 }, { m: 'Jul', paid: 0, due: 225 }]
                const billingBreakdown = [
                  { name: 'Paid', value: 50, fill: '#2F2960' },
                  { name: 'Unbilled', value: 30, fill: '#50A9D3' },
                  { name: 'Outstanding', value: 20, fill: '#EF7C31' },
                ]
                return (
                <div className="space-y-6">
                  {/* Charts */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Payment Flow */}
                    <div className="bg-white rounded-xl border border-gray-100 p-4">
                      <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-3">Payment Flow (Paid vs Due)</p>
                      <div className="h-[160px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={paymentFlow} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                            <XAxis dataKey="m" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#777' }} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#777' }} tickFormatter={v => `$${v}`} />
                            <RechartsTooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: 12 }} />
                            <Bar dataKey="due" fill="#e5e7eb" radius={[4, 4, 0, 0]} name="Due" />
                            <Bar dataKey="paid" fill="#2F2960" radius={[4, 4, 0, 0]} name="Paid" />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Billing Breakdown Donut */}
                    <div className="bg-white rounded-xl border border-gray-100 p-4">
                      <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-3">Billing Breakdown</p>
                      <div className="h-[160px] flex items-center">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie data={billingBreakdown} cx="50%" cy="50%" innerRadius={38} outerRadius={60} paddingAngle={4} dataKey="value" strokeWidth={0}>
                              {billingBreakdown.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                            </Pie>
                            <RechartsTooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: 12 }} formatter={(v: number) => [`${v}%`, 'Share']} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 justify-center">
                        {billingBreakdown.map(c => <span key={c.name} className="flex items-center gap-1.5 text-[10px] font-semibold text-text-muted"><span className="w-2.5 h-2.5 rounded-full" style={{ background: c.fill }} />{c.name}</span>)}
                      </div>
                    </div>
                  </div>

                  {/* Next Due Highlight */}
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="p-4 rounded-xl bg-gradient-to-r from-[#EFF0FC] to-white border border-[#D6D3F0]">
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Next Due Date</span>
                      <p className="text-lg font-bold text-[#2F2960] mt-1">{policyDetails.history.nextDueDate}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-gradient-to-r from-[#FFF3E8] to-white border border-[#F5D5B5]">
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Due Amount</span>
                      <p className="text-lg font-bold text-[#EF7C31] mt-1">{policyDetails.history.dueAmount}</p>
                    </div>
                  </div>

                  {/* Summary Fields */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-1">
                    {Object.entries(policySummary).map(([k, v]) => <F key={k} label={k.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())} value={v} />)}
                  </div>
                </div>
                )
              })()}

              {activeId === 'details' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div><h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Policy Basics</h4>{Object.entries(policyDetails.basics).map(([k, v]) => <F key={k} label={k.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())} value={v} />)}</div>
                  <div><h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Charges</h4>{Object.entries(policyDetails.charges).map(([k, v]) => <F key={k} label={k.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())} value={v} />)}</div>
                  <div><h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Payments</h4>{Object.entries(policyDetails.payments).map(([k, v]) => <F key={k} label={k.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())} value={v} />)}</div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Outstanding & Equity</h4>
                    {Object.entries(policyDetails.amountsOutstanding).map(([k, v]) => <F key={k} label={k.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())} value={v} />)}
                    <F label="Write-Offs" value={policyDetails.writeOffs} />
                    {Object.entries(policyDetails.policyEquity).map(([k, v]) => <F key={k} label={k.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())} value={v} />)}
                  </div>
                  <div><h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">History</h4>{Object.entries(policyDetails.history).map(([k, v]) => <F key={k} label={k.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())} value={v} />)}<F label="Delinquency Plan" value={policyDetails.delinquencyPlan} /></div>
                </div>
              )}

              {activeId === 'schedule' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div><h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Account Information</h4>{Object.entries(paymentSchedule.accountInfo).map(([k, v]) => <F key={k} label={k.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())} value={v} />)}</div>
                    <div><h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Settings</h4>{Object.entries(paymentSchedule.paymentSettings).map(([k, v]) => <F key={k} label={k.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())} value={v} />)}</div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                    {Object.entries(paymentSchedule.amounts).map(([k, v]) => (
                      <div key={k} className="bg-gradient-to-br from-htc-primary/5 to-transparent rounded-xl p-3 text-center border border-gray-100/50">
                        <p className="text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1">{k.replace(/([A-Z])/g, ' $1').trim()}</p>
                        <p className="text-sm font-mono font-bold">{v}</p>
                      </div>
                    ))}
                  </div>
                  <div className="overflow-x-auto border border-gray-100 rounded-xl">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 border-b border-gray-100"><tr>
                        {['Date', 'Invoice Item', 'Charge', 'Payer', 'Gross Paid'].map(h => <th key={h} className={cn('py-3 px-4 font-semibold text-gray-500 uppercase text-xs', h === 'Charge' || h === 'Gross Paid' ? 'text-right' : 'text-left')}>{h}</th>)}
                      </tr></thead>
                      <tbody className="divide-y divide-gray-50">
                        {paymentSchedule.paymentHistory.map((r, i) => (
                          <tr key={i} className="hover:bg-gray-50/50"><td className="py-3 px-4 text-gray-700">{r.date}</td><td className="py-3 px-4 font-medium">{r.invoiceItem}</td><td className="py-3 px-4 text-right font-mono">{r.charge}</td><td className="py-3 px-4 text-gray-700">{r.payer}</td><td className="py-3 px-4 text-right font-mono font-semibold">{r.grossAmountPaid}</td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeId === 'upcoming' && (
                upcomingPayments.length === 0 ? <p className="text-htc-body2 text-text-muted py-12 text-center">No upcoming payments.</p> : (
                  <div className="space-y-4">
                    {upcomingPayments.map(p => (
                      <div key={p.id} className="border border-gray-100 hover:border-htc-primary/20 rounded-xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all">
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Amount Due</p>
                          <p className="text-2xl font-mono font-bold">{formatCurrency(p.amount / 100)}</p>
                        </div>
                        <div className="flex flex-col items-start md:items-end gap-1">
                          <Badge variant={p.status === 'overdue' ? 'error' : 'warning'}>{p.status === 'overdue' ? 'Overdue' : `Due ${formatDate(p.dueDate)}`}</Badge>
                          <p className="text-sm font-semibold">{p.policyName}</p>
                          <p className="text-xs text-text-muted capitalize">{p.type} Installment</p>
                        </div>
                        <Button onClick={() => handlePayNow(p)} loading={payingId === p.id} size="sm">Pay Now</Button>
                      </div>
                    ))}
                  </div>
                )
              )}

              {activeId === 'methods' && (
                <div className="space-y-4">
                  {paymentMethods.length === 0 ? <p className="text-htc-body2 text-text-muted py-4">No payment methods on file.</p> : (
                    paymentMethods.map(m => (
                      <div key={m.id} className="border border-gray-100 rounded-xl p-4 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-bg-4 flex items-center justify-center text-htc-primary"><CreditCard size={20} /></div>
                          <div>
                            <p className="text-sm font-semibold">{m.bankName} {m.type === 'credit' ? 'Credit' : m.type === 'debit' ? 'Debit' : m.type.toUpperCase()}</p>
                            <p className="text-xs text-text-muted">Ends in ···· {m.lastFourDigits}{m.expiryMonth && m.expiryYear && <span className="ml-2">Exp {String(m.expiryMonth).padStart(2, '0')}/{m.expiryYear}</span>}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {m.isDefault ? <Badge variant="neutral">Default</Badge> : <>
                            <button onClick={async () => { await billingApi.updatePaymentMethod(m.id, { isDefault: true }); await fetchAll() }} className="text-xs font-semibold text-htc-primary hover:text-htc-btn-hover">Set Default</button>
                            <button onClick={async () => { await billingApi.deletePaymentMethod(m.id); addNotification('Removed.'); await fetchAll() }} className="text-xs font-semibold text-red-500">Remove</button>
                          </>}
                        </div>
                      </div>
                    ))
                  )}
                  <button onClick={() => setAddMethodOpen(true)} className="w-full text-center text-sm font-semibold text-htc-primary py-3 border-2 border-dashed border-htc-primary/30 rounded-xl hover:bg-bg-4 transition-colors">+ Add Payment Method</button>
                </div>
              )}

              {activeId === 'invoices' && (
                invoices.length === 0 ? <p className="text-htc-body2 text-text-muted py-12 text-center">No invoices yet.</p> : (
                  <div className="space-y-3">
                    {invoices.map(inv => (
                      <div key={inv.id} onClick={() => setSelectedInvoice(inv)} className="group border border-gray-100 hover:border-htc-primary/20 rounded-xl p-4 flex items-center justify-between gap-4 cursor-pointer transition-all hover:bg-bg-4/20">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-gray-50 flex items-center justify-center text-gray-500 group-hover:bg-bg-4 group-hover:text-htc-primary transition-colors"><FileText size={18} /></div>
                          <div><p className="text-sm font-semibold">Invoice {inv.invoiceNumber}</p><p className="text-xs text-text-muted">Amount: <span className="font-mono font-medium text-text-main">{formatCurrency(inv.total / 100)}</span> &bull; Paid: {inv.paidDate ? formatDate(inv.paidDate) : '—'}</p></div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right"><p className="text-[10px] font-bold text-gray-400 uppercase">Due</p><p className="text-xs font-semibold">{formatDate(inv.dueDate)}</p></div>
                          <Badge variant={invoiceStatusBadge[inv.status] || 'neutral'}>{inv.status}</Badge>
                          <ChevronRight size={16} className="text-gray-300 group-hover:text-htc-primary transition-colors" />
                        </div>
                      </div>
                    ))}
                  </div>
                )
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <div className="px-8 py-4 border-t border-gray-100 bg-gray-50/30 flex items-center justify-between">
          <button onClick={() => setCurrentStep(Math.max(0, currentStep - 1))} disabled={currentStep === 0} className={cn('inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all', currentStep === 0 ? 'text-gray-300 cursor-not-allowed' : 'text-text-muted hover:text-htc-primary hover:bg-bg-4')}>
            <ChevronLeft size={16} /> Previous
          </button>
          <div className="flex items-center gap-1.5">
            {stepConfig.map((_, i) => <button key={i} onClick={() => setCurrentStep(i)} className={cn('rounded-full transition-all duration-300', i === currentStep ? 'w-6 h-2 bg-htc-primary' : i < currentStep ? 'w-2 h-2 bg-htc-primary/40' : 'w-2 h-2 bg-gray-200')} />)}
          </div>
          <button onClick={() => setCurrentStep(Math.min(stepConfig.length - 1, currentStep + 1))} disabled={currentStep === stepConfig.length - 1} className={cn('inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all', currentStep === stepConfig.length - 1 ? 'text-gray-300 cursor-not-allowed' : 'text-white bg-htc-primary hover:bg-htc-primary-dark shadow-sm hover:shadow-md')}>
            Next <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Add Method Modal */}
      <Modal isOpen={addMethodOpen} onClose={() => setAddMethodOpen(false)} title="Add Payment Method">
        <form onSubmit={handleAddMethod} className="space-y-4">
          <Select label="Card Type" id="pm-type" value={newMethod.type} onChange={e => setNewMethod(p => ({ ...p, type: e.target.value }))} options={[{ value: 'credit', label: 'Credit Card' }, { value: 'debit', label: 'Debit Card' }, { value: 'ach', label: 'ACH / Bank' }]} required />
          <Input label="Bank / Issuer" id="pm-bank" value={newMethod.bankName} onChange={e => setNewMethod(p => ({ ...p, bankName: e.target.value }))} placeholder="e.g. Chase" required />
          <Input label="Last 4 Digits" id="pm-l4" value={newMethod.lastFourDigits} onChange={e => setNewMethod(p => ({ ...p, lastFourDigits: e.target.value.replace(/\D/g, '').slice(0, 4) }))} placeholder="1234" maxLength={4} required />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Expiry Month" id="pm-em" type="number" min={1} max={12} value={newMethod.expiryMonth} onChange={e => setNewMethod(p => ({ ...p, expiryMonth: e.target.value }))} placeholder="MM" />
            <Input label="Expiry Year" id="pm-ey" type="number" min={2024} max={2040} value={newMethod.expiryYear} onChange={e => setNewMethod(p => ({ ...p, expiryYear: e.target.value }))} placeholder="YYYY" />
          </div>
          <Input label="Nickname" id="pm-nick" value={newMethod.nickname} onChange={e => setNewMethod(p => ({ ...p, nickname: e.target.value }))} placeholder="e.g. Personal Card" />
          <Button type="submit" loading={addingMethod} className="w-full">Add Payment Method</Button>
        </form>
      </Modal>

      {/* Invoice Modal */}
      <AnimatePresence>
        {selectedInvoice && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-[2000] flex items-center justify-center p-4 md:p-8 overflow-y-auto" onClick={() => setSelectedInvoice(null)}>
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }} onClick={e => e.stopPropagation()} className="bg-gray-100 rounded-2xl shadow-2xl w-full max-w-4xl max-h-full overflow-hidden flex flex-col">
              <div className="bg-gray-900 px-6 py-4 flex items-center justify-between text-white shrink-0">
                <div className="flex items-center gap-3"><FileText size={20} className="text-gray-400" /><span className="font-medium">Invoice {selectedInvoice.invoiceNumber}</span></div>
                <div className="flex items-center gap-3">
                  <Button variant="secondary" className="!bg-white/10 hover:!bg-white/20 !text-white !border-0 !py-2 !px-4 !text-sm"><Download size={16} /></Button>
                  <Button variant="secondary" className="!bg-white/10 hover:!bg-white/20 !text-white !border-0 !py-2 !px-4 !text-sm"><Printer size={16} /></Button>
                  <button onClick={() => setSelectedInvoice(null)} className="p-2 hover:bg-white/10 rounded-lg"><X size={20} /></button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-8 flex justify-center">
                <div className="bg-white shadow-xl w-full max-w-3xl min-h-[600px] p-10 relative">
                  {selectedInvoice.status === 'paid' && <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-[-30deg] text-[100px] font-black text-green-500/10 pointer-events-none select-none uppercase tracking-widest">PAID</div>}
                  <div className="relative z-10">
                    <div className="flex justify-between items-start border-b-2 border-gray-900 pb-8 mb-8">
                      <div><div className="flex items-center gap-2 mb-4"><img src="/images/htc-logo.png" alt="HTC" className="h-6" /></div><p className="text-sm text-gray-500">123 Insurance Blvd, Suite 400<br/>New York, NY 10001</p></div>
                      <div className="text-right"><h1 className="text-4xl font-light tracking-widest text-gray-300 uppercase mb-4">Invoice</h1>
                        <div className="text-sm space-y-1"><p><span className="text-gray-500">No:</span> <span className="font-semibold">{selectedInvoice.invoiceNumber}</span></p><p><span className="text-gray-500">Due:</span> <span className="font-semibold">{formatDate(selectedInvoice.dueDate)}</span></p></div>
                      </div>
                    </div>
                    <div className="mb-10"><p className="text-xs font-bold text-gray-400 uppercase mb-2">Billed To</p><p className="text-lg font-semibold">John Michael Smith</p><p className="text-sm text-gray-500">456 Maple Drive, Detroit, MI 48201</p></div>
                    <div className="border border-gray-200 rounded-xl overflow-hidden mb-8">
                      <table className="w-full text-sm"><thead className="bg-gray-50 border-b"><tr><th className="py-3 px-6 text-left text-xs font-semibold text-gray-500 uppercase">Description</th><th className="py-3 px-6 text-right text-xs font-semibold text-gray-500 uppercase">Amount</th></tr></thead>
                        <tbody><tr className="border-b border-gray-100"><td className="py-4 px-6 font-semibold">Policy Premium</td><td className="py-4 px-6 text-right font-mono">{formatCurrency(selectedInvoice.amount / 100)}</td></tr>
                        <tr><td className="py-4 px-6 font-semibold">Taxes & Fees</td><td className="py-4 px-6 text-right font-mono">{formatCurrency(selectedInvoice.tax / 100)}</td></tr></tbody>
                      </table>
                    </div>
                    <div className="flex justify-end border-t pt-6"><div className="w-1/2 space-y-2">
                      <div className="flex justify-between text-sm"><span className="text-gray-500">Subtotal</span><span className="font-mono">{formatCurrency(selectedInvoice.amount / 100)}</span></div>
                      <div className="flex justify-between text-sm"><span className="text-gray-500">Tax</span><span className="font-mono">{formatCurrency(selectedInvoice.tax / 100)}</span></div>
                      <div className="h-px bg-gray-200 my-3" />
                      <div className="flex justify-between items-center text-lg font-bold"><span className="uppercase tracking-wider text-sm">Total Due</span><span className="font-mono text-htc-primary text-2xl">{formatCurrency(selectedInvoice.total / 100)}</span></div>
                    </div></div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
