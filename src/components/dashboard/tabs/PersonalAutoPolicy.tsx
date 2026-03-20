import Badge from '@/components/ui/Badge.tsx'

/* ── Mock data ── */
const policyInfo = {
  primaryInsured: { name: 'John Michael Smith', phone: '(313) 555-0198', email: 'john.smith@email.com', address: '456 Maple Drive', city: 'Detroit', county: 'Wayne', state: 'MI', zip: '48201', country: 'United States', ssn: '***-**-4532' },
  policyDetails: { termType: 'Annual', effectiveDate: '01/15/2025', expirationDate: '01/15/2026', policyNumber: 'PA-2025-001847', product: 'Personal Auto', accountNumber: 'ACCT-2025-98712', accountName: 'John Michael Smith' },
  multiPolicy: true,
  additionalNamedInsureds: ['Sarah J. Smith'],
}

const drivers = [
  { id: 'd1', firstName: 'John', middleName: 'Michael', lastName: 'Smith', suffix: '', dob: '03/14/1985', gender: 'Male', maritalStatus: 'Married', phone: '(313) 555-0198', address: '456 Maple Drive, Detroit, MI 48201', ssn: '***-**-4532', licenseNumber: 'S530-4185-3850', licenseState: 'MI', role: 'Primary Named Insured', driverType: 'Other', accidents: 'No', convictions: 'No' },
  { id: 'd2', firstName: 'Sarah', middleName: 'Jane', lastName: 'Smith', suffix: '', dob: '07/22/1987', gender: 'Female', maritalStatus: 'Married', phone: '(313) 555-0199', address: '456 Maple Drive, Detroit, MI 48201', ssn: '***-**-7821', licenseNumber: 'S530-7821-4920', licenseState: 'MI', role: 'Spouse', driverType: 'Other', accidents: 'No', convictions: 'No' },
]

const vehicles = [
  { id: 'v1', vehicleType: 'Auto', vin: '1HGBH41JXMN109186', modelYear: '2023', make: 'Honda', model: 'Accord', isNewPurchase: 'Yes', primaryUse: 'Drive to work or school', licensePlateState: 'MI', garagedAt: 'Detroit, MI 48201', garageCounty: 'Wayne', antiTheft: 'Y', multiAuto: 'Y', paDependent: 'Y', preferredYouthful: 'N', wishLessBenefitWaiver: 'N', selectCustomer: 'N' },
]

const paCoverages = {
  bodilyInjuryLiability: '$100,000 / $300,000', propertyDamageLiability: '$100,000', propertyProtectionInsurance: '$1,000,000',
  uninsuredMotoristBI: '$100,000 / $300,000', underinsuredMotoristBI: '$100,000 / $300,000', limitedPropertyDamage: '$1,000',
  physicalDamageComprehensive: '$500 Deductible', physicalDamageCollision: '$500 Deductible', collisionType: 'Standard',
  emergencyRoadside: '$15', rentalReimbursementPerDay: '$30', rentalReimbursementMaxDays: '30',
}

/* ── Reusable field row ── */
function F({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-2 gap-4 py-2 border-b border-gray-50 last:border-0">
      <span className="text-sm text-gray-500 font-medium">{label}</span>
      <span className="text-sm text-gray-900 font-semibold">{value}</span>
    </div>
  )
}

/* ── Main Component — renders only the requested section ── */
export default function PersonalAutoPolicy({ section }: { section?: string }) {

  if (section === 'policy-info') return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div>
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Primary Named Insured</h4>
        <F label="Name" value={policyInfo.primaryInsured.name} />
        <F label="Phone" value={policyInfo.primaryInsured.phone} />
        <F label="Email" value={policyInfo.primaryInsured.email} />
        <F label="Address" value={policyInfo.primaryInsured.address} />
        <F label="City" value={policyInfo.primaryInsured.city} />
        <F label="County" value={policyInfo.primaryInsured.county} />
        <F label="State" value={policyInfo.primaryInsured.state} />
        <F label="Zip" value={policyInfo.primaryInsured.zip} />
        <F label="Country" value={policyInfo.primaryInsured.country} />
        <F label="SSN" value={policyInfo.primaryInsured.ssn} />
      </div>
      <div>
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Policy Details</h4>
        <F label="Policy Number" value={policyInfo.policyDetails.policyNumber} />
        <F label="Product" value={policyInfo.policyDetails.product} />
        <F label="Term Type" value={policyInfo.policyDetails.termType} />
        <F label="Effective Date" value={policyInfo.policyDetails.effectiveDate} />
        <F label="Expiration Date" value={policyInfo.policyDetails.expirationDate} />
        <F label="Multi-Policy" value={policyInfo.multiPolicy ? 'Yes' : 'No'} />
        {policyInfo.additionalNamedInsureds.length > 0 && <F label="Additional Named Insureds" value={policyInfo.additionalNamedInsureds.join(', ')} />}
        <F label="Account Number" value={policyInfo.policyDetails.accountNumber} />
        <F label="Account Name" value={policyInfo.policyDetails.accountName} />
      </div>
    </div>
  )

  if (section === 'drivers') return (
    <div className="space-y-6">
      {drivers.map((d, idx) => (
        <div key={d.id} className="border border-gray-100 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-4 pb-3 border-b border-gray-100">
            <div className="w-8 h-8 rounded-full bg-bg-4 flex items-center justify-center text-htc-primary font-bold text-sm">{idx + 1}</div>
            <h4 className="font-display font-bold text-gray-900">{d.firstName} {d.middleName} {d.lastName}{d.suffix ? ` ${d.suffix}` : ''}</h4>
            <Badge variant="neutral">{d.role}</Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
            <div>
              <h5 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Contact Detail</h5>
              <F label="Date of Birth" value={d.dob} />
              <F label="Gender" value={d.gender} />
              <F label="Marital Status" value={d.maritalStatus} />
              <F label="Primary Phone" value={d.phone} />
              <F label="Address" value={d.address} />
              <F label="SSN" value={d.ssn} />
            </div>
            <div>
              <h5 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Driver Info</h5>
              <F label="Role / Relationship" value={d.role} />
              <F label="License #" value={d.licenseNumber} />
              <F label="License State" value={d.licenseState} />
              <F label="Declared Accidents" value={d.accidents} />
              <F label="Declared Convictions" value={d.convictions} />
            </div>
          </div>
        </div>
      ))}
    </div>
  )

  if (section === 'vehicles') return (
    <div className="space-y-6">
      {vehicles.map((v, idx) => (
        <div key={v.id} className="border border-gray-100 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-4 pb-3 border-b border-gray-100">
            <div className="w-8 h-8 rounded-full bg-bg-4 flex items-center justify-center text-htc-blue font-bold text-sm">{idx + 1}</div>
            <h4 className="font-display font-bold text-gray-900">{v.modelYear} {v.make} {v.model}</h4>
            <Badge variant="info">{v.vehicleType}</Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8">
            <div>
              <h5 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Basic Vehicle Info</h5>
              <F label="Vehicle Type" value={v.vehicleType} />
              <F label="VIN" value={v.vin} />
              <F label="Model Year" value={v.modelYear} />
              <F label="Make" value={v.make} />
              <F label="Model" value={v.model} />
              <F label="New Purchase?" value={v.isNewPurchase} />
            </div>
            <div>
              <h5 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Vehicle Usage</h5>
              <F label="Primary Use" value={v.primaryUse} />
              <F label="License Plate State" value={v.licensePlateState} />
              <F label="Garaged At" value={v.garagedAt} />
              <F label="Garage County" value={v.garageCounty} />
            </div>
            <div>
              <h5 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Vehicle Rate Modifiers (Applied)</h5>
              {[
                { label: 'Anti-Theft Device', value: v.antiTheft },
                { label: 'Multi-Auto Discount', value: v.multiAuto },
                { label: 'PA Dependent Discount', value: v.paDependent },
                { label: 'Preferred Youthful Driver', value: v.preferredYouthful },
                { label: 'Work Loss Benefit Waiver', value: v.wishLessBenefitWaiver },
                { label: 'Select Customer Discount', value: v.selectCustomer },
              ].filter(m => m.value === 'Y').map(m => (
                <F key={m.label} label={m.label} value="Yes" />
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  )

  if (section === 'pa-coverages') return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div>
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Liability Coverages</h4>
        <F label="Bodily Injury Liability" value={paCoverages.bodilyInjuryLiability} />
        <F label="Property Damage Liability" value={paCoverages.propertyDamageLiability} />
        <F label="Property Protection Insurance" value={paCoverages.propertyProtectionInsurance} />
        <F label="Limited Property Damage" value={paCoverages.limitedPropertyDamage} />
      </div>
      <div>
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Motorist Coverages</h4>
        <F label="Uninsured Motorist BI" value={paCoverages.uninsuredMotoristBI} />
        <F label="Underinsured Motorist BI" value={paCoverages.underinsuredMotoristBI} />
      </div>
      <div>
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Physical Damage</h4>
        <F label="Comprehensive" value={paCoverages.physicalDamageComprehensive} />
        <F label="Collision" value={paCoverages.physicalDamageCollision} />
        <F label="Collision Type" value={paCoverages.collisionType} />
      </div>
      <div>
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Additional</h4>
        <F label="Emergency Roadside" value={paCoverages.emergencyRoadside} />
        <F label="Rental Reimbursement (Per Day)" value={paCoverages.rentalReimbursementPerDay} />
        <F label="Rental Maximum Days" value={paCoverages.rentalReimbursementMaxDays} />
      </div>
    </div>
  )

  return null
}
