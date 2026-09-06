import { Button, Dropdown, DropdownItem, DropdownMenu, DropdownTrigger } from '@nextui-org/react'
import { useThemeMode } from '../store/theme-store'

const themeLabels = {
  system: 'System',
  light: 'Light',
  dark: 'Dark',
}

export function ThemeModeSwitcher() {
  const { themeMode, setThemeMode } = useThemeMode()

  return (
    <Dropdown placement="bottom-end">
      <DropdownTrigger>
        <Button variant="flat" size="sm" className="min-w-28">
          Theme: {themeLabels[themeMode]}
        </Button>
      </DropdownTrigger>
      <DropdownMenu
        aria-label="Theme mode"
        disallowEmptySelection
        selectionMode="single"
        selectedKeys={[themeMode]}
        onAction={(key) => setThemeMode(String(key))}
      >
        <DropdownItem key="system">System Default</DropdownItem>
        <DropdownItem key="light">Light</DropdownItem>
        <DropdownItem key="dark">Dark</DropdownItem>
      </DropdownMenu>
    </Dropdown>
  )
}
