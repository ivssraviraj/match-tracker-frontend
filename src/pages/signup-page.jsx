import { useEffect, useMemo, useState } from 'react'
import { Button, Card, CardBody, Chip, Divider, Input } from '@nextui-org/react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../store/auth-store'

const steps = [
  { key: 'account', title: 'Account Details' },
  { key: 'astrology', title: 'Your Astrology Details' },
  { key: 'review', title: 'Review and Create Account' },
]

const initialForm = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  dob: '',
  pob: '',
  tob: '',
  birthStar: '',
  gothram: '',
  caste: '',
  subCaste: '',
}

export function SignupPage() {
  const navigate = useNavigate()
  const { isAuthenticated, signup } = useAuth()
  const [step, setStep] = useState(0)
  const [form, setForm] = useState(initialForm)

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/matches/new', { replace: true })
    }
  }, [isAuthenticated, navigate])

  const passwordMismatch = useMemo(() => {
    if (!form.password || !form.confirmPassword) {
      return false
    }

    return form.password !== form.confirmPassword
  }, [form.password, form.confirmPassword])

  const canContinueAccountStep = form.name.trim() && form.email.trim() && form.password.trim() && !passwordMismatch
  const progress = (step / Math.max(steps.length - 1, 1)) * 100

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const goNext = () => {
    if (step === 0 && !canContinueAccountStep) {
      return
    }

    setStep((prev) => Math.min(prev + 1, steps.length - 1))
  }

  const goBack = () => {
    setStep((prev) => Math.max(prev - 1, 0))
  }

  const handleSubmit = () => {
    if (!canContinueAccountStep) {
      setStep(0)
      return
    }

    signup({
      name: form.name,
      email: form.email,
      userDob: form.dob,
      userPob: form.pob,
      userTob: form.tob,
      userBirthStar: form.birthStar,
      userGothram: form.gothram,
      userCaste: form.caste,
      userSubCaste: form.subCaste,
    })

    navigate('/matches/new', { replace: true })
  }

  const renderAccountStep = () => (
    <div className="grid gap-3 md:grid-cols-2">
      <Input label="Full Name" labelPlacement="outside" variant="bordered" value={form.name} onValueChange={(value) => updateField('name', value)} />
      <Input
        type="email"
        label="Email"
        labelPlacement="outside"
        variant="bordered"
        value={form.email}
        onValueChange={(value) => updateField('email', value)}
      />
      <Input
        type="password"
        label="Password"
        labelPlacement="outside"
        variant="bordered"
        value={form.password}
        onValueChange={(value) => updateField('password', value)}
      />
      <Input
        type="password"
        label="Confirm Password"
        labelPlacement="outside"
        variant="bordered"
        value={form.confirmPassword}
        onValueChange={(value) => updateField('confirmPassword', value)}
        isInvalid={passwordMismatch}
        errorMessage={passwordMismatch ? 'Passwords do not match' : ''}
      />
    </div>
  )

  const renderAstrologyStep = () => (
    <div className="space-y-3">
      <p className="text-sm text-default-600">
        These fields are used when calculating astro score for each match. You can edit them later from Profile.
      </p>
      <div className="grid gap-3 md:grid-cols-2">
        <Input type="date" label="Date of Birth" labelPlacement="outside" variant="bordered" value={form.dob} onValueChange={(value) => updateField('dob', value)} />
        <Input
          label="Place of Birth"
          labelPlacement="outside"
          variant="bordered"
          placeholder="e.g. Hyderabad"
          value={form.pob}
          onValueChange={(value) => updateField('pob', value)}
        />
        <Input type="time" label="Time of Birth" labelPlacement="outside" variant="bordered" value={form.tob} onValueChange={(value) => updateField('tob', value)} />
        <Input label="Birth Star" labelPlacement="outside" variant="bordered" value={form.birthStar} onValueChange={(value) => updateField('birthStar', value)} />
        <Input label="Gothram" labelPlacement="outside" variant="bordered" value={form.gothram} onValueChange={(value) => updateField('gothram', value)} />
        <Input label="Caste" labelPlacement="outside" variant="bordered" value={form.caste} onValueChange={(value) => updateField('caste', value)} />
        <Input label="Sub-caste" labelPlacement="outside" variant="bordered" value={form.subCaste} onValueChange={(value) => updateField('subCaste', value)} />
      </div>
    </div>
  )

  const renderReviewStep = () => (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <div className="section-card">
          <p className="text-xs uppercase tracking-wide text-default-500">Account</p>
          <p className="mt-1 text-sm font-semibold">{form.name || 'Not provided'}</p>
          <p className="text-sm text-default-600">{form.email || 'Not provided'}</p>
        </div>
        <div className="section-card">
          <p className="text-xs uppercase tracking-wide text-default-500">Astrology Inputs</p>
          <p className="mt-1 text-sm text-default-700">
            DOB: {form.dob || 'Not provided'}
            <br />
            POB: {form.pob || 'Not provided'}
            <br />
            TOB: {form.tob || 'Not provided'}
            <br />
            Birth Star: {form.birthStar || 'Not provided'}
          </p>
        </div>
      </div>
      <p className="text-sm text-default-600">Creating account will route you to Add Match so you can start adding profiles immediately.</p>
    </div>
  )

  return (
    <div className="w-full py-4 md:py-6">
      <Card className="border border-default-200 bg-content1">
        <CardBody className="space-y-4 p-4 md:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="section-title">Create Account</h1>
              <p className="text-sm text-default-600">Complete the steps once. You can edit details from Profile later.</p>
            </div>
            <Chip color="primary" variant="flat">{`Step ${step + 1} of ${steps.length}`}</Chip>
          </div>

          <div className="space-y-2">
            <div className="h-2 rounded-full bg-default-200">
              <div className="h-full rounded-full bg-primary transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
            <p className="text-sm font-medium text-primary">{steps[step].title}</p>
          </div>

          <Divider />

          {step === 0 ? renderAccountStep() : null}
          {step === 1 ? renderAstrologyStep() : null}
          {step === 2 ? renderReviewStep() : null}

          <Divider />

          <div className="flex flex-wrap justify-between gap-2">
            <Button variant="flat" onPress={() => navigate('/')}>
              Cancel
            </Button>
            <div className="flex gap-2">
              <Button variant="bordered" onPress={goBack} isDisabled={step === 0}>
                Previous
              </Button>
              {step < steps.length - 1 ? (
                <Button color="primary" onPress={goNext} isDisabled={step === 0 && !canContinueAccountStep}>
                  Next
                </Button>
              ) : (
                <Button color="primary" onPress={handleSubmit}>
                  Create Account
                </Button>
              )}
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}
