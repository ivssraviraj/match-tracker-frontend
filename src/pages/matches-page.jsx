import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Button,
  Chip,
  Input,
  Select,
  SelectItem,
  Skeleton,
} from '@nextui-org/react'
import { MatchCard } from '../components/match-card'
import { useMatchStore } from '../store/match-store'
import { activeScreenStorageKey } from '../utils/screens-storage'
import { stageOptions } from '../utils/profile-fields'

const setValueFilterDefinitions = [
  { key: 'stage', label: 'Status / Stage' },
  { key: 'caste', label: 'Caste' },
  { key: 'subCaste', label: 'Sub-caste' },
  { key: 'gothram', label: 'Gothram' },
  { key: 'birthStar', label: 'Birth Star' },
  { key: 'skinColor', label: 'Skin Color' },
  { key: 'education', label: 'Education' },
  { key: 'job', label: 'Job' },
  { key: 'habits', label: 'Habits' },
  { key: 'tags', label: 'Tags' },
  { key: 'photoState', label: 'Photo State' },
  { key: 'nextActionState', label: 'Next Action State' },
]

const setValueDefaults = Object.fromEntries(setValueFilterDefinitions.map((item) => [item.key, []]))

const photoStateOptions = [
  { key: 'WITH_PHOTOS', label: 'With photos' },
  { key: 'NO_PHOTOS', label: 'No photos' },
]

const nextActionStateOptions = [
  { key: 'SCHEDULED', label: 'Scheduled' },
  { key: 'NONE', label: 'Not set' },
  { key: 'OVERDUE', label: 'Overdue' },
  { key: 'NEXT_7_DAYS', label: 'Next 7 days' },
]

const freeFieldDefinitions = [
  { key: 'name', label: 'Name', type: 'text' },
  { key: 'surname', label: 'Surname', type: 'text' },
  { key: 'pob', label: 'Place of Birth', type: 'text' },
  { key: 'tob', label: 'Time of Birth', type: 'text' },
  { key: 'height', label: 'Height', type: 'text' },
  { key: 'salary', label: 'Salary (LPA)', type: 'number' },
  { key: 'dob', label: 'Date of Birth', type: 'date' },
  { key: 'nextActionDate', label: 'Next Action Date', type: 'date' },
  { key: 'lastUpdated', label: 'Last Updated', type: 'date' },
  { key: 'father', label: 'Father Details', type: 'text' },
  { key: 'mother', label: 'Mother Details', type: 'text' },
  { key: 'siblings', label: 'Siblings', type: 'text' },
  { key: 'contactM', label: 'Mother Contact', type: 'text' },
  { key: 'contactF', label: 'Father Contact', type: 'text' },
  { key: 'notes', label: 'Notes', type: 'text' },
  { key: 'requirements', label: 'Requirements', type: 'text' },
]

const freeFieldByKey = Object.fromEntries(freeFieldDefinitions.map((item) => [item.key, item]))

const ruleOperatorByType = {
  text: [
    { key: 'contains', label: 'Contains' },
    { key: 'starts_with', label: 'Starts with' },
    { key: 'equals', label: 'Equals' },
    { key: 'not_contains', label: 'Does not contain' },
    { key: 'is_empty', label: 'Is empty' },
    { key: 'is_not_empty', label: 'Is not empty' },
  ],
  number: [
    { key: 'eq', label: 'Equals' },
    { key: 'gt', label: 'Greater than' },
    { key: 'gte', label: 'Greater than or equal' },
    { key: 'lt', label: 'Less than' },
    { key: 'lte', label: 'Less than or equal' },
    { key: 'between', label: 'Between' },
    { key: 'is_empty', label: 'Is empty' },
    { key: 'is_not_empty', label: 'Is not empty' },
  ],
  date: [
    { key: 'on', label: 'On date' },
    { key: 'before', label: 'Before' },
    { key: 'after', label: 'After' },
    { key: 'between', label: 'Between' },
    { key: 'is_empty', label: 'Is empty' },
    { key: 'is_not_empty', label: 'Is not empty' },
  ],
}

const sortFieldOptions = freeFieldDefinitions.filter((item) => !['notes', 'requirements'].includes(item.key))

function formatEnumLabel(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

function toArrayFromSelection(keys, allOptions = []) {
  if (keys === 'all') {
    return allOptions.map((item) => item.key)
  }

  return Array.from(keys).map((item) => String(item))
}

function normalizeNumber(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null
  }

  if (!value) {
    return null
  }

  const match = String(value)
    .replace(/,/g, '')
    .match(/-?\d+(\.\d+)?/)

  if (!match) {
    return null
  }

  const parsed = Number(match[0])
  return Number.isFinite(parsed) ? parsed : null
}

function normalizeDate(value) {
  if (!value) {
    return null
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return null
  }

  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
}

function isOverdue(value) {
  if (!value) return false
  const now = new Date()
  const date = new Date(value)
  return date.getTime() < now.getTime()
}

function isWithinNext7Days(value) {
  if (!value) return false

  const now = new Date()
  const date = new Date(value)
  const diffDays = (date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)

  return diffDays >= 0 && diffDays <= 7
}

function getNextActionState(value) {
  if (!value) return 'NONE'
  if (isOverdue(value)) return 'OVERDUE'
  if (isWithinNext7Days(value)) return 'NEXT_7_DAYS'

  return 'SCHEDULED'
}

function getSetValue(profile, key) {
  switch (key) {
    case 'stage':
      return profile.stage || ''
    case 'caste':
      return profile.caste || ''
    case 'subCaste':
      return profile.subCaste || ''
    case 'gothram':
      return profile.gothram || ''
    case 'birthStar':
      return profile.birthStar || ''
    case 'skinColor':
      return profile.skinColor || ''
    case 'education':
      return profile.education || ''
    case 'job':
      return profile.job || ''
    case 'habits':
      return profile.habits || ''
    case 'tags':
      return profile.tags || []
    case 'photoState':
      return (profile.thumbnails || []).length > 0 ? 'WITH_PHOTOS' : 'NO_PHOTOS'
    case 'nextActionState':
      return getNextActionState(profile.nextActionDate)
    default:
      return ''
  }
}

function getFreeFieldValue(profile, fieldKey) {
  switch (fieldKey) {
    case 'salary':
      return normalizeNumber(profile.salary)
    case 'lastUpdated':
      return profile.lastUpdated
    default:
      return profile[fieldKey]
  }
}

function normalizeSetValueFilters(value) {
  const base = { ...setValueDefaults }

  if (!value || typeof value !== 'object') {
    return base
  }

  for (const key of Object.keys(base)) {
    const candidate = value[key]
    if (Array.isArray(candidate)) {
      base[key] = candidate.map((item) => String(item)).filter(Boolean)
    }
  }

  return base
}

function normalizeRule(rule) {
  if (!rule || typeof rule !== 'object') {
    return null
  }

  const field = freeFieldByKey[rule.field] ? rule.field : 'name'
  const definition = freeFieldByKey[field]
  const availableOperators = (ruleOperatorByType[definition.type] || []).map((item) => item.key)
  const operator = availableOperators.includes(rule.operator) ? rule.operator : availableOperators[0]

  return {
    id: typeof rule.id === 'string' ? rule.id : crypto.randomUUID(),
    field,
    operator,
    value: typeof rule.value === 'string' ? rule.value : String(rule.value || ''),
    valueTo: typeof rule.valueTo === 'string' ? rule.valueTo : String(rule.valueTo || ''),
  }
}

function normalizeRules(value) {
  if (!Array.isArray(value)) {
    return []
  }

  return value
    .map((item) => normalizeRule(item))
    .filter(Boolean)
}

function isRuleActive(rule) {
  if (!rule) {
    return false
  }

  if (['is_empty', 'is_not_empty'].includes(rule.operator)) {
    return true
  }

  if (rule.operator === 'between') {
    return Boolean(rule.value?.trim() && rule.valueTo?.trim())
  }

  return Boolean(rule.value?.trim())
}

function evaluateRule(profile, rule) {
  const definition = freeFieldByKey[rule.field]

  if (!definition) {
    return true
  }

  if (!isRuleActive(rule)) {
    return true
  }

  const rawValue = getFreeFieldValue(profile, definition.key)

  if (definition.type === 'text') {
    const normalizedField = String(rawValue || '').trim().toLowerCase()
    const normalizedInput = String(rule.value || '').trim().toLowerCase()

    switch (rule.operator) {
      case 'contains':
        return normalizedField.includes(normalizedInput)
      case 'starts_with':
        return normalizedField.startsWith(normalizedInput)
      case 'equals':
        return normalizedField === normalizedInput
      case 'not_contains':
        return !normalizedField.includes(normalizedInput)
      case 'is_empty':
        return normalizedField.length === 0
      case 'is_not_empty':
        return normalizedField.length > 0
      default:
        return true
    }
  }

  if (definition.type === 'number') {
    const normalizedField = normalizeNumber(rawValue)

    if (rule.operator === 'is_empty') {
      return normalizedField === null
    }

    if (rule.operator === 'is_not_empty') {
      return normalizedField !== null
    }

    if (normalizedField === null) {
      return false
    }

    const normalizedInput = normalizeNumber(rule.value)
    const normalizedInputTo = normalizeNumber(rule.valueTo)

    switch (rule.operator) {
      case 'eq':
        return normalizedInput !== null ? normalizedField === normalizedInput : true
      case 'gt':
        return normalizedInput !== null ? normalizedField > normalizedInput : true
      case 'gte':
        return normalizedInput !== null ? normalizedField >= normalizedInput : true
      case 'lt':
        return normalizedInput !== null ? normalizedField < normalizedInput : true
      case 'lte':
        return normalizedInput !== null ? normalizedField <= normalizedInput : true
      case 'between': {
        if (normalizedInput === null || normalizedInputTo === null) {
          return true
        }
        const min = Math.min(normalizedInput, normalizedInputTo)
        const max = Math.max(normalizedInput, normalizedInputTo)
        return normalizedField >= min && normalizedField <= max
      }
      default:
        return true
    }
  }

  const normalizedField = normalizeDate(rawValue)

  if (rule.operator === 'is_empty') {
    return normalizedField === null
  }

  if (rule.operator === 'is_not_empty') {
    return normalizedField !== null
  }

  if (normalizedField === null) {
    return false
  }

  const normalizedInput = normalizeDate(rule.value)
  const normalizedInputTo = normalizeDate(rule.valueTo)

  switch (rule.operator) {
    case 'on':
      return normalizedInput !== null ? normalizedField === normalizedInput : true
    case 'before':
      return normalizedInput !== null ? normalizedField < normalizedInput : true
    case 'after':
      return normalizedInput !== null ? normalizedField > normalizedInput : true
    case 'between': {
      if (normalizedInput === null || normalizedInputTo === null) {
        return true
      }
      const min = Math.min(normalizedInput, normalizedInputTo)
      const max = Math.max(normalizedInput, normalizedInputTo)
      return normalizedField >= min && normalizedField <= max
    }
    default:
      return true
  }
}

function compareValues(a, b, fieldType, sortOrder) {
  const direction = sortOrder === 'asc' ? 1 : -1

  if (fieldType === 'number') {
    const safeA = normalizeNumber(a) ?? Number.POSITIVE_INFINITY
    const safeB = normalizeNumber(b) ?? Number.POSITIVE_INFINITY
    return (safeA - safeB) * direction
  }

  if (fieldType === 'date') {
    const safeA = normalizeDate(a) ?? Number.POSITIVE_INFINITY
    const safeB = normalizeDate(b) ?? Number.POSITIVE_INFINITY
    return (safeA - safeB) * direction
  }

  return String(a || '').localeCompare(String(b || ''), undefined, { sensitivity: 'base' }) * direction
}

function cloneSetValueFilters(filters) {
  return Object.fromEntries(Object.entries(filters).map(([key, value]) => [key, [...value]]))
}

function describeRule(rule) {
  const field = freeFieldByKey[rule.field]

  if (!field) {
    return 'Rule'
  }

  const operatorLabel = (ruleOperatorByType[field.type] || []).find((item) => item.key === rule.operator)?.label || rule.operator

  if (rule.operator === 'between') {
    return `${field.label} ${operatorLabel} ${rule.value} - ${rule.valueTo}`
  }

  if (['is_empty', 'is_not_empty'].includes(rule.operator)) {
    return `${field.label} ${operatorLabel}`
  }

  return `${field.label} ${operatorLabel} ${rule.value}`
}

function readActiveScreenDraft() {
  const defaults = {
    query: '',
    setValueFilters: cloneSetValueFilters(setValueDefaults),
    freeRules: [],
    sortField: 'lastUpdated',
    sortOrder: 'desc',
  }

  if (typeof window === 'undefined') {
    return defaults
  }

  try {
    const raw = localStorage.getItem(activeScreenStorageKey)

    if (!raw) {
      return defaults
    }

    const parsed = JSON.parse(raw)

    if (!parsed || typeof parsed !== 'object') {
      return defaults
    }

    return {
      query: typeof parsed.query === 'string' ? parsed.query : '',
      setValueFilters: normalizeSetValueFilters(parsed.setValueFilters),
      freeRules: normalizeRules(parsed.freeRules),
      sortField: freeFieldByKey[parsed.sortField] ? parsed.sortField : 'lastUpdated',
      sortOrder: parsed.sortOrder === 'asc' ? 'asc' : 'desc',
    }
  } catch {
    return defaults
  }
}

export function MatchesPage() {
  const navigate = useNavigate()
  const { matches, pendingDelete, undoDelete, updateMatch } = useMatchStore()
  const initialDraft = useMemo(() => readActiveScreenDraft(), [])

  const [query, setQuery] = useState(initialDraft.query)
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [setValueFilters, setSetValueFilters] = useState(initialDraft.setValueFilters)
  const [freeRules, setFreeRules] = useState(initialDraft.freeRules)
  const [sortField, setSortField] = useState(initialDraft.sortField)
  const [sortOrder, setSortOrder] = useState(initialDraft.sortOrder)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [showFilters, setShowFilters] = useState(false)

  const setValueOptions = useMemo(() => {
    const options = {}

    for (const item of setValueFilterDefinitions) {
      if (item.key === 'stage') {
        options[item.key] = stageOptions.map((stage) => ({ key: stage, label: formatEnumLabel(stage) }))
        continue
      }

      if (item.key === 'photoState') {
        options[item.key] = photoStateOptions
        continue
      }

      if (item.key === 'nextActionState') {
        options[item.key] = nextActionStateOptions
        continue
      }

      if (item.key === 'tags') {
        const tags = [...new Set(matches.flatMap((profile) => profile.tags || []).filter(Boolean))]
          .sort((a, b) => a.localeCompare(b))
          .map((tag) => ({ key: tag, label: tag }))

        options[item.key] = tags
        continue
      }

      const values = [...new Set(matches.map((profile) => String(getSetValue(profile, item.key) || '').trim()).filter(Boolean))]
        .sort((a, b) => a.localeCompare(b))
        .map((value) => ({ key: value, label: value }))

      options[item.key] = values
    }

    return options
  }, [matches])

  const saveDraft = useMemo(
    () => ({
      query,
      setValueFilters: cloneSetValueFilters(setValueFilters),
      freeRules: freeRules.map((rule) => ({ ...rule })),
      sortField,
      sortOrder,
    }),
    [query, setValueFilters, freeRules, sortField, sortOrder],
  )

  const activeSortField = freeFieldByKey[sortField] || freeFieldByKey.lastUpdated

  const sortDirectionOptions =
    activeSortField.type === 'text'
      ? [
          { key: 'asc', label: 'A-Z' },
          { key: 'desc', label: 'Z-A' },
        ]
      : [
          { key: 'asc', label: 'Ascending' },
          { key: 'desc', label: 'Descending' },
        ]

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim().toLowerCase()), 300)
    return () => clearTimeout(timer)
  }, [query])

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    localStorage.setItem(activeScreenStorageKey, JSON.stringify(saveDraft))
  }, [saveDraft])

  useEffect(() => {
    const timer = setTimeout(() => {
      setError('')
      setIsLoading(false)
    }, 500)

    return () => clearTimeout(timer)
  }, [])

  const filtered = useMemo(() => {
    let result = [...matches]

    if (debouncedQuery) {
      result = result.filter((item) => {
        const searchableText = `${item.name} ${item.surname} ${item.caste} ${item.subCaste} ${item.job} ${item.notes} ${(item.tags || []).join(' ')}`
        return searchableText.toLowerCase().includes(debouncedQuery)
      })
    }

    result = result.filter((profile) => {
      for (const definition of setValueFilterDefinitions) {
        const selectedValues = setValueFilters[definition.key] || []

        if (!selectedValues.length) {
          continue
        }

        if (definition.key === 'tags') {
          const tags = getSetValue(profile, definition.key)
          if (!tags.some((tag) => selectedValues.includes(tag))) {
            return false
          }
          continue
        }

        const currentValue = getSetValue(profile, definition.key)

        if (!selectedValues.includes(currentValue)) {
          return false
        }
      }

      return true
    })

    const activeRules = freeRules.filter((rule) => isRuleActive(rule))

    if (activeRules.length) {
      result = result.filter((profile) => activeRules.every((rule) => evaluateRule(profile, rule)))
    }

    result.sort((a, b) => {
      const firstValue = getFreeFieldValue(a, sortField)
      const secondValue = getFreeFieldValue(b, sortField)
      return compareValues(firstValue, secondValue, activeSortField.type, sortOrder)
    })

    return result
  }, [matches, debouncedQuery, setValueFilters, freeRules, sortField, activeSortField.type, sortOrder])

  const clearAllFilters = () => {
    setQuery('')
    setSetValueFilters(cloneSetValueFilters(setValueDefaults))
    setFreeRules([])
    setSortField('lastUpdated')
    setSortOrder('desc')
  }

  const activeSetFilterChips = setValueFilterDefinitions.flatMap((definition) => {
    const selectedValues = setValueFilters[definition.key] || []

    if (!selectedValues.length) {
      return []
    }

    const labelByKey = Object.fromEntries((setValueOptions[definition.key] || []).map((item) => [item.key, item.label]))

    return [
      {
        key: definition.key,
        text: `${definition.label}: ${selectedValues.map((value) => labelByKey[value] || value).join(', ')}`,
      },
    ]
  })

  const activeRuleChips = freeRules.filter((rule) => isRuleActive(rule)).map((rule) => ({
    key: rule.id,
    text: describeRule(rule),
  }))

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="section-title">Matches</h1>
        <Chip size="sm" variant="flat">{`${filtered.length} of ${matches.length}`}</Chip>
      </div>

      {pendingDelete ? (
        <div className="flex items-center justify-between rounded-xl border border-default-200 bg-content1 p-3 text-sm text-default-700">
          <span>Match deleted. Undo is available for 30 seconds.</span>
          <Button size="sm" color="primary" variant="flat" onPress={undoDelete}>
            Undo
          </Button>
        </div>
      ) : null}

      <div className="space-y-4 rounded-xl border border-default-200 bg-content1 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold">Filters & Sorting</h2>
          <Button size="sm" color="primary" variant="flat" onPress={() => setShowFilters((prev) => !prev)}>
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </Button>
        </div>

        {showFilters ? (
          <>
            <div className="grid gap-3 lg:grid-cols-[1.3fr_1fr_1fr]">
              <Input
                label="Quick search"
                labelPlacement="outside"
                placeholder="Search name, caste, job, tags, notes"
                value={query}
                onValueChange={setQuery}
                variant="bordered"
              />

              <Select
                label="Sort field"
                labelPlacement="outside"
                selectedKeys={[sortField]}
                onSelectionChange={(keys) => {
                  const nextField = toArrayFromSelection(keys)[0] || 'lastUpdated'
                  setSortField(nextField)
                }}
                variant="bordered"
              >
                {sortFieldOptions.map((item) => (
                  <SelectItem key={item.key}>{item.label}</SelectItem>
                ))}
              </Select>

              <Select
                label="Sort order"
                labelPlacement="outside"
                selectedKeys={[sortOrder]}
                onSelectionChange={(keys) => {
                  setSortOrder(toArrayFromSelection(keys)[0] || 'desc')
                }}
                variant="bordered"
              >
                {sortDirectionOptions.map((item) => (
                  <SelectItem key={item.key}>{item.label}</SelectItem>
                ))}
              </Select>
            </div>

            <div className="rounded-xl border border-default-200 bg-default-50/40 p-4">
              <p className="text-sm text-default-700">
                Detailed attribute filters and saved views are now managed in the <strong>Screens</strong> page.
              </p>
              <Button className="mt-3" color="primary" variant="flat" onPress={() => navigate('/screens')}>
                Open Screens
              </Button>
            </div>
          </>
        ) : null}
      </div>

      <div className="flex justify-end">
        <Button size="sm" color="primary" variant="light" onPress={clearAllFilters}>
          Clear All Filters
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {debouncedQuery ? <Chip variant="flat">Search: {debouncedQuery}</Chip> : null}
        {activeSetFilterChips.map((item) => (
          <Chip key={item.key} variant="flat">
            {item.text}
          </Chip>
        ))}
        {activeRuleChips.map((item) => (
          <Chip key={item.key} variant="flat">
            {item.text}
          </Chip>
        ))}
      </div>

      {error ? (
        <div className="rounded-xl border border-danger-200 bg-danger-50 p-4 text-sm text-danger-700">
          Failed to load matches. <button onClick={() => setError('')}>Retry</button>
        </div>
      ) : null}

      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, idx) => (
            <Skeleton key={idx} className="h-64 rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-default-200 bg-content1 p-6 text-center">
          <p className="text-base font-medium">No matches found</p>
          <p className="mt-1 text-sm text-default-600">Adjust filters or add a new match.</p>
          <Button className="mt-4" onPress={() => navigate('/matches/new')} color="primary">
            Add Match
          </Button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((profile) => (
            <MatchCard
              key={profile.id}
              profile={profile}
              onOpen={(id) => navigate(`/matches/${id}`)}
              onSetStatus={(id, nextStage) => updateMatch(id, { stage: nextStage })}
              searchTerm={debouncedQuery}
            />
          ))}
        </div>
      )}

    </section>
  )
}
