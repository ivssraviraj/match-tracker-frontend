import { Button } from '@nextui-org/react'
import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <section className="rounded-xl border border-default-200 bg-content1 p-8 text-center">
      <h1 className="text-xl font-semibold">Page not found</h1>
      <p className="mt-2 text-sm text-default-600">The page you requested does not exist.</p>
      <Button as={Link} to="/matches" color="primary" className="mt-4">
        Go to Matches
      </Button>
    </section>
  )
}
