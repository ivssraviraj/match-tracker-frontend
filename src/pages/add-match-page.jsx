import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ProfileForm } from '../components/profile-form'
import { useMatchStore } from '../store/match-store'
import { createEmptyProfile } from '../utils/profile-fields'

export function AddMatchPage() {
  const navigate = useNavigate()
  const { createMatch } = useMatchStore()
  const base = useMemo(() => createEmptyProfile(), [])
  const [draft, setDraft] = useState(base)

  const handleSubmit = (payload, isDraft) => {
    if (isDraft) {
      setDraft(payload)
      return
    }

    createMatch(payload)
    navigate('/matches')
  }

  return (
    <ProfileForm
      title="Add Match"
      initialValues={draft}
      submitText="Save Match"
      onSubmit={handleSubmit}
      onCancel={() => navigate('/matches')}
      parseFirst
      useStepFlow
    />
  )
}
