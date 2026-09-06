import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Button,
  Chip,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Select,
  SelectItem,
  useDisclosure,
} from '@nextui-org/react'
import { useMatchStore } from '../store/match-store'
import { stageOptions } from '../utils/profile-fields'
import { activeScreenStorageKey, savedViewsStorageKey } from '../utils/screens-storage'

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
const sortFieldOptions = freeFieldDefinitions.filter((item) => !['notes', 'requirements'].includes(item.key))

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

function cloneSetValueFilters(filters) {
  return Object.fromEntries(Object.entries(filters).map(([key, value]) => [key, [...value]]))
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

function getNextActionState(value) {
  if (!value) return 'NONE'
  const now = new Date()
  const date = new Date(value)
  const diffDays = (date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)

  if (date.getTime() < now.getTime()) return 'OVERDUE'
  if (diffDays >= 0 && diffDays <= 7) return 'NEXT_7_DAYS'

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

function readSavedViews() {
  if (typeof window === 'undefined') {
    return []
  }

  try {
    const saved = localStorage.getItem(savedViewsStorageKey)

    if (!saved) {
      return []
    }

    const parsed = JSON.parse(saved)

    if (!Array.isArray(parsed)) {
      return []
    }

    return parsed
      .map((view) => {
        if (!view || typeof view !== 'object') {
          return null
        }

        return {
          id: typeof view.id === 'string' ? view.id : crypto.randomUUID(),
          name: typeof view.name === 'string' ? view.name : 'Saved View',
          query: typeof view.query === 'string' ? view.query : '',
          setValueFilters: normalizeSetValueFilters(view.setValueFilters),
          freeRules: normalizeRules(view.freeRules),
          sortField: freeFieldByKey[view.sortField] ? view.sortField : 'lastUpdated',
          sortOrder: view.sortOrder === 'asc' ? 'asc' : 'desc',
        }
      })
      .filter(Boolean)
  } catch {
    return []
  }
}

function readActiveDraft() {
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

export function ScreensPage() {
  const navigate = useNavigate()
  const { matches } = useMatchStore()
  const saveViewDialog = useDisclosure()
  const addFilterDialog = useDisclosure()
  const initialDraft = useMemo(() => readActiveDraft(), [])

  const [query, setQuery] = useState(initialDraft.query)
  const [setValueFilters, setSetValueFilters] = useState(initialDraft.setValueFilters)
  const [freeRules, setFreeRules] = useState(initialDraft.freeRules)
  const [sortField, setSortField] = useState(initialDraft.sortField)
  const [sortOrder, setSortOrder] = useState(initialDraft.sortOrder)

  const [savedViews, setSavedViews] = useState(() => readSavedViews())
  const [selectedSavedView, setSelectedSavedView] = useState('CUSTOM')
  const [savedViewName, setSavedViewName] = useState('')

  const [selectedField, setSelectedField] = useState(null)
  const [modalSetValues, setModalSetValues] = useState([])
  const [modalOperator, setModalOperator] = useState('contains')
  const [modalValue, setModalValue] = useState('')
  const [modalValueTo, setModalValueTo] = useState('')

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

  const draft = useMemo(
    () => ({
      query,
      setValueFilters: cloneSetValueFilters(setValueFilters),
      freeRules: freeRules.map((rule) => ({ ...rule })),
      sortField,
      sortOrder,
    }),
    [query, setValueFilters, freeRules, sortField, sortOrder],
  )

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    localStorage.setItem(activeScreenStorageKey, JSON.stringify(draft))
  }, [draft])

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    localStorage.setItem(savedViewsStorageKey, JSON.stringify(savedViews))
  }, [savedViews])

  const setCustomView = () => {
    if (selectedSavedView !== 'CUSTOM') {
      setSelectedSavedView('CUSTOM')
    }
  }

  const clearAllFilters = () => {
    setQuery('')
    setSetValueFilters(cloneSetValueFilters(setValueDefaults))
    setFreeRules([])
    setSortField('lastUpdated')
    setSortOrder('desc')
    setSelectedSavedView('CUSTOM')
  }

  const applySavedView = (view) => {
    setQuery(view.query || '')
    setSetValueFilters(normalizeSetValueFilters(view.setValueFilters))
    setFreeRules(normalizeRules(view.freeRules))
    setSortField(freeFieldByKey[view.sortField] ? view.sortField : 'lastUpdated')
    setSortOrder(view.sortOrder === 'asc' ? 'asc' : 'desc')
    setSelectedSavedView(view.id)
  }

  const saveCurrentView = () => {
    const name = savedViewName.trim()

    if (!name) {
      return
    }

    const nextView = {
      ...draft,
      id: crypto.randomUUID(),
      name,
    }

    setSavedViews((prev) => [nextView, ...prev])
    setSavedViewName('')
    setSelectedSavedView(nextView.id)
    saveViewDialog.onClose()
  }

  const deleteSelectedView = () => {
    if (selectedSavedView === 'CUSTOM') {
      return
    }

    setSavedViews((prev) => prev.filter((item) => item.id !== selectedSavedView))
    setSelectedSavedView('CUSTOM')
  }

  const openSetFieldDialog = (definition) => {
    setSelectedField({ kind: 'set', ...definition })
    setModalSetValues(setValueFilters[definition.key] || [])
    addFilterDialog.onOpen()
  }

  const openFreeFieldDialog = (definition) => {
    const operators = ruleOperatorByType[definition.type] || []
    setSelectedField({ kind: 'free', ...definition })
    setModalOperator(operators[0]?.key || 'contains')
    setModalValue('')
    setModalValueTo('')
    addFilterDialog.onOpen()
  }

  const applyFieldFilter = () => {
    if (!selectedField) {
      return
    }

    if (selectedField.kind === 'set') {
      setSetValueFilters((prev) => ({
        ...prev,
        [selectedField.key]: modalSetValues,
      }))
      setCustomView()
      addFilterDialog.onClose()
      return
    }

    const nextRule = {
      id: crypto.randomUUID(),
      field: selectedField.key,
      operator: modalOperator,
      value: modalValue,
      valueTo: modalValueTo,
    }

    setFreeRules((prev) => [...prev, nextRule])
    setCustomView()
    addFilterDialog.onClose()
  }

  const removeSetFilter = (key) => {
    setSetValueFilters((prev) => ({ ...prev, [key]: [] }))
    setCustomView()
  }

  const removeFreeRule = (ruleId) => {
    setFreeRules((prev) => prev.filter((rule) => rule.id !== ruleId))
    setCustomView()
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

  const fieldOperators = selectedField && selectedField.kind === 'free' ? ruleOperatorByType[selectedField.type] || [] : []
  const hideValueInputs = ['is_empty', 'is_not_empty'].includes(modalOperator)
  const requiresTwoValues = modalOperator === 'between'
  const freeValueInputType = selectedField?.type === 'date' ? 'date' : selectedField?.type === 'number' ? 'number' : 'text'

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="section-title">Screens</h1>
          <Chip size="sm" variant="flat">{`${matches.length} attributes source profiles`}</Chip>
        </div>
        <div className="flex gap-2">
          <Button variant="flat" onPress={clearAllFilters}>
            Clear All
          </Button>
          <Button color="primary" onPress={() => navigate('/matches')}>
            Apply to Matches
          </Button>
        </div>
      </div>

      <div className="grid gap-3 rounded-xl border border-default-200 bg-content1 p-4 lg:grid-cols-[1.3fr_1fr_1fr]">
        <Input
          label="Quick search"
          labelPlacement="outside"
          placeholder="Search name, caste, job, tags, notes"
          value={query}
          onValueChange={(value) => {
            setQuery(value)
            setCustomView()
          }}
          variant="bordered"
        />

        <Select
          label="Sort field"
          labelPlacement="outside"
          selectedKeys={[sortField]}
          onSelectionChange={(keys) => {
            const nextField = toArrayFromSelection(keys)[0] || 'lastUpdated'
            setSortField(nextField)
            setCustomView()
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
            setCustomView()
          }}
          variant="bordered"
        >
          {sortDirectionOptions.map((item) => (
            <SelectItem key={item.key}>{item.label}</SelectItem>
          ))}
        </Select>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <div className="rounded-xl border border-default-200 bg-content1 p-4">
          <h2 className="text-base font-semibold">Set-value Attributes</h2>
          <p className="mt-1 text-sm text-default-600">Click Add Filter to choose one or more values for each attribute.</p>
          <div className="mt-3 space-y-2">
            {setValueFilterDefinitions.map((definition) => (
              <div key={definition.key} className="flex items-center justify-between rounded-lg border border-default-200 px-3 py-2">
                <div>
                  <p className="text-sm font-medium">{definition.label}</p>
                  <p className="text-xs text-default-500">{`${(setValueFilters[definition.key] || []).length} selected`}</p>
                </div>
                <Button size="sm" color="primary" variant="flat" onPress={() => openSetFieldDialog(definition)}>
                  Add Filter
                </Button>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-default-200 bg-content1 p-4">
          <h2 className="text-base font-semibold">Free-value Attributes</h2>
          <p className="mt-1 text-sm text-default-600">Click Add Filter and pick method + value for flexible attributes.</p>
          <div className="mt-3 space-y-2">
            {freeFieldDefinitions.map((definition) => (
              <div key={definition.key} className="flex items-center justify-between rounded-lg border border-default-200 px-3 py-2">
                <div>
                  <p className="text-sm font-medium">{definition.label}</p>
                  <p className="text-xs text-default-500">{`Type: ${definition.type}`}</p>
                </div>
                <Button size="sm" color="primary" variant="flat" onPress={() => openFreeFieldDialog(definition)}>
                  Add Filter
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-default-200 bg-content1 p-4">
        <h2 className="text-base font-semibold">Active Filters</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {query ? (
            <Chip variant="flat" onClose={() => setQuery('')}>
              Search: {query}
            </Chip>
          ) : null}
          {activeSetFilterChips.map((item) => (
            <Chip key={item.key} variant="flat" onClose={() => removeSetFilter(item.key)}>
              {item.text}
            </Chip>
          ))}
          {activeRuleChips.map((item) => (
            <Chip key={item.key} variant="flat" onClose={() => removeFreeRule(item.key)}>
              {item.text}
            </Chip>
          ))}
          {!query && activeSetFilterChips.length === 0 && activeRuleChips.length === 0 ? (
            <p className="text-sm text-default-500">No active filters yet.</p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-3 rounded-xl border border-default-200 bg-content1 p-4 md:grid-cols-[1fr_auto_auto] md:items-end">
        <Select
          label="Saved Views"
          labelPlacement="outside"
          selectedKeys={[selectedSavedView]}
          onSelectionChange={(keys) => {
            const selected = toArrayFromSelection(keys)[0] || 'CUSTOM'

            if (selected === 'CUSTOM') {
              setSelectedSavedView('CUSTOM')
              return
            }

            const view = savedViews.find((item) => item.id === selected)

            if (view) {
              applySavedView(view)
            }
          }}
          variant="bordered"
        >
          <SelectItem key="CUSTOM">Custom (current)</SelectItem>
          {savedViews.map((view) => (
            <SelectItem key={view.id}>{view.name}</SelectItem>
          ))}
        </Select>

        <Button color="primary" variant="flat" onPress={saveViewDialog.onOpen}>
          Save Current View
        </Button>

        <Button color="danger" variant="flat" onPress={deleteSelectedView} isDisabled={selectedSavedView === 'CUSTOM'}>
          Delete Saved View
        </Button>
      </div>

      <Modal isOpen={addFilterDialog.isOpen} onOpenChange={addFilterDialog.onOpenChange}>
        <ModalContent>
          <ModalHeader>{selectedField ? `Add Filter: ${selectedField.label}` : 'Add Filter'}</ModalHeader>
          <ModalBody>
            {selectedField?.kind === 'set' ? (
              <Select
                label="Select values"
                labelPlacement="outside"
                selectionMode="multiple"
                selectedKeys={new Set(modalSetValues)}
                onSelectionChange={(keys) => setModalSetValues(toArrayFromSelection(keys, setValueOptions[selectedField.key]))}
                variant="bordered"
              >
                {(setValueOptions[selectedField.key] || []).map((option) => (
                  <SelectItem key={option.key}>{option.label}</SelectItem>
                ))}
              </Select>
            ) : null}

            {selectedField?.kind === 'free' ? (
              <div className="space-y-3">
                <Select
                  label="Method"
                  labelPlacement="outside"
                  selectedKeys={[modalOperator]}
                  onSelectionChange={(keys) => setModalOperator(toArrayFromSelection(keys)[0] || fieldOperators[0]?.key || 'contains')}
                  variant="bordered"
                >
                  {fieldOperators.map((operator) => (
                    <SelectItem key={operator.key}>{operator.label}</SelectItem>
                  ))}
                </Select>
                <Input
                  type={freeValueInputType}
                  label={hideValueInputs ? 'Value (not needed)' : 'Value'}
                  labelPlacement="outside"
                  value={modalValue}
                  onValueChange={setModalValue}
                  variant="bordered"
                  isDisabled={hideValueInputs}
                />
                <Input
                  type={freeValueInputType}
                  label={requiresTwoValues ? 'Second value' : 'Second value (optional)'}
                  labelPlacement="outside"
                  value={modalValueTo}
                  onValueChange={setModalValueTo}
                  variant="bordered"
                  isDisabled={hideValueInputs || !requiresTwoValues}
                />
              </div>
            ) : null}
          </ModalBody>
          <ModalFooter>
            <Button variant="flat" onPress={addFilterDialog.onClose}>
              Cancel
            </Button>
            <Button color="primary" onPress={applyFieldFilter}>
              Apply Filter
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal isOpen={saveViewDialog.isOpen} onOpenChange={saveViewDialog.onOpenChange}>
        <ModalContent>
          <ModalHeader>Save Current View</ModalHeader>
          <ModalBody>
            <Input
              autoFocus
              label="View name"
              placeholder="e.g. Hyderabad follow-up"
              value={savedViewName}
              onValueChange={setSavedViewName}
              variant="bordered"
            />
          </ModalBody>
          <ModalFooter>
            <Button variant="flat" onPress={saveViewDialog.onClose}>
              Cancel
            </Button>
            <Button color="primary" onPress={saveCurrentView} isDisabled={!savedViewName.trim()}>
              Save
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </section>
  )
}
