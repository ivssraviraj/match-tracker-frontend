import { Avatar, Card, CardBody, CardHeader, Chip } from '@nextui-org/react'

export function AboutDeveloperPage() {
  return (
    <section className="space-y-4">
      <h1 className="section-title">About Developer</h1>

      <Card className="border border-default-200 bg-content1">
        <CardHeader className="items-start gap-4">
          <Avatar name="R" size="lg" className="bg-primary text-white" />
          <div>
            <p className="text-xl font-semibold">Raviraj</p>
            <p className="text-sm text-default-600">Software Engineer</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Chip size="sm" variant="flat">
                Frontend
              </Chip>
              <Chip size="sm" variant="flat">
                Backend
              </Chip>
              <Chip size="sm" variant="flat">
                Product Thinking
              </Chip>
            </div>
          </div>
        </CardHeader>
        <CardBody className="pt-0 text-sm text-default-700">
          <p>
            I&apos;m Raviraj, a software engineer focused on building practical, clean products with strong UX and
            reliable architecture.
          </p>
          <p className="mt-2">
            This app is designed to make arranged match tracking structured, safe, and easy to use on both desktop and
            mobile.
          </p>
        </CardBody>
      </Card>
    </section>
  )
}
