import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { ProfileForm } from '../components/profile-form'
import { useMatchStore } from '../store/match-store'
import { formatDisplayName } from '../utils/profile-fields'

export function EditMatchPage() {
  const navigate = useNavigate()
  const { matchId } = useParams()
  const { matches, updateMatch } = useMatchStore()
  const profile = matches.find((item) => item.id === matchId)

  if (!profile) {
    return <Navigate to="/matches" replace />
  }

  const handleSubmit = (payload, isDraft) => {
    if (isDraft) {
      updateMatch(matchId, payload)
      return
    }

    updateMatch(matchId, payload)
    navigate(`/matches/${matchId}`)
  }

  return (
    <ProfileForm
      title={`Edit Match: ${formatDisplayName(profile)}`}
      initialValues={profile}
      submitText="Save Changes"
      onSubmit={handleSubmit}
      onCancel={() => navigate(`/matches/${matchId}`)}
    />
  )
}
