import { useEffect, useState } from 'react'
import { Button, Card, CardBody, Chip, Input } from '@nextui-org/react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../store/auth-store'

export function LandingPage() {
  const navigate = useNavigate()
  const { isAuthenticated, login } = useAuth()
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/matches/new', { replace: true })
    }
  }, [isAuthenticated, navigate])

  const handleLogin = () => {
    login({ email: loginEmail, name: '' })
    navigate('/matches/new', { replace: true })
  }

  const useDemoAccess = () => {
    login({ email: 'ravi@example.com', name: 'Ravi' })
    navigate('/matches/new', { replace: true })
  }

  return (
    <div className="min-h-[calc(100vh+140px)] py-4 md:py-6">
      <section className="grid gap-4 md:grid-cols-[1fr_380px] md:items-start">
        <Card className="border border-default-200 bg-content1 shadow-sm">
          <CardBody className="gap-5 p-5 md:p-6">
            <div>
              <Chip size="sm" variant="flat" className="w-fit">
                Overview
              </Chip>
              <h2 className="mt-2 text-3xl font-bold leading-tight tracking-tight md:text-4xl">
                Arranged Match Tracker for full-cycle profile decisions
              </h2>
              <p className="mt-3 text-default-600">
                Manage every profile from first biodata message to final outcome in one structured workspace. Track profile details,
                astrology data, family contacts, stage transitions, notes, and comment history without jumping across tools.
              </p>
              <p className="mt-2 text-default-600">
                The app is designed for high-volume workflows: quick card scanning, grouped detail pages, safe status updates, and
                form-first data entry with parse-assisted intake.
              </p>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              <div className="rounded-xl border border-default-200 bg-default-50 p-3 dark:bg-default-100/10">
                <p className="text-xs uppercase tracking-wide text-default-500">Profile Depth</p>
                <p className="mt-1 text-sm font-medium">Capture personal, astrology, family, contacts, and requirement fields.</p>
              </div>
              <div className="rounded-xl border border-default-200 bg-default-50 p-3 dark:bg-default-100/10">
                <p className="text-xs uppercase tracking-wide text-default-500">Execution Flow</p>
                <p className="mt-1 text-sm font-medium">Move profiles through stages with quick status controls and updates.</p>
              </div>
              <div className="rounded-xl border border-default-200 bg-default-50 p-3 dark:bg-default-100/10">
                <p className="text-xs uppercase tracking-wide text-default-500">Safety Layer</p>
                <p className="mt-1 text-sm font-medium">Typed delete confirmation, undo flows, and tracked comment edits.</p>
              </div>
            </div>

            <div className="grid gap-3 lg:grid-cols-[1.4fr_1fr]">
              <div className="rounded-2xl border border-default-200 p-2">
                <img
                  src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=1100&q=80"
                  alt="Arranged match profile preview"
                  className="h-56 w-full rounded-xl object-cover"
                />
              </div>

              <div className="grid gap-3">
                <div className="rounded-xl border border-default-200 p-3">
                  <p className="text-sm font-semibold">Matches Workspace</p>
                  <p className="mt-1 text-xs text-default-600">Search, filter, save views, and open any profile in one tap.</p>
                </div>
                <div className="rounded-xl border border-default-200 p-3">
                  <p className="text-sm font-semibold">Add + Parse Intake</p>
                  <p className="mt-1 text-xs text-default-600">Paste raw text, parse fields, verify, then save clean records.</p>
                </div>
                <div className="rounded-xl border border-default-200 p-3">
                  <p className="text-sm font-semibold">Detail + Comments</p>
                  <p className="mt-1 text-xs text-default-600">Use grouped details with an active comments panel for decisions.</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-default-200 p-4">
              <h3 className="text-sm font-semibold">What You Can Track</h3>
              <ul className="mt-2 space-y-1 text-sm text-default-600">
                <li>Full profile fields: name, caste/sub-caste, gothram, birth star, DOB/POB/TOB, education, job, salary.</li>
                <li>Family information: father/mother details, contacts, siblings, and custom requirements.</li>
                <li>Astro score highlighted on cards with color thresholds for faster shortlist decisions.</li>
                <li>Stage progression, tags, follow-up planning, activity timeline, and discussion comments.</li>
              </ul>
            </div>
          </CardBody>
        </Card>

        <Card className="border border-default-200 bg-content1 shadow-sm md:sticky md:top-24">
          <CardBody className="gap-4 p-5">
            <Chip size="sm" variant="flat" color="primary" className="w-fit">
              Access
            </Chip>

            <div>
              <h1 className="text-3xl font-bold tracking-tight">Arranged Match Tracker</h1>
              <p className="mt-2 text-default-600">Log in to continue, or create a new account with your astrology details.</p>
            </div>

            <div className="space-y-3">
              <Input
                placeholder="Email address"
                type="email"
                variant="bordered"
                aria-label="Email"
                value={loginEmail}
                onValueChange={setLoginEmail}
              />
              <Input
                placeholder="Password"
                type="password"
                variant="bordered"
                aria-label="Password"
                value={loginPassword}
                onValueChange={setLoginPassword}
              />
              <Button color="primary" fullWidth onPress={handleLogin} isDisabled={!loginEmail.trim() || !loginPassword.trim()}>
                Log In
              </Button>
              <Button as={Link} to="/signup" variant="flat" color="primary" fullWidth>
                Create Account
              </Button>
            </div>

            <Button color="primary" variant="light" onPress={useDemoAccess}>
              Continue with demo account
            </Button>
          </CardBody>
        </Card>
      </section>
    </div>
  )
}
