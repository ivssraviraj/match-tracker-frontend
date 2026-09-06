import { useMemo, useState } from 'react'
import { Button, Card, CardBody, CardHeader, Input } from '@nextui-org/react'
import { useAuth } from '../store/auth-store'

const validTime = (value) => /^\d{2}:\d{2}$/.test(value)
const trackedKeys = ['fullName', 'emailValue', 'dateOfBirth', 'placeOfBirth', 'timeOfBirth', 'birthStar']

const normalize = (value) => String(value || '').trim()
const profileInputClass = 'w-full md:max-w-[68%]'

const buildDraftFromAuth = ({ name, email, userDob, userPob, userTob, userBirthStar }) => ({
  fullName: name || '',
  emailValue: email || '',
  dateOfBirth: userDob || '',
  placeOfBirth: userPob || '',
  timeOfBirth: userTob || '',
  birthStar: userBirthStar || '',
})

function draftsEqual(left, right) {
  return trackedKeys.every((key) => normalize(left[key]) === normalize(right[key]))
}

export function ProfilePage() {
  const { name, email, userDob, userPob, userTob, userBirthStar, updateProfile } = useAuth()
  const authDraft = useMemo(
    () => buildDraftFromAuth({ name, email, userDob, userPob, userTob, userBirthStar }),
    [name, email, userDob, userPob, userTob, userBirthStar],
  )
  const [draft, setDraft] = useState(authDraft)
  const [isEditing, setIsEditing] = useState(false)
  const [savedMessage, setSavedMessage] = useState('')
  const displayDraft = isEditing ? draft : authDraft

  const setField = (key, value) => {
    setDraft((prev) => ({ ...prev, [key]: value }))
  }

  const tobInvalid = Boolean(draft.timeOfBirth.trim()) && !validTime(draft.timeOfBirth)
  const hasChanges = !draftsEqual(draft, authDraft)
  const canSave = isEditing && hasChanges && !tobInvalid

  const startEdit = () => {
    setDraft(authDraft)
    setSavedMessage('')
    setIsEditing(true)
  }

  const cancelEdit = () => {
    setDraft(authDraft)
    setSavedMessage('')
    setIsEditing(false)
  }

  const saveProfile = () => {
    if (!canSave) return

    const nextSaved = trackedKeys.reduce(
      (acc, key) => ({
        ...acc,
        [key]: normalize(draft[key]),
      }),
      {},
    )

    updateProfile({
      name: nextSaved.fullName,
      email: nextSaved.emailValue,
      userDob: nextSaved.dateOfBirth,
      userPob: nextSaved.placeOfBirth,
      userTob: nextSaved.timeOfBirth,
      userBirthStar: nextSaved.birthStar,
    })

    setDraft(nextSaved)
    setIsEditing(false)
    setSavedMessage('Profile updated')

    window.setTimeout(() => {
      setSavedMessage('')
    }, 1500)
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="section-title">Profile</h1>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {savedMessage ? <p className="text-sm text-success-600">{savedMessage}</p> : null}
          {!isEditing ? (
            <Button color="primary" onPress={startEdit}>
              Edit
            </Button>
          ) : (
            <>
              <Button variant="flat" onPress={cancelEdit}>
                Cancel
              </Button>
              <Button color="primary" onPress={saveProfile} isDisabled={!canSave}>
                Save
              </Button>
            </>
          )}
        </div>
      </div>

      <Card className="border border-default-200 bg-content1">
        <CardHeader className="font-semibold">Profile Details</CardHeader>
        <CardBody className="space-y-4">
          {!isEditing ? <p className="text-xs text-default-500">Fields are read-only. Click Edit to update.</p> : null}
          <div className="grid gap-3 md:grid-cols-2">
            <Input
              label="Name"
              labelPlacement="outside"
              aria-label="Name"
              variant="bordered"
              className={profileInputClass}
              value={displayDraft.fullName}
              onValueChange={(value) => setField('fullName', value)}
              placeholder="Your name"
              isReadOnly={!isEditing}
            />
            <Input
              label="Email"
              labelPlacement="outside"
              aria-label="Email"
              type="email"
              variant="bordered"
              className={profileInputClass}
              value={displayDraft.emailValue}
              onValueChange={(value) => setField('emailValue', value)}
              placeholder="you@example.com"
              isReadOnly={!isEditing}
            />
          </div>
          <div className="border-t border-default-200 pt-3">
            <p className="mb-2 text-sm font-semibold text-default-700">Astrology Details</p>
            <p className="mb-3 text-xs text-default-500">Astro score on match cards uses date/place/time of birth from your profile.</p>
            <div className="grid gap-3 md:grid-cols-2">
              <Input
                label="Date of Birth"
                labelPlacement="outside"
                aria-label="Date of Birth"
                type="date"
                variant="bordered"
                className={profileInputClass}
                value={displayDraft.dateOfBirth}
                onValueChange={(value) => setField('dateOfBirth', value)}
                isReadOnly={!isEditing}
              />
              <Input
                label="Place of Birth"
                labelPlacement="outside"
                aria-label="Place of Birth"
                variant="bordered"
                className={profileInputClass}
                value={displayDraft.placeOfBirth}
                onValueChange={(value) => setField('placeOfBirth', value)}
                placeholder="e.g. Hyderabad"
                isReadOnly={!isEditing}
              />
              <Input
                label="Time of Birth"
                labelPlacement="outside"
                aria-label="Time of Birth"
                type="time"
                variant="bordered"
                className={profileInputClass}
                value={displayDraft.timeOfBirth}
                onValueChange={(value) => setField('timeOfBirth', value)}
                placeholder="HH:MM"
                isReadOnly={!isEditing}
                isInvalid={isEditing && tobInvalid}
                errorMessage={isEditing && tobInvalid ? 'Use valid time in HH:MM format' : ''}
              />
              <Input
                label="Birth Star"
                labelPlacement="outside"
                aria-label="Birth Star"
                variant="bordered"
                className={profileInputClass}
                value={displayDraft.birthStar}
                onValueChange={(value) => setField('birthStar', value)}
                placeholder="Birth star"
                isReadOnly={!isEditing}
              />
            </div>
          </div>
        </CardBody>
      </Card>
    </section>
  )
}
