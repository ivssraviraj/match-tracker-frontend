export const stageOptions = [
  'NEW',
  'CONTACTED',
  'FAMILY_TALK',
  'MEETING_PLANNED',
  'UNDER_REVIEW',
  'SHORTLISTED',
  'ON_HOLD',
  'DECLINED',
  'FINALIZED',
]

export const profileFieldLabels = {
  name: 'First Name',
  surname: 'Surname',
  subCaste: 'Sub-caste',
  caste: 'Caste',
  gothram: 'Gothram',
  birthStar: 'Birth Star',
  dob: 'Date of Birth',
  pob: 'Place of Birth',
  tob: 'Time of Birth',
  height: 'Height',
  skinColor: 'Skin Color',
  education: 'Education',
  job: 'Occupation',
  habits: 'Habits',
  salary: 'Annual Salary',
  father: 'Father Details',
  mother: 'Mother Details',
  siblings: 'Siblings',
  requirements: 'Partner Requirements',
  contactM: 'Mother Contact Number',
  contactF: 'Father Contact Number',
}

// Temporary mode: keep all match profile fields optional.
// TODO: Re-enable mandatory fields before production.
export const mandatoryProfileFieldKeys = []

export const createEmptyProfile = () => ({
  id: crypto.randomUUID(),
  stage: 'NEW',
  nextActionDate: '',
  lastUpdated: new Date().toISOString(),
  tags: [],
  thumbnails: [],
  notes: '',
  rawProfileText: '',
  horoscopeScore: 18,
  horoscopeScale: 36,
  horoscopeBand: 'Green',
  horoscopeState: 'ready',
  horoscopeSignature: '',
  name: '',
  surname: '',
  subCaste: '',
  caste: '',
  gothram: '',
  birthStar: '',
  dob: '',
  pob: '',
  tob: '',
  height: '',
  skinColor: '',
  education: '',
  job: '',
  habits: '',
  salary: '',
  father: '',
  mother: '',
  siblings: '',
  requirements: '',
  contactM: '',
  contactF: '',
})

export const formatDisplayName = (profile) => {
  return [profile.name, profile.surname].filter(Boolean).join(' ').trim() || 'Unnamed profile'
}
