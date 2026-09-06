import { Button, Card, CardBody, Chip, Dropdown, DropdownItem, DropdownMenu, DropdownTrigger } from '@nextui-org/react'
import { formatDisplayName, stageOptions } from '../utils/profile-fields'

function highlightText(text, searchTerm) {
  const value = String(text || '')
  const term = String(searchTerm || '').trim()

  if (!term) return value || 'Not set'

  const lowerValue = value.toLowerCase()
  const lowerTerm = term.toLowerCase()
  const start = lowerValue.indexOf(lowerTerm)

  if (start === -1) return value || 'Not set'

  const end = start + term.length

  return (
    <>
      {value.slice(0, start)}
      <mark className="rounded bg-primary-100 px-0.5 text-inherit dark:bg-primary-900/40">
        {value.slice(start, end)}
      </mark>
      {value.slice(end)}
    </>
  )
}

function horoscopeText(profile) {
  if (profile.horoscopeState === 'pending') {
    return 'Calculating...'
  }

  if (typeof profile.horoscopeScore === 'number') {
    return `${profile.horoscopeScore}/${profile.horoscopeScale || 36}`
  }

  if (profile.horoscopeState === 'error') {
    return 'Failed to calculate'
  }

  return 'Not available'
}

function horoscopeButtonStyle(profile) {
  if (profile.horoscopeState === 'pending') {
    return { color: 'default', variant: 'flat' }
  }

  if (typeof profile.horoscopeScore !== 'number') {
    return { color: 'default', variant: 'flat' }
  }

  if (profile.horoscopeScore < 18) {
    return { color: 'danger', variant: 'solid' }
  }

  if (profile.horoscopeScore >= 18) {
    return { color: 'success', variant: 'solid' }
  }

  return { color: 'default', variant: 'flat' }
}

export function MatchCard({ profile, onOpen, onSetStatus, searchTerm }) {
  const horoscopeStyle = horoscopeButtonStyle(profile)

  return (
    <Card
      isPressable
      onPress={() => onOpen(profile.id)}
      className="h-full cursor-pointer border border-default-200/70 shadow-sm transition hover:shadow-md"
      radius="md"
    >
      <CardBody className="grid gap-3 md:grid-cols-[1fr_180px]">
        <div className="space-y-2 text-sm text-default-700">
          <h3 className="text-lg font-bold leading-tight">{highlightText(formatDisplayName(profile), searchTerm)}</h3>
          <p>
            <span className="font-medium">Job:</span> {highlightText(profile.job || 'Not set', searchTerm)}
          </p>
          <p>
            <span className="font-medium">Place:</span> {highlightText(profile.pob || 'Not set', searchTerm)}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              radius="full"
              color={horoscopeStyle.color}
              variant={horoscopeStyle.variant}
              className="pointer-events-none font-semibold"
            >
              Astro Score: {horoscopeText(profile)}
            </Button>
            <Chip size="sm" color="primary" variant="flat">
              {profile.stage}
            </Chip>
          </div>
          <div className="flex flex-wrap gap-2">
            {profile.tags.slice(0, 3).map((tag) => (
              <Chip key={tag} size="sm" variant="flat">
                {tag}
              </Chip>
            ))}
          </div>
        </div>

        <div className="flex h-full min-h-[220px] flex-col items-end gap-2">
          <div className="w-full flex-1">
            {profile.thumbnails.length > 0 ? (
              profile.thumbnails.slice(0, 1).map((img, idx) => (
                <img
                  key={`${profile.id}-thumb-${idx}`}
                  src={img}
                  alt={`${formatDisplayName(profile)} thumbnail ${idx + 1}`}
                  className="h-full min-h-[170px] w-full rounded-md border border-default-200 object-cover"
                />
              ))
            ) : (
              <div className="flex h-full min-h-[170px] w-full items-center justify-center rounded-md border border-dashed border-default-300 text-xs text-default-500">
                No image
              </div>
            )}
          </div>

          <div
            className="flex w-full justify-end"
            onClick={(event) => event.stopPropagation()}
            onMouseDown={(event) => event.stopPropagation()}
            onKeyDown={(event) => event.stopPropagation()}
          >
            <Dropdown>
              <DropdownTrigger>
                <Button size="sm" variant="solid" color="primary" className="font-medium">
                  Set Status
                </Button>
              </DropdownTrigger>
              <DropdownMenu aria-label="Set status" onAction={(key) => onSetStatus(profile.id, String(key))}>
                {stageOptions.map((stage) => (
                  <DropdownItem key={stage}>{stage}</DropdownItem>
                ))}
              </DropdownMenu>
            </Dropdown>
          </div>
        </div>
      </CardBody>
    </Card>
  )
}
