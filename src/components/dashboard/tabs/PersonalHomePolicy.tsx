/* ── Mock data ── */
const policyInfo = {
  primaryInsured: { name: 'John Michael Smith', phone: '(313) 555-0198', email: 'john.smith@email.com', address: '456 Maple Drive', county: 'Wayne', state: 'MI', zip: '48201', country: 'United States', ssn: '***-**-4532' },
  policyDetails: { policyNumber: 'PH-2025-003291', product: 'Personal Home', termType: 'Annual', effectiveDate: '01/15/2025', expirationDate: '01/15/2026', multiPolicy: true },
}

const dwelling = {
  location: { locationName: 'Primary Residence', address: '456 Maple Drive, Detroit, MI 48201', censusTract: '5032.02', block: '1004', county: 'Wayne', region: 'Southeast Michigan', state: 'MI', country: 'United States' },
  isIsland: 'No', propertyClassCode: 'Homeowners', yearPurchased: '2010', estimatedReplacementCost: '$425,000', yearBuilt: '1998',
  residenceType: '1 Family Residence', customarilyUsed: 'Primary', dwellingOccupancy: 'Owner Occupied',
  poolTrampoline: 'No', unusualPets: 'No', farming: 'No', solidFuelHeating: 'No', coldWeather: 'No', underConstruction: 'No',
}

const protectionDetails = {
  fireExtinguishers: 'Yes', fireAlarm: 'Yes', fireAlarmMonitored: 'Central Station', fireAlarmReporting: 'Yes',
  burglarAlarm: 'Yes', burglarAlarmMonitored: 'Central Station', sprinklers: 'No', smokeAlarms: 'Yes',
  smokeAlarmsAllFloors: 'Yes', securitySystem: 'Yes', waterLeakDetection: 'Yes', fireDeptDistance: '2.3 miles',
}

const construction = {
  yearBuilt: '1998', homeStyle: 'Colonial', numberOfStories: '2', squareFootage: '2,450',
  basement: 'Yes – Finished', frameType: 'Frame', constructionType: 'Frame – Brick Veneer',
  roofType: 'Composition Shingles including Asphalt', heatingType: 'Central', heatingDistributionType: 'Forced Air',
  heatingFuelType: 'Gas', electricalSystem: 'Circuit Breaker', wiring: 'Copper', numberOfAmps: '200',
  rctReconstructionCost: '$425,000', rctActualCashValue: '$380,000',
}

const coverages = {
  homeownersDwelling: '$425,000', otherStructures: '$42,500', personalProperty: '$212,500',
  lossOfUse: '$85,000', lossOfUsePercent: '20%', lossOfUseActualLoss: 'Actual Loss Sustained',
  sectionIDeductible: '$1,000', hurricaneDeductible: '2% of Dwelling', windHailDeductible: '2% of Dwelling',
  personalLiability: '$300,000', medicalPayments: '$5,000', waterBackup: '$10,000',
  ordinanceOrLaw: '25%', ordinanceOrLawOtherStructures: '25%', lossAssessment: '$1,000', fireDeptServiceCharge: '$500',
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
export default function PersonalHomePolicy({ section }: { section?: string }) {

  if (section === 'policy-info') return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div>
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Primary Named Insured</h4>
        <F label="Name" value={policyInfo.primaryInsured.name} />
        <F label="Phone" value={policyInfo.primaryInsured.phone} />
        <F label="Email" value={policyInfo.primaryInsured.email} />
        <F label="Address" value={policyInfo.primaryInsured.address} />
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
        <F label="Multi-Policy" value={policyInfo.policyDetails.multiPolicy ? 'Yes' : 'No'} />
      </div>
    </div>
  )

  if (section === 'dwelling') return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div>
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Location</h4>
        <F label="Location Name" value={dwelling.location.locationName} />
        <F label="Address" value={dwelling.location.address} />
        <F label="Census Tract" value={dwelling.location.censusTract} />
        <F label="Census Block" value={dwelling.location.block} />
        <F label="County" value={dwelling.location.county} />
        <F label="Region" value={dwelling.location.region} />
        <F label="Country" value={dwelling.location.country} />
        <F label="Located on Island?" value={dwelling.isIsland} />
      </div>
      <div>
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Property Details</h4>
        <F label="Protection/Class Code" value={dwelling.propertyClassCode} />
        <F label="Year Purchased" value={dwelling.yearPurchased} />
        <F label="Estimated Replacement Cost" value={dwelling.estimatedReplacementCost} />
        <F label="Year Built" value={dwelling.yearBuilt} />
        <F label="Residence Type" value={dwelling.residenceType} />
        <F label="Customarily Used" value={dwelling.customarilyUsed} />
        <F label="Dwelling Occupancy" value={dwelling.dwellingOccupancy} />
        <F label="Pool/Trampoline?" value={dwelling.poolTrampoline} />
        <F label="Unusual/Unfriendly Pets?" value={dwelling.unusualPets} />
        <F label="Farming/Business Exposure?" value={dwelling.farming} />
        <F label="Solid Fuel Heating?" value={dwelling.solidFuelHeating} />
        <F label="Unique Construction?" value={dwelling.underConstruction} />
      </div>
    </div>
  )

  if (section === 'protection') return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="bg-gray-50 rounded-xl p-4">
        <h5 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Fire Protection</h5>
        <F label="Fire Extinguishers" value={protectionDetails.fireExtinguishers} />
        <F label="Fire Alarm" value={protectionDetails.fireAlarm} />
        <F label="Fire Alarm Reporting" value={protectionDetails.fireAlarmReporting} />
        <F label="Monitoring" value={protectionDetails.fireAlarmMonitored} />
        <F label="Sprinklers" value={protectionDetails.sprinklers} />
        <F label="Smoke Alarms" value={protectionDetails.smokeAlarms} />
        <F label="Smoke Alarms All Floors?" value={protectionDetails.smokeAlarmsAllFloors} />
      </div>
      <div className="bg-gray-50 rounded-xl p-4">
        <h5 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Security</h5>
        <F label="Burglar Alarm" value={protectionDetails.burglarAlarm} />
        <F label="Monitoring" value={protectionDetails.burglarAlarmMonitored} />
        <F label="Security System" value={protectionDetails.securitySystem} />
      </div>
      <div className="bg-gray-50 rounded-xl p-4">
        <h5 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Water & Distance</h5>
        <F label="Water Leak Detection" value={protectionDetails.waterLeakDetection} />
        <F label="Fire Dept Distance" value={protectionDetails.fireDeptDistance} />
      </div>
    </div>
  )

  if (section === 'construction') return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div>
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Structure</h4>
        <F label="Year Built" value={construction.yearBuilt} />
        <F label="Home Style" value={construction.homeStyle} />
        <F label="Number of Stories" value={construction.numberOfStories} />
        <F label="Square Footage" value={construction.squareFootage} />
        <F label="Basement" value={construction.basement} />
        <F label="Frame Type" value={construction.frameType} />
        <F label="Construction Type" value={construction.constructionType} />
        <F label="Roof Type" value={construction.roofType} />
      </div>
      <div>
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Systems</h4>
        <F label="Heating Type" value={construction.heatingType} />
        <F label="Heating Distribution" value={construction.heatingDistributionType} />
        <F label="Heating Fuel" value={construction.heatingFuelType} />
        <F label="Electrical System" value={construction.electricalSystem} />
        <F label="Wiring" value={construction.wiring} />
        <F label="Number of Amps" value={construction.numberOfAmps} />
        <F label="RCT Reconstruction Cost" value={construction.rctReconstructionCost} />
        <F label="RCT Actual Cash Value" value={construction.rctActualCashValue} />
      </div>
    </div>
  )

  if (section === 'home-coverages') return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div>
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Property Coverages</h4>
        <F label="Homeowners Dwelling" value={coverages.homeownersDwelling} />
        <F label="Other Structures" value={coverages.otherStructures} />
        <F label="Personal Property" value={coverages.personalProperty} />
        <F label="Loss of Use" value={coverages.lossOfUse} />
        <F label="Loss of Use %" value={coverages.lossOfUsePercent} />
      </div>
      <div>
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Deductibles</h4>
        <F label="Section I Deductible" value={coverages.sectionIDeductible} />
        <F label="Hurricane Deductible" value={coverages.hurricaneDeductible} />
        <F label="Wind/Hail Deductible" value={coverages.windHailDeductible} />
      </div>
      <div>
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Liability & Medical</h4>
        <F label="Personal Liability" value={coverages.personalLiability} />
        <F label="Medical Payments" value={coverages.medicalPayments} />
      </div>
      <div>
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Additional Coverages</h4>
        <F label="Loss of Use (Actual Loss)" value={coverages.lossOfUseActualLoss} />
        <F label="Water Backup & Sump" value={coverages.waterBackup} />
        <F label="Ordinance or Law (Dwelling)" value={coverages.ordinanceOrLaw} />
        <F label="Ordinance or Law (Other)" value={coverages.ordinanceOrLawOtherStructures} />
        <F label="Loss Assessment" value={coverages.lossAssessment} />
        <F label="Fire Dept Service Charge" value={coverages.fireDeptServiceCharge} />
      </div>
    </div>
  )

  return null
}
