import { useState, useEffect } from 'react'
import Modal from '@/components/ui/Modal.tsx'
import Select from '@/components/ui/Select.tsx'
import Input from '@/components/ui/Input.tsx'
import Textarea from '@/components/ui/Textarea.tsx'
import Button from '@/components/ui/Button.tsx'
import { useNotificationStore } from '@/stores/notification.store.ts'
import { policiesApi } from '@/lib/api/policies.api.ts'
import { claimsApi } from '@/lib/api/claims.api.ts'
import { cn } from '@/lib/cn.ts'
import type { Policy } from '@/types/index.ts'

interface FNOLModalProps {
  isOpen: boolean
  onClose: () => void
}

const lossCauses = [
  { value: '', label: 'Select loss cause...' },
  { value: 'collision_motor_vehicle', label: 'Collision with motor vehicle' },
  { value: 'collision_fixed_object', label: 'Collision with fixed object' },
  { value: 'collision_animal', label: 'Collision with animal' },
  { value: 'collision_bicycle', label: 'Collision with bicycle' },
  { value: 'collision_pedestrian', label: 'Collision with pedestrian' },
  { value: 'collision_motorcycle', label: 'Collision with motorcycle' },
  { value: 'collision_other', label: 'Collision with other object' },
  { value: 'collision_snowmobile', label: 'Collision with snowmobile / ATV' },
  { value: 'hit_parked', label: 'Hit while parked - insured' },
  { value: 'rollover', label: 'Rollover' },
  { value: 'theft_vehicle', label: 'Theft of entire vehicle' },
  { value: 'theft_parts', label: 'Theft Audio or other parts' },
  { value: 'fire', label: 'Fire' },
  { value: 'explosion', label: 'Explosion' },
  { value: 'glass_breakage', label: 'Glass breakage' },
  { value: 'hail', label: 'Hail' },
  { value: 'windstorm', label: 'Windstorm' },
  { value: 'water', label: 'Water' },
  { value: 'lightning', label: 'Lightning' },
  { value: 'falling_object', label: 'Falling or moving object' },
  { value: 'vandalism', label: 'Malicious mischief and vandalism' },
  { value: 'battery_jump', label: 'Battery jump' },
  { value: 'towing', label: 'Towing' },
  { value: 'towing_cancel_after', label: 'Towing - Cancel After Dispatch' },
  { value: 'towing_cancel_before', label: 'Towing - Cancel Before Dispatch' },
  { value: 'maintenance', label: 'Maintenance of the vehicle' },
  { value: 'entering_exiting', label: 'Entering or getting out of a vehicle' },
  { value: 'loading_unloading', label: 'Damage in loading or unloading' },
  { value: 'repairs_disablement', label: 'Repairs at site of disablement' },
  { value: 'riot', label: 'Riot and civil commotion' },
  { value: 'all_other', label: 'All other' },
]

const howReportedOptions = [
  { value: '', label: 'Select...' },
  { value: 'phone', label: 'Phone' },
  { value: 'internet', label: 'Internet' },
  { value: 'walkin', label: 'Walk-in' },
  { value: 'mail', label: 'Mail' },
  { value: 'fax', label: 'Fax' },
]

const relationOptions = [
  { value: '', label: 'Select relation...' },
  { value: 'self', label: 'Self/Insured' },
  { value: 'relative', label: 'Relative' },
  { value: 'friend', label: 'Friend' },
  { value: 'producer', label: 'Producer' },
  { value: 'attorney', label: 'Attorney' },
  { value: 'employee', label: 'Employee' },
  { value: 'spouse', label: 'Spouse' },
  { value: 'child', label: 'Child' },
  { value: 'parent', label: 'Parent' },
  { value: 'grandparent', label: 'Grandparent' },
  { value: 'domestic_partner', label: 'Domestic partner' },
  { value: 'claimants_attorney', label: "Claimant's attorney" },
  { value: 'claimants_insurance', label: "Claimant's insurance co." },
  { value: 'rental_rep', label: 'Rental representative' },
  { value: 'insurance_company', label: 'Insurance company' },
  { value: 'other', label: 'Other' },
  { value: 'mortgagee', label: 'Mortgagee' },
]

const policyTypeOptions = [
  { value: '', label: '<none>' },
  { value: 'auto', label: 'Personal Auto' },
  { value: 'home', label: 'Homeowners' },
  { value: 'workers_comp', label: 'Workers Compensation' },
]

const stepLabels = ['Find Policy', 'Basic Info', 'Loss Details', 'Services', 'Review']

export default function FNOLModal({ isOpen, onClose }: FNOLModalProps) {
  const addNotification = useNotificationStore((s) => s.addNotification)

  const [step, setStep] = useState(1)
  const [policies, setPolicies] = useState<Policy[]>([])
  const [loadingPolicies, setLoadingPolicies] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState<string | null>(null)

  // Step 1: Find Policy
  const [policyId, setPolicyId] = useState('')
  const [searchPolicyNumber, setSearchPolicyNumber] = useState('')
  const [searchFirstName, setSearchFirstName] = useState('')
  const [searchLastName, setSearchLastName] = useState('')
  const [searchPolicyType, setSearchPolicyType] = useState('')
  const [lossDate, setLossDate] = useState('')

  // Step 2: Basic Information
  const [howReported, setHowReported] = useState('')
  const [reporterName, setReporterName] = useState('')
  const [reporterRelation, setReporterRelation] = useState('')
  const [dateOfNotice, setDateOfNotice] = useState('')
  const [insuredName, setInsuredName] = useState('')
  const [insuredAddress, setInsuredAddress] = useState('')
  const [insuredPhone, setInsuredPhone] = useState('')
  const [mainContactSamePerson, setMainContactSamePerson] = useState('same')

  // Step 3: Loss Details
  const [lossCause, setLossCause] = useState('')
  const [whatHappened, setWhatHappened] = useState('')
  const [lossAddress, setLossAddress] = useState('')
  const [lossCity, setLossCity] = useState('')
  const [lossCounty, setLossCounty] = useState('')
  const [lossState, setLossState] = useState('')
  const [lossZip, setLossZip] = useState('')
  const [lossCountry, setLossCountry] = useState('United States')
  const [lossDescription, setLossDescription] = useState('')
  const [lossJurisdiction, setLossJurisdiction] = useState('')

  // Step 4: Services
  const [svcRental, setSvcRental] = useState(false)
  const [svcTowing, setSvcTowing] = useState(false)
  const [svcAppraisal, setSvcAppraisal] = useState(false)
  const [svcAutoBody, setSvcAutoBody] = useState(false)
  const [svcGlass, setSvcGlass] = useState(false)

  // Step 5: Assignment
  const [assignAuto, setAssignAuto] = useState(true)

  useEffect(() => {
    if (isOpen) {
      setStep(1)
      setPolicyId(''); setSearchPolicyNumber(''); setSearchFirstName(''); setSearchLastName('')
      setSearchPolicyType(''); setLossDate('')
      setHowReported(''); setReporterName(''); setReporterRelation(''); setDateOfNotice('')
      setInsuredName(''); setInsuredAddress(''); setInsuredPhone(''); setMainContactSamePerson('same')
      setLossCause(''); setWhatHappened(''); setLossAddress(''); setLossCity(''); setLossCounty('')
      setLossState(''); setLossZip(''); setLossCountry('United States'); setLossDescription(''); setLossJurisdiction('')
      setSvcRental(false); setSvcTowing(false); setSvcAppraisal(false); setSvcAutoBody(false); setSvcGlass(false)
      setAssignAuto(true); setSuccess(null)
      fetchPolicies()
    }
  }, [isOpen])

  const fetchPolicies = async () => {
    try {
      setLoadingPolicies(true)
      const res = await policiesApi.list({ status: 'active' })
      setPolicies(res.policies)
    } catch {
      // silently fail
    } finally {
      setLoadingPolicies(false)
    }
  }

  const policyOptions = [
    { value: '', label: loadingPolicies ? 'Loading policies...' : 'Select a policy...' },
    ...policies.map((p) => ({ value: p.id, label: `${p.displayName} (${p.policyNumber})` })),
  ]

  const selectedPolicy = policies.find((p) => p.id === policyId)

  const handleSubmit = async () => {
    try {
      setSubmitting(true)
      const location = [lossAddress, lossCity, lossState, lossZip].filter(Boolean).join(', ')
      const res = await claimsApi.fileClaim({
        policyId,
        type: lossCause || 'other',
        description: `${whatHappened}\n\nLoss Cause: ${lossCauses.find(l => l.value === lossCause)?.label || lossCause}`,
        incidentDate: lossDate,
        incidentLocation: location || undefined,
        amountClaimed: 0,
      })
      setSuccess(res.claim.claimNumber)
      addNotification(`FNOL submitted successfully! Claim ID: ${res.claim.claimNumber}`)
    } catch (err) {
      addNotification(`Failed to file claim: ${(err as Error).message}`, 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="New Claim Wizard" size="lg">
      {success ? (
        <div className="text-center py-6">
          <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-4">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h3 className="font-display text-lg font-bold mb-2">Claim Filed Successfully</h3>
          <p className="text-htc-body2 text-text-muted mb-1">Your claim number is:</p>
          <p className="text-lg font-mono font-bold text-htc-primary">{success}</p>
          <p className="text-htc-body2 text-text-muted mt-3 mb-6">You can track the progress in your ClaimCenter.</p>
          <Button onClick={onClose}>Done</Button>
        </div>
      ) : (
        <>
          {/* Stepper */}
          <div className="flex items-center mb-6 overflow-x-auto pb-2">
            {stepLabels.map((label, i) => {
              const s = i + 1
              return (
                <div key={s} className="flex items-center">
                  <div className="flex flex-col items-center">
                    <div className={cn(
                      'w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold border-2',
                      step > s && 'bg-green-500 border-green-500 text-white',
                      step === s && 'bg-htc-primary border-htc-primary text-white',
                      step < s && 'bg-white border-gray-300 text-text-light'
                    )}>
                      {step > s ? <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12" /></svg> : s}
                    </div>
                    <span className={cn('text-[9px] font-medium mt-0.5 whitespace-nowrap', step >= s ? 'text-text-main' : 'text-text-light')}>{label}</span>
                  </div>
                  {s < stepLabels.length && <div className={cn('w-6 h-0.5 mx-0.5 mb-3', step > s ? 'bg-green-500' : 'bg-gray-200')} />}
                </div>
              )
            })}
          </div>

          {/* Step 1: Find Policy */}
          {step === 1 && (
            <div className="space-y-4">
              <h4 className="text-htc-subtitle2 text-text-main">Search or Create Policy</h4>
              <Select label="Select Existing Policy" id="fnol-policy" value={policyId} onChange={(e) => setPolicyId(e.target.value)} options={policyOptions} />
              <div className="border-t border-gray-100 pt-4">
                <p className="text-htc-caption text-text-muted mb-3">Or search by criteria:</p>
                <div className="grid grid-cols-2 gap-3">
                  <Input label="Policy #" id="fnol-polnum" value={searchPolicyNumber} onChange={(e) => setSearchPolicyNumber(e.target.value)} placeholder="PA-2025-..." />
                  <Input label="First Name" id="fnol-fname" value={searchFirstName} onChange={(e) => setSearchFirstName(e.target.value)} />
                  <Input label="Last Name" id="fnol-lname" value={searchLastName} onChange={(e) => setSearchLastName(e.target.value)} />
                  <Select label="Policy Type" id="fnol-ptype" value={searchPolicyType} onChange={(e) => setSearchPolicyType(e.target.value)} options={policyTypeOptions} />
                  <Input label="Loss Date" id="fnol-lossdate" type="date" value={lossDate} onChange={(e) => setLossDate(e.target.value)} />
                </div>
              </div>
              <Button onClick={() => setStep(2)} disabled={!policyId || !lossDate} className="w-full">Next: Basic Information</Button>
            </div>
          )}

          {/* Step 2: Basic Information */}
          {step === 2 && (
            <div className="space-y-4">
              <h4 className="text-htc-subtitle2 text-text-main">Reported By</h4>
              <div className="grid grid-cols-2 gap-3">
                <Select label="How Reported" id="fnol-howrep" value={howReported} onChange={(e) => setHowReported(e.target.value)} options={howReportedOptions} />
                <Input label="Reporter Name" id="fnol-repname" value={reporterName} onChange={(e) => setReporterName(e.target.value)} />
                <Select label="Relation to Insured" id="fnol-relation" value={reporterRelation} onChange={(e) => setReporterRelation(e.target.value)} options={relationOptions} />
                <Input label="Date of Notice" id="fnol-notice" type="date" value={dateOfNotice} onChange={(e) => setDateOfNotice(e.target.value)} />
              </div>
              <h4 className="text-htc-subtitle2 text-text-main pt-2">Insured</h4>
              <div className="grid grid-cols-2 gap-3">
                <Input label="Name" id="fnol-insname" value={insuredName} onChange={(e) => setInsuredName(e.target.value)} />
                <Input label="Primary Phone" id="fnol-insphone" value={insuredPhone} onChange={(e) => setInsuredPhone(e.target.value)} />
              </div>
              <Input label="Address" id="fnol-insaddr" value={insuredAddress} onChange={(e) => setInsuredAddress(e.target.value)} />
              <h4 className="text-htc-subtitle2 text-text-main pt-2">Main Contact</h4>
              <Select label="Same Person?" id="fnol-maincontact" value={mainContactSamePerson} onChange={(e) => setMainContactSamePerson(e.target.value)}
                options={[{ value: 'same', label: 'Same as reporter' }, { value: 'different', label: 'Different person' }]} />
              <div className="flex gap-3">
                <Button variant="secondary" onClick={() => setStep(1)}>Back</Button>
                <Button onClick={() => setStep(3)} className="flex-1">Next: Loss Details</Button>
              </div>
            </div>
          )}

          {/* Step 3: Loss Details */}
          {step === 3 && (
            <div className="space-y-4">
              <h4 className="text-htc-subtitle2 text-text-main">Add Claim Information</h4>
              <Select label="Loss Cause" id="fnol-cause" value={lossCause} onChange={(e) => setLossCause(e.target.value)} options={lossCauses} />
              <Textarea label="What Happened?" id="fnol-what" value={whatHappened} onChange={(e) => setWhatHappened(e.target.value)} placeholder="Describe the incident..." />
              <Input label="Loss Date" id="fnol-ld2" type="date" value={lossDate} onChange={(e) => setLossDate(e.target.value)} />
              <h4 className="text-htc-subtitle2 text-text-main pt-2">Loss Location</h4>
              <div className="grid grid-cols-2 gap-3">
                <Input label="Address" id="fnol-la" value={lossAddress} onChange={(e) => setLossAddress(e.target.value)} />
                <Input label="City" id="fnol-lc" value={lossCity} onChange={(e) => setLossCity(e.target.value)} />
                <Input label="County" id="fnol-lco" value={lossCounty} onChange={(e) => setLossCounty(e.target.value)} />
                <Input label="State" id="fnol-ls" value={lossState} onChange={(e) => setLossState(e.target.value)} />
                <Input label="ZIP Code" id="fnol-lz" value={lossZip} onChange={(e) => setLossZip(e.target.value)} />
                <Input label="Country" id="fnol-lcn" value={lossCountry} onChange={(e) => setLossCountry(e.target.value)} />
              </div>
              <Input label="Location Description" id="fnol-ldesc" value={lossDescription} onChange={(e) => setLossDescription(e.target.value)} placeholder="e.g. Intersection of Main St & 5th Ave" />
              <Input label="Jurisdiction" id="fnol-lj" value={lossJurisdiction} onChange={(e) => setLossJurisdiction(e.target.value)} />
              <div className="flex gap-3">
                <Button variant="secondary" onClick={() => setStep(2)}>Back</Button>
                <Button onClick={() => setStep(4)} disabled={!lossCause} className="flex-1">Next: Services</Button>
              </div>
            </div>
          )}

          {/* Step 4: Services */}
          {step === 4 && (
            <div className="space-y-4">
              <h4 className="text-htc-subtitle2 text-text-main">Involved Vehicles — Services</h4>
              <p className="text-htc-caption text-text-muted">Select services needed for the involved vehicle(s):</p>
              <div className="space-y-2">
                {[
                  { label: 'Rental', checked: svcRental, set: setSvcRental },
                  { label: 'Towing', checked: svcTowing, set: setSvcTowing },
                  { label: 'Appraisal', checked: svcAppraisal, set: setSvcAppraisal },
                  { label: 'Auto Body Repair', checked: svcAutoBody, set: setSvcAutoBody },
                  { label: 'Glass', checked: svcGlass, set: setSvcGlass },
                ].map((svc) => (
                  <label key={svc.label} className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer">
                    <input type="checkbox" checked={svc.checked} onChange={(e) => svc.set(e.target.checked)} className="w-4 h-4 accent-htc-primary rounded" />
                    <span className="text-htc-body2 font-medium">{svc.label}</span>
                  </label>
                ))}
              </div>
              <h4 className="text-htc-subtitle2 text-text-main pt-2">Save and Assign Claim</h4>
              <label className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 bg-bg-4 cursor-pointer">
                <input type="checkbox" checked={assignAuto} onChange={(e) => setAssignAuto(e.target.checked)} className="w-4 h-4 accent-htc-primary rounded" />
                <span className="text-htc-body2 font-medium">Use automated assignment</span>
              </label>
              <div className="flex gap-3">
                <Button variant="secondary" onClick={() => setStep(3)}>Back</Button>
                <Button onClick={() => setStep(5)} className="flex-1">Next: Review</Button>
              </div>
            </div>
          )}

          {/* Step 5: Review & Submit */}
          {step === 5 && (
            <div className="space-y-4">
              <h4 className="text-htc-subtitle2 text-text-main">Review Claim</h4>
              <div className="bg-gray-50 rounded-xl p-4 space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div><p className="text-xs text-text-muted uppercase font-semibold">Policy</p><p className="font-medium">{selectedPolicy ? `${selectedPolicy.displayName} (${selectedPolicy.policyNumber})` : policyId}</p></div>
                  <div><p className="text-xs text-text-muted uppercase font-semibold">Loss Date</p><p className="font-medium">{lossDate}</p></div>
                  <div><p className="text-xs text-text-muted uppercase font-semibold">Loss Cause</p><p className="font-medium">{lossCauses.find(l => l.value === lossCause)?.label || lossCause}</p></div>
                  <div><p className="text-xs text-text-muted uppercase font-semibold">How Reported</p><p className="font-medium">{howReportedOptions.find(h => h.value === howReported)?.label || '-'}</p></div>
                  <div><p className="text-xs text-text-muted uppercase font-semibold">Reporter</p><p className="font-medium">{reporterName || '-'}</p></div>
                  <div><p className="text-xs text-text-muted uppercase font-semibold">Relation</p><p className="font-medium">{relationOptions.find(r => r.value === reporterRelation)?.label || '-'}</p></div>
                </div>
                {whatHappened && <div><p className="text-xs text-text-muted uppercase font-semibold">What Happened</p><p>{whatHappened}</p></div>}
                {lossAddress && <div><p className="text-xs text-text-muted uppercase font-semibold">Loss Location</p><p>{[lossAddress, lossCity, lossState, lossZip].filter(Boolean).join(', ')}</p></div>}
                {(svcRental || svcTowing || svcAppraisal || svcAutoBody || svcGlass) && (
                  <div><p className="text-xs text-text-muted uppercase font-semibold">Services</p>
                    <p>{[svcRental && 'Rental', svcTowing && 'Towing', svcAppraisal && 'Appraisal', svcAutoBody && 'Auto Body', svcGlass && 'Glass'].filter(Boolean).join(', ')}</p>
                  </div>
                )}
                <div><p className="text-xs text-text-muted uppercase font-semibold">Assignment</p><p>{assignAuto ? 'Automated' : 'Manual'}</p></div>
              </div>
              <div className="flex gap-3">
                <Button variant="secondary" onClick={() => setStep(4)}>Back</Button>
                <Button onClick={handleSubmit} loading={submitting} className="flex-1">Submit Claim</Button>
              </div>
            </div>
          )}
        </>
      )}
    </Modal>
  )
}
