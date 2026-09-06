import { useNavigate } from 'react-router-dom'
import { Button, Card, CardBody, CardHeader, Chip } from '@nextui-org/react'
import { useAuth } from '../store/auth-store'
import { useThemeMode } from '../store/theme-store'

const themeOptions = [
  { key: 'system', label: 'System' },
  { key: 'light', label: 'Light' },
  { key: 'dark', label: 'Dark' },
]

export function SettingsPage() {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const { themeMode, resolvedTheme, setThemeMode } = useThemeMode()

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="section-title">Settings</h1>
          <p className="text-sm text-default-600">Manage app appearance and account session controls.</p>
        </div>
        <Button variant="flat" onPress={() => navigate('/matches')}>
          Back to Matches
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.65fr_1fr]">
        <Card className="border border-default-200 bg-content1 shadow-sm">
          <CardHeader className="flex items-start justify-between gap-3 pb-2">
            <div>
              <p className="text-base font-semibold">Appearance</p>
              <p className="text-sm text-default-600">Choose the visual theme for all pages.</p>
            </div>
            <Chip color="primary" variant="flat" size="sm">
              {`Current: ${resolvedTheme === 'dark' ? 'Dark' : 'Light'}`}
            </Chip>
          </CardHeader>
          <CardBody className="space-y-3 pt-1">
            <div className="grid gap-2 sm:grid-cols-3">
              {themeOptions.map((option) => (
                <Button
                  key={option.key}
                  variant={themeMode === option.key ? 'solid' : 'flat'}
                  color={themeMode === option.key ? 'primary' : 'default'}
                  onPress={() => setThemeMode(option.key)}
                  className="justify-start text-left font-medium"
                >
                  {option.label}
                </Button>
              ))}
            </div>
            <div className="rounded-lg border border-default-200 bg-default-50/50 p-3 text-xs text-default-600">
              `System` follows your device preference. `Light` and `Dark` force a fixed theme.
            </div>
          </CardBody>
        </Card>

        <Card className="border border-default-200 bg-content1 shadow-sm">
          <CardHeader className="pb-2">
            <div>
              <p className="text-base font-semibold text-danger">Session</p>
              <p className="text-sm text-default-600">Sign out from this device.</p>
            </div>
          </CardHeader>
          <CardBody className="space-y-3 pt-1">
            <div className="rounded-lg border border-danger-200 bg-danger-50/40 p-3 text-xs text-danger-700">
              Logging out will end your current session and return you to the login page.
            </div>
            <Button
              color="danger"
              variant="solid"
              className="w-full sm:w-auto"
              onPress={() => {
                logout()
                navigate('/', { replace: true })
              }}
            >
              Logout
            </Button>
          </CardBody>
        </Card>
      </div>
    </section>
  )
}
