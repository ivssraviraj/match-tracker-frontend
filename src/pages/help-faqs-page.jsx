import { Accordion, AccordionItem, Card, CardBody, CardHeader, Chip } from '@nextui-org/react'

const processSteps = [
  {
    title: '1) Start With Profile',
    points: [
      'Open Profile from the avatar menu and fill your date, place, and time of birth.',
      'These three fields are required for accurate Astro Score on every match card.',
      'Save profile before adding or updating matches.',
    ],
  },
  {
    title: '2) Add Match',
    points: [
      'Go to Add Match and use Parse first if you have biodata/WhatsApp text.',
      'Use step flow to complete Personal, Astrology, Family, Other, Pictures, then Review.',
      'Submit only after reviewing extracted fields and images.',
    ],
  },
  {
    title: '3) Manage Filters In Screens',
    points: [
      'Open Screens to configure query, sorting, and attribute filters.',
      'Click Add Filter on any attribute and choose method + values.',
      'Save named views for repeat usage and apply them back to Matches.',
    ],
  },
  {
    title: '4) Work From Matches',
    points: [
      'Matches page shows card results based on active screen filters.',
      'Open any card to view full details, comments, and activity.',
      'Use Set Status directly from cards or detail page to move workflow.',
    ],
  },
  {
    title: '5) Review And Decide',
    points: [
      'Use comments for discussion notes and timeline for status context.',
      'Use Astro Score with stage + tags to shortlist or hold profiles.',
      'Delete only when needed; undo is available immediately after delete.',
    ],
  },
]

const faqItems = [
  {
    key: 'faq-1',
    question: 'How is Astro Score calculated?',
    answer:
      'Astro Score is calculated from your profile birth fields (DOB/POB/TOB) and the match birth fields. Score is calculated on create and on update when birth fields change.',
  },
  {
    key: 'faq-2',
    question: 'Why do I see default Astro Score?',
    answer:
      'If required birth fields are missing, default score is shown. Complete your Profile birth details and each match birth details, then update the match to recalculate.',
  },
  {
    key: 'faq-3',
    question: 'Where should I configure filters and saved views?',
    answer:
      'Use Screens page. It is the central place for attribute filters, sorting, and saving named views. Matches page consumes the active screen configuration.',
  },
  {
    key: 'faq-4',
    question: 'Can I add match details manually without parse?',
    answer:
      'Yes. In Add Match, choose Add Match Manually and continue through stage flow. Parse is optional.',
  },
  {
    key: 'faq-5',
    question: 'What is the best way to use tags and stages?',
    answer:
      'Use stage for lifecycle state (NEW, CONTACTED, UNDER_REVIEW, etc.) and tags for cross-cut labels like City, Priority, Follow-up, or Family Notes.',
  },
  {
    key: 'faq-6',
    question: 'Is delete permanent?',
    answer:
      'Delete supports a short undo window from Matches. Use delete only when a profile should not remain in active tracking.',
  },
]

const bestPractices = [
  'Fill profile birth details before adding matches.',
  'Keep stage updated after every call/meeting.',
  'Use Screens saved views for daily shortlist workflows.',
  'Add comments for every major update to keep decision history clear.',
  'Upload at least one clear image for faster card scanning.',
]

export function HelpFaqsPage() {
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="section-title">Help / FAQs</h1>
          <p className="text-sm text-default-600">Complete usage guide to get the most out of Arranged Match Tracker.</p>
        </div>
        <Chip color="primary" variant="flat">
          User Guide
        </Chip>
      </div>

      <Card className="border border-default-200 bg-content1 shadow-sm">
        <CardHeader className="pb-1 text-base font-semibold">Process Flow</CardHeader>
        <CardBody className="space-y-3">
          {processSteps.map((step) => (
            <div key={step.title} className="rounded-lg border border-default-200 bg-default-50/40 p-3">
              <p className="text-sm font-semibold">{step.title}</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-default-700">
                {step.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          ))}
        </CardBody>
      </Card>

      <Card className="border border-default-200 bg-content1 shadow-sm">
        <CardHeader className="pb-1 text-base font-semibold">Best Practices</CardHeader>
        <CardBody>
          <ul className="list-disc space-y-1 pl-5 text-sm text-default-700">
            {bestPractices.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </CardBody>
      </Card>

      <Card className="border border-default-200 bg-content1 shadow-sm">
        <CardHeader className="pb-1 text-base font-semibold">Frequently Asked Questions</CardHeader>
        <CardBody>
          <Accordion variant="splitted">
            {faqItems.map((item) => (
              <AccordionItem key={item.key} aria-label={item.question} title={item.question}>
                <p className="text-sm text-default-700">{item.answer}</p>
              </AccordionItem>
            ))}
          </Accordion>
        </CardBody>
      </Card>
    </section>
  )
}
