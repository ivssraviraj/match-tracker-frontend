import { Link } from 'react-router-dom'

const footerLinks = [
  { to: '/help-faqs', label: 'Help / FAQs' },
  { to: '/about-developer', label: 'About Developer' },
  { to: '/reviews', label: 'Review' },
  { to: '/suggest-enhancements', label: 'Suggest Enhancements' },
]

export function AppFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-auto border-t border-default-200/80 bg-content1/70 backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-4 text-sm text-default-600 md:flex-row md:items-center md:justify-between">
        <nav className="flex flex-wrap gap-x-4 gap-y-2">
          {footerLinks.map((item) => (
            <Link key={item.to} to={item.to} className="transition-colors hover:text-primary">
              {item.label}
            </Link>
          ))}
        </nav>
        <p>Copyright © {year} Arranged Match Tracker. All rights reserved.</p>
      </div>
    </footer>
  )
}
