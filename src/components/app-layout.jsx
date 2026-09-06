import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Avatar,
  Button,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
} from '@nextui-org/react'
import { AppFooter } from './app-footer'
import { useAuth } from '../store/auth-store'

function getUserInitials(name, email) {
  const source = String(name || '').trim() || String(email || '').trim() || 'User'
  const words = source.split(/\s+/).filter(Boolean)

  if (words.length >= 2) {
    return `${words[0][0] || ''}${words[1][0] || ''}`.toUpperCase()
  }

  if (source.includes('@')) {
    const left = source.split('@')[0]
    return left.slice(0, 2).toUpperCase() || 'US'
  }

  return source.slice(0, 2).toUpperCase() || 'US'
}

export function AppLayout({ children }) {
  const { isAuthenticated, name, email, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const pathname = location.pathname
  const showHeader = true

  const primaryNavItems = [
    { href: '/matches/new', label: 'Add Match' },
    { href: '/matches', label: 'Matches' },
    { href: '/screens', label: 'Screens' },
  ]
  const moreNavItems = [
    { href: '/help-faqs', label: 'Help / FAQs' },
    { href: '/reviews', label: 'Reviews' },
    { href: '/suggest-enhancements', label: 'Enhancements' },
    { href: '/about-developer', label: 'About Developer' },
  ]
  const publicNavItems = [
    { href: '/', label: 'Log In' },
    { href: '/signup', label: 'Sign Up' },
  ]

  const isActive = (href) => {
    if (href === '/signup') {
      return pathname === '/signup'
    }

    if (href === '/') {
      return pathname === '/'
    }

    if (pathname === '/matches/new') {
      return href === '/matches/new'
    }

    if (href === '/matches') {
      return pathname === '/matches' || /^\/matches\/[^/]+$/.test(pathname) || /^\/matches\/[^/]+\/edit$/.test(pathname)
    }

    return pathname === href
  }

  const isMoreActive = moreNavItems.some((item) => isActive(item.href))
  const isAccountActive = pathname === '/profile' || pathname === '/settings'
  const initials = getUserInitials(name, email)

  return (
    <div className="app-shell flex min-h-screen flex-col">
      {showHeader ? (
        <Navbar
          maxWidth="xl"
          className="nav-main border-b border-default-200/70"
          isBordered
          height="5rem"
        >
          <NavbarBrand>
            <Link
              to={isAuthenticated ? '/matches/new' : '/'}
              aria-label="Go to home"
              className="nav-brand group inline-flex items-center gap-3 rounded-xl px-2 py-1"
            >
              <span className="relative inline-flex">
                <span className="absolute -inset-1 rounded-xl bg-primary/20 opacity-0 blur-sm transition-opacity group-hover:opacity-100" />
                <img
                  src="/om.svg"
                  alt="Om"
                  className="relative h-9 w-9 rounded-xl border border-default-200 bg-default-100 p-1 shadow-sm"
                />
              </span>
              <span className="hidden sm:flex flex-col leading-tight">
                <span className="text-[1.06rem] font-semibold tracking-tight text-default-700">Arranged Match Tracker</span>
                <span className="text-[12px] text-default-500">{isAuthenticated ? 'Match Workspace' : 'Profile-first Match Tracking'}</span>
              </span>
            </Link>
          </NavbarBrand>

          {isAuthenticated ? (
            <NavbarContent justify="end" className="nav-actions flex gap-2 overflow-x-auto px-1">
              {primaryNavItems.map((item) => {
                const active = isActive(item.href)
                return (
                  <NavbarItem key={item.href} isActive={active}>
                    <Button
                      as={Link}
                      to={item.href}
                      size="md"
                      radius="full"
                      variant="light"
                      className={`nav-chip ${active ? 'nav-chip--active' : 'nav-chip--idle'}`}
                    >
                      {item.label}
                    </Button>
                  </NavbarItem>
                )
              })}

              <NavbarItem isActive={isMoreActive}>
                <Dropdown placement="bottom-end">
                  <DropdownTrigger>
                    <Button
                      size="md"
                      radius="full"
                      variant="light"
                      className={`nav-chip ${isMoreActive ? 'nav-chip--active' : 'nav-chip--idle'}`}
                    >
                      More
                    </Button>
                  </DropdownTrigger>
                  <DropdownMenu
                    aria-label="More pages"
                    onAction={(key) => navigate(String(key))}
                    selectedKeys={new Set(isMoreActive ? [pathname] : [])}
                    selectionMode="single"
                  >
                    {moreNavItems.map((item) => (
                      <DropdownItem key={item.href}>{item.label}</DropdownItem>
                    ))}
                  </DropdownMenu>
                </Dropdown>
              </NavbarItem>

              <NavbarItem isActive={isAccountActive}>
                <Dropdown placement="bottom-end">
                  <DropdownTrigger>
                    <Button
                      isIconOnly
                      size="md"
                      radius="full"
                      variant="light"
                      className={`nav-avatar-trigger ${isAccountActive ? 'nav-avatar-trigger--active' : ''}`}
                    >
                      <Avatar name={initials} size="sm" className="h-8 w-8 text-sm font-semibold" />
                    </Button>
                  </DropdownTrigger>
                  <DropdownMenu
                    aria-label="Profile menu"
                    onAction={(key) => {
                      if (key === 'logout') {
                        logout()
                        navigate('/', { replace: true })
                        return
                      }
                      navigate(String(key))
                    }}
                    selectedKeys={new Set(['/profile', '/settings'].includes(pathname) ? [pathname] : [])}
                    selectionMode="single"
                  >
                    <DropdownItem key="/profile">Profile</DropdownItem>
                    <DropdownItem key="/settings">Settings</DropdownItem>
                    <DropdownItem key="logout" className="text-danger" color="danger">
                      Logout
                    </DropdownItem>
                  </DropdownMenu>
                </Dropdown>
              </NavbarItem>
            </NavbarContent>
          ) : (
            <NavbarContent justify="end" className="nav-actions gap-2">
              {publicNavItems.map((item) => {
                const active = isActive(item.href)
                return (
                  <NavbarItem key={item.href} isActive={active}>
                    <Button
                      as={Link}
                      to={item.href}
                      size="md"
                      radius="full"
                      variant="light"
                      className={`nav-chip ${active ? 'nav-chip--active' : 'nav-chip--idle'}`}
                    >
                      {item.label}
                    </Button>
                  </NavbarItem>
                )
              })}
            </NavbarContent>
          )}
        </Navbar>
      ) : null}
      <main className="page-wrap flex-1 w-full">{children}</main>
      <AppFooter />
    </div>
  )
}
