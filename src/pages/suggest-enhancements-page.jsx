import { useEffect, useState } from 'react'
import { Button, Card, CardBody, CardHeader, Input, Select, SelectItem, Skeleton, Textarea } from '@nextui-org/react'

const enhancementsStorageKey = 'match-tracker-enhancements-v1'

const categoryOptions = ['UI', 'Performance', 'Feature', 'Mobile', 'Other']
const priorityOptions = ['Low', 'Medium', 'High']

const isValidEmail = (value) => /^\S+@\S+\.\S+$/.test(String(value || '').trim())

function readEnhancements() {
  const stored = localStorage.getItem(enhancementsStorageKey)

  if (!stored) {
    return []
  }

  const parsed = JSON.parse(stored)

  if (!Array.isArray(parsed)) {
    throw new Error('Stored enhancement payload is invalid')
  }

  return parsed
}

export function SuggestEnhancementsPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [category, setCategory] = useState('Feature')
  const [priority, setPriority] = useState('Medium')
  const [details, setDetails] = useState('')
  const [entries, setEntries] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [savedMessage, setSavedMessage] = useState('')

  const loadEnhancements = () => {
    setIsLoading(true)
    setLoadError('')

    const timer = window.setTimeout(() => {
      try {
        setEntries(readEnhancements())
      } catch {
        setLoadError('Failed to load local suggestions. Retry to continue.')
      } finally {
        setIsLoading(false)
      }
    }, 250)

    return () => window.clearTimeout(timer)
  }

  useEffect(() => {
    const cleanup = loadEnhancements()
    return cleanup
  }, [])

  useEffect(() => {
    if (isLoading || loadError) {
      return
    }

    localStorage.setItem(enhancementsStorageKey, JSON.stringify(entries))
  }, [entries, isLoading, loadError])

  const emailInvalid = Boolean(email.trim()) && !isValidEmail(email)
  const canSubmit = Boolean(name.trim() && email.trim() && details.trim()) && !emailInvalid

  const submitFeedback = () => {
    const trimmedName = name.trim()
    const trimmedEmail = email.trim()
    const trimmedDetails = details.trim()

    if (!trimmedName || !trimmedEmail || !trimmedDetails || emailInvalid) return

    const nextEntry = {
      id: crypto.randomUUID(),
      name: trimmedName,
      email: trimmedEmail,
      category,
      priority,
      details: trimmedDetails,
      createdAt: new Date().toISOString(),
    }

    setEntries((prev) => [nextEntry, ...prev])
    setName('')
    setEmail('')
    setCategory('Feature')
    setPriority('Medium')
    setDetails('')
    setSavedMessage('Thanks. Your enhancement suggestion has been recorded.')
    window.setTimeout(() => setSavedMessage(''), 1800)
  }

  if (isLoading) {
    return (
      <section className="space-y-4">
        <h1 className="section-title">Suggest Enhancements</h1>
        <Skeleton className="h-[460px] rounded-xl" />
      </section>
    )
  }

  return (
    <section className="space-y-5">
      <h1 className="section-title">Suggest Enhancements</h1>

      {loadError ? (
        <Card className="border border-danger-200 bg-danger-50">
          <CardBody className="flex flex-row items-center justify-between gap-3 text-sm text-danger-700">
            <span>{loadError}</span>
            <Button size="sm" color="primary" variant="flat" onPress={loadEnhancements}>
              Retry
            </Button>
          </CardBody>
        </Card>
      ) : null}

      <div className="grid gap-5">
        <Card className="border border-default-200 bg-content1">
          <CardHeader className="font-semibold">Enhancement Feedback Form</CardHeader>
          <CardBody className="space-y-4 p-5 md:p-6">
            {entries.length === 0 ? (
              <p className="text-sm text-default-600">No previous suggestions saved locally. You can submit the first one now.</p>
            ) : (
              <p className="text-sm text-default-600">{entries.length} suggestion(s) saved locally.</p>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              <Input
                size="lg"
                label="Your name"
                labelPlacement="outside"
                placeholder="Enter your name"
                value={name}
                onValueChange={setName}
                variant="bordered"
              />
              <Input
                size="lg"
                label="Email"
                labelPlacement="outside"
                placeholder="you@example.com"
                value={email}
                onValueChange={setEmail}
                variant="bordered"
                isInvalid={emailInvalid}
                errorMessage={emailInvalid ? 'Enter a valid email address' : ''}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Select
                size="lg"
                label="Category"
                labelPlacement="outside"
                selectedKeys={[category]}
                onSelectionChange={(keys) => setCategory([...keys][0])}
                variant="bordered"
              >
                {categoryOptions.map((item) => (
                  <SelectItem key={item}>{item}</SelectItem>
                ))}
              </Select>
              <Select
                size="lg"
                label="Priority"
                labelPlacement="outside"
                selectedKeys={[priority]}
                onSelectionChange={(keys) => setPriority([...keys][0])}
                variant="bordered"
              >
                {priorityOptions.map((item) => (
                  <SelectItem key={item}>{item}</SelectItem>
                ))}
              </Select>
            </div>

            <Textarea
              size="lg"
              label="What should be improved?"
              labelPlacement="outside"
              placeholder="Explain your suggestion with enough detail..."
              value={details}
              onValueChange={setDetails}
              variant="bordered"
              minRows={6}
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <Button color="primary" onPress={submitFeedback} isDisabled={!canSubmit}>
                Submit Feedback
              </Button>
              {savedMessage ? (
                <p className="text-sm text-success-600" role="status" aria-live="polite">
                  {savedMessage}
                </p>
              ) : null}
            </div>
          </CardBody>
        </Card>
      </div>
    </section>
  )
}
