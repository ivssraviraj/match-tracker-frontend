import { useMemo, useState } from 'react'
import { Button, Chip, Input, Select, SelectItem, Switch, Textarea } from '@nextui-org/react'
import { createEmptyProfile, mandatoryProfileFieldKeys, profileFieldLabels, stageOptions } from '../utils/profile-fields'

const sectionGroups = [
  {
    title: 'Personal Info',
    fields: ['name', 'surname', 'dob', 'height', 'skinColor', 'education', 'job', 'salary', 'habits'],
  },
  {
    title: 'Astrology',
    fields: ['caste', 'subCaste', 'gothram', 'birthStar', 'pob', 'tob'],
  },
  {
    title: 'Family Information',
    kind: 'family',
  },
]

const flowSteps = [
  { key: 'personal', title: 'Personal Info', navLabel: 'Personal' },
  { key: 'astrology', title: 'Astrology Info', navLabel: 'Astrology' },
  { key: 'family', title: 'Family Info', navLabel: 'Family' },
  { key: 'other', title: 'Other Requirements', navLabel: 'Other' },
  { key: 'pictures', title: 'Pictures', navLabel: 'Pictures' },
  { key: 'review', title: 'Review', navLabel: 'Review' },
]

const stepFieldKeys = [
  ['name', 'surname', 'dob', 'height', 'skinColor', 'education', 'job', 'salary', 'habits'],
  ['caste', 'subCaste', 'gothram', 'birthStar', 'pob', 'tob'],
  ['father', 'contactF', 'mother', 'contactM', 'siblings'],
  ['requirements', 'stage', 'nextActionDate', 'tags', 'notes'],
]

const fieldInputTypes = {
  dob: 'date',
  tob: 'time',
  contactM: 'tel',
  contactF: 'tel',
}

const compactFieldLabelClass = 'text-sm font-semibold text-default-600'
const stagePanelClass = 'rounded-xl border border-default-200/80 bg-default-50/40 p-4'

const parseValue = (content, key) => {
  if (!content) return ''

  const patterns = {
    name: /name\s*[:.-]?\s*([^\n.,]+)/i,
    surname: /surname\s*[:.-]?\s*([^\n.,]+)/i,
    subCaste: /sub\s*caste\s*[:.-]?\s*([^\n.,]+)/i,
    caste: /caste\s*[:.-]?\s*([^\n.,]+)/i,
    gothram: /gothr?am\s*[:.-]?\s*([^\n.,]+)/i,
    birthStar: /birth\s*star\s*[:.-]?\s*([^\n.,]+)/i,
    dob: /dob\s*[:.-]?\s*([^\n,]+)/i,
    pob: /pob\s*[:.-]?\s*([^\n.,]+)/i,
    tob: /tob\s*[:.-]?\s*([^\n.,]+)/i,
    height: /height\s*[:.-]?\s*([^\n.,]+)/i,
    skinColor: /skin\s*colou?r\s*[:.-]?\s*([^\n.,]+)/i,
    education: /education\s*[:.-]?\s*([^\n.,]+)/i,
    job: /job\s*[:.-]?\s*([^\n.,]+)/i,
    habits: /habits\s*[:.-]?\s*([^\n.,]+)/i,
    salary: /salary\s*[:.-]?\s*([^\n.,]+)/i,
    father: /father\s*[:.-]?\s*([^\n]+)/i,
    mother: /mother\s*[:.-]?\s*([^\n]+)/i,
    siblings: /siblings\s*[:.-]?\s*([^\n]+)/i,
    requirements: /requirements\s*[:.-]?\s*([^\n]+)/i,
    contactM: /m\s*[:.-]?\s*(\+?\d[\d\s-]{7,})/i,
    contactF: /f\s*[:.-]?\s*(\+?\d[\d\s-]{7,})/i,
  }

  const matched = content.match(patterns[key])
  return matched ? matched[1].trim() : ''
}

const isValidDate = (value) => {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value)
  return !Number.isNaN(date.getTime())
}

const isValidTime = (value) => {
  if (!value || !/^\d{2}:\d{2}$/.test(value)) return false
  const [hh, mm] = value.split(':').map((item) => Number(item))
  return hh >= 0 && hh < 24 && mm >= 0 && mm < 60
}

const getAge = (dateValue) => {
  const dob = new Date(dateValue)
  const now = new Date()
  let age = now.getFullYear() - dob.getFullYear()
  const monthDelta = now.getMonth() - dob.getMonth()

  if (monthDelta < 0 || (monthDelta === 0 && now.getDate() < dob.getDate())) {
    age -= 1
  }

  return age
}

const extractNumeric = (value) => {
  const cleaned = String(value || '').replace(/,/g, '')
  const match = cleaned.match(/\d+(\.\d+)?/)
  if (!match) return null
  const parsed = Number(match[0])
  return Number.isFinite(parsed) ? parsed : null
}

const validateField = (field, value) => {
  const trimmed = String(value || '').trim()
  const isMandatory = mandatoryProfileFieldKeys.includes(field)

  if (isMandatory && !trimmed) {
    return 'Required'
  }

  if (!trimmed) {
    return ''
  }

  if (field === 'dob') {
    if (!isValidDate(trimmed)) {
      return 'Use valid date (YYYY-MM-DD)'
    }

    if (new Date(trimmed).getTime() > Date.now()) {
      return 'DOB cannot be in the future'
    }

    if (getAge(trimmed) < 18) {
      return 'Age must be 18 or above'
    }
  }

  if (field === 'tob' && !isValidTime(trimmed)) {
    return 'Use 24h format (HH:MM)'
  }

  if (field === 'contactM' || field === 'contactF') {
    const digits = trimmed.replace(/\D/g, '')
    if (digits.length < 10 || digits.length > 15) {
      return 'Contact must be 10 to 15 digits'
    }
  }

  if (field === 'salary') {
    const numeric = extractNumeric(trimmed)
    if (numeric === null || numeric <= 0) {
      return 'Salary must contain a positive number'
    }
  }

  if (field === 'nextActionDate' && !isValidDate(trimmed)) {
    return 'Use valid date (YYYY-MM-DD)'
  }

  return ''
}

export function ProfileForm({
  title,
  initialValues,
  submitText,
  onSubmit,
  onCancel,
  parseFirst = false,
  useStepFlow = false,
}) {
  const values = initialValues || createEmptyProfile()
  const [showManualFields, setShowManualFields] = useState(!parseFirst)
  const [hasParsed, setHasParsed] = useState(false)
  const [allowOverwrite, setAllowOverwrite] = useState(false)
  const [hasAttemptedSave, setHasAttemptedSave] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)

  const missingMandatoryCount = useMemo(
    () => mandatoryProfileFieldKeys.filter((key) => !String(values[key] || '').trim()).length,
    [values],
  )

  const calculatedFieldErrors = useMemo(() => {
    const trackedKeys = [...mandatoryProfileFieldKeys, 'nextActionDate', 'requirements']
    return trackedKeys.reduce((acc, key) => {
      const error = validateField(key, values[key])
      if (error) {
        acc[key] = error
      }
      return acc
    }, {})
  }, [values])

  const fieldErrors = hasAttemptedSave ? calculatedFieldErrors : {}
  const hasValidationErrors = Object.keys(calculatedFieldErrors).length > 0
  const canSave = showManualFields && missingMandatoryCount === 0 && !hasValidationErrors
  const flowActive = useStepFlow && showManualFields
  const isReviewStep = currentStep === flowSteps.length - 1
  const showRequiredFieldsNotice = mandatoryProfileFieldKeys.length > 0 && missingMandatoryCount > 0

  const handleInput = (field, value) => {
    onSubmit({ ...values, [field]: value }, true)
  }

  const openManualFlow = () => {
    setShowManualFields(true)
    setCurrentStep(0)
  }

  const handleImageUpload = async (event) => {
    const selectedFiles = Array.from(event.target.files || [])
    if (selectedFiles.length === 0) return

    const imageReaders = selectedFiles.map(
      (file) =>
        new Promise((resolve) => {
          const reader = new FileReader()
          reader.onload = () => resolve(String(reader.result || ''))
          reader.onerror = () => resolve('')
          reader.readAsDataURL(file)
        }),
    )

    const loadedImages = (await Promise.all(imageReaders)).filter(Boolean)
    if (loadedImages.length === 0) return

    onSubmit({ ...values, thumbnails: [...(values.thumbnails || []), ...loadedImages] }, true)
    event.target.value = ''
  }

  const removeImage = (index) => {
    const nextImages = [...(values.thumbnails || [])]
    nextImages.splice(index, 1)
    onSubmit({ ...values, thumbnails: nextImages }, true)
  }

  const moveImage = (index, direction) => {
    const nextImages = [...(values.thumbnails || [])]
    const target = index + direction
    if (target < 0 || target >= nextImages.length) return
    const current = nextImages[index]
    nextImages[index] = nextImages[target]
    nextImages[target] = current
    onSubmit({ ...values, thumbnails: nextImages }, true)
  }

  const handleParse = () => {
    const rawText = values.rawProfileText || ''

    if (!rawText.trim()) {
      onSubmit({ ...values, _parseInfo: 'Paste raw profile text before parsing.' }, true)
      return
    }

    setHasParsed(true)

    const parsed = {}
    let overwrittenCount = 0

    mandatoryProfileFieldKeys.forEach((key) => {
      const next = parseValue(rawText, key)
      if (!next) return
      if (!allowOverwrite && values[key]) return
      if (allowOverwrite && values[key] && String(values[key]).trim() !== next) {
        overwrittenCount += 1
      }
      if (next) parsed[key] = next
    })

    if (Object.keys(parsed).length === 0) {
      onSubmit({ ...values, _parseInfo: 'No new values extracted from raw text.' }, true)
      openManualFlow()
      return
    }

    onSubmit(
      {
        ...values,
        ...parsed,
        _parseInfo: `${Object.keys(parsed).length} field(s) extracted.${allowOverwrite ? ` ${overwrittenCount} field(s) overwritten.` : ''} Verify before save.`,
      },
      true,
    )
    openManualFlow()
  }

  const handleSave = (event) => {
    event.preventDefault()
    setHasAttemptedSave(true)
    if (!canSave) {
      if (useStepFlow) {
        const firstInvalidStep = stepFieldKeys.findIndex((fields) =>
          fields.some((field) => Boolean(validateField(field, values[field]))),
        )

        if (firstInvalidStep >= 0) {
          setCurrentStep(firstInvalidStep)
        }
      }
      return
    }
    onSubmit({ ...values, lastUpdated: new Date().toISOString() }, false)
  }

  const renderStackedInput = (field, type = 'text') => {
    const error = fieldErrors[field] || ''
    const isRequired = mandatoryProfileFieldKeys.includes(field)

    return (
      <div className={`space-y-1 ${flowActive ? 'w-full md:max-w-[66%]' : ''}`} key={field}>
        <p className={compactFieldLabelClass}>
          {profileFieldLabels[field]}
          {isRequired ? ' *' : ''}
        </p>
        <Input
          type={type}
          aria-label={profileFieldLabels[field]}
          value={values[field] || ''}
          onValueChange={(value) => handleInput(field, value)}
          placeholder={profileFieldLabels[field]}
          variant="bordered"
          size="md"
          radius="md"
          isRequired={isRequired}
          isInvalid={Boolean(error)}
          errorMessage={error}
        />
      </div>
    )
  }

  const nextStep = () => {
    setCurrentStep((prev) => Math.min(prev + 1, flowSteps.length - 1))
  }

  const previousStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0))
  }

  const formatReviewValue = (field) => {
    if (field === 'tags') {
      return values.tags?.length ? values.tags.join(', ') : 'Not provided'
    }

    if (field === 'thumbnails') {
      return `${values.thumbnails?.length || 0} uploaded`
    }

    return values[field] ? String(values[field]) : 'Not provided'
  }

  const handleNextStep = () => {
    nextStep()
  }

  return (
    <form onSubmit={handleSave} className="space-y-4" noValidate>
      <div className="w-full space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="section-title">{title}</h1>
          <div className="flex flex-wrap gap-2">
            <Button variant="flat" onPress={onCancel}>
              Cancel
            </Button>
            {!showManualFields ? (
              <Button color="primary" variant="flat" onPress={openManualFlow}>
                Add Match Manually
              </Button>
            ) : !flowActive ? (
              <Button color="primary" type="submit">
                {submitText}
              </Button>
            ) : null}
          </div>
        </div>

        <div className="section-card p-3">
          <p className="text-sm text-default-700">
            Temporary mode: all fields are optional. Remember to add required fields later before production use.
          </p>
        </div>

        {flowActive ? (
          <div className="section-card space-y-3 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-lg font-semibold tracking-tight text-primary">{flowSteps[currentStep].title}</p>
                <p className="text-xs text-default-500">{`Complete ${flowSteps[currentStep].title.toLowerCase()} details and click Next.`}</p>
              </div>
              <Chip size="sm" color="primary" variant="flat">{`Step ${currentStep + 1} of ${flowSteps.length}`}</Chip>
            </div>
            <div className="h-2 rounded-full bg-default-200">
              <div
                className="h-full rounded-full bg-primary transition-all duration-300"
                style={{ width: `${(currentStep / Math.max(flowSteps.length - 1, 1)) * 100}%` }}
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {flowSteps.map((step, index) => (
                <Button
                  key={step.key}
                  size="sm"
                  radius="full"
                  variant={index === currentStep ? 'solid' : 'light'}
                  color={index === currentStep ? 'primary' : 'default'}
                  className="h-7 px-3 text-xs font-medium"
                  onPress={() => setCurrentStep(index)}
                >
                  {`${index + 1}. ${step.navLabel}`}
                </Button>
              ))}
            </div>
          </div>
        ) : null}

        {parseFirst && !showManualFields ? (
          <div className="section-card space-y-3 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold">Parse Match</h2>
              {hasParsed ? (
                <Chip color={missingMandatoryCount === 0 ? 'success' : 'default'} variant="flat" size="sm">
                  Missing required fields: {missingMandatoryCount}
                </Chip>
              ) : null}
            </div>
            <p className="text-sm text-default-600">
              Paste biodata or WhatsApp profile text. Parse fills empty fields by default.
            </p>
            <p className={compactFieldLabelClass}>Raw Text</p>
            <Textarea
              aria-label="Raw text"
              placeholder="Paste profile text here..."
              value={values.rawProfileText || ''}
              onValueChange={(value) => handleInput('rawProfileText', value)}
              variant="bordered"
              size="md"
              minRows={5}
              className="w-full md:max-w-[66%]"
            />
            <Switch isSelected={allowOverwrite} onValueChange={setAllowOverwrite} size="sm">
              Allow parse to overwrite existing field text
            </Switch>
            <div className="flex flex-wrap gap-2">
              <Button color="primary" variant="flat" size="sm" radius="md" onPress={handleParse}>
                Parse Match
              </Button>
              <Button variant="flat" size="sm" radius="md" onPress={openManualFlow}>
                Skip Parse and Add Manually
              </Button>
            </div>
            {values._parseInfo ? (
              <p className="text-xs text-default-600" role="status" aria-live="polite">
                {values._parseInfo}
              </p>
            ) : null}
          </div>
        ) : null}

        {showManualFields ? (
          flowActive ? (
            <div className="space-y-4">
              {showRequiredFieldsNotice ? (
                <div className="section-card p-3">
                  <p className="text-sm text-default-700" role="status" aria-live="polite">
                    {`Required fields remaining: ${missingMandatoryCount}.`}
                  </p>
                </div>
              ) : null}

              <div className="section-card space-y-4 shadow-sm">
                {currentStep === 0 ? (
                  <div className={`${stagePanelClass} space-y-3`}>
                    <h2 className="text-base font-semibold">Personal Info</h2>
                    <div className="grid gap-2 md:grid-cols-2">
                      {stepFieldKeys[0].map((field) => renderStackedInput(field, fieldInputTypes[field] || 'text'))}
                    </div>
                  </div>
                ) : null}

                {currentStep === 1 ? (
                  <div className={`${stagePanelClass} space-y-3`}>
                    <h2 className="text-base font-semibold">Astrology Info</h2>
                    <div className="grid gap-2 md:grid-cols-2">
                      {stepFieldKeys[1].map((field) => renderStackedInput(field, fieldInputTypes[field] || 'text'))}
                    </div>
                  </div>
                ) : null}

                {currentStep === 2 ? (
                  <div className={`${stagePanelClass} space-y-3`}>
                    <h2 className="text-base font-semibold">Family Info</h2>
                    <div className="grid gap-2 md:grid-cols-2">
                      <div className="space-y-3">
                        <p className={compactFieldLabelClass}>Father</p>
                        {renderStackedInput('father', fieldInputTypes.father || 'text')}
                        {renderStackedInput('contactF', fieldInputTypes.contactF || 'tel')}
                      </div>
                      <div className="space-y-3">
                        <p className={compactFieldLabelClass}>Mother</p>
                        {renderStackedInput('mother', fieldInputTypes.mother || 'text')}
                        {renderStackedInput('contactM', fieldInputTypes.contactM || 'tel')}
                      </div>
                    </div>
                    {renderStackedInput('siblings', fieldInputTypes.siblings || 'text')}
                  </div>
                ) : null}

                {currentStep === 3 ? (
                  <div className={`${stagePanelClass} space-y-3`}>
                    <h2 className="text-base font-semibold">Other Requirements</h2>
                    <div className="grid gap-2 md:grid-cols-2">
                      <div className="space-y-1">
                        <p className={compactFieldLabelClass}>Stage</p>
                        <Select
                          aria-label="Stage"
                          selectedKeys={[values.stage || 'NEW']}
                          onSelectionChange={(keys) => handleInput('stage', [...keys][0])}
                          variant="bordered"
                          size="md"
                          radius="md"
                          className="w-full md:max-w-[66%]"
                        >
                          {stageOptions.map((stage) => (
                            <SelectItem key={stage}>{stage}</SelectItem>
                          ))}
                        </Select>
                      </div>

                      <div className="space-y-1">
                        <p className={compactFieldLabelClass}>Next Action Date</p>
                        <Input
                          aria-label="Next action date"
                          type="date"
                          value={values.nextActionDate || ''}
                          onValueChange={(value) => handleInput('nextActionDate', value)}
                          variant="bordered"
                          size="md"
                          radius="md"
                          className="w-full md:max-w-[66%]"
                          isInvalid={Boolean(fieldErrors.nextActionDate)}
                          errorMessage={fieldErrors.nextActionDate}
                        />
                      </div>

                      <div className="space-y-1">
                        <p className={compactFieldLabelClass}>Tags (comma separated)</p>
                        <Input
                          aria-label="Tags (comma separated)"
                          value={(values.tags || []).join(', ')}
                          onValueChange={(value) =>
                            handleInput(
                              'tags',
                              value
                                .split(',')
                                .map((item) => item.trim())
                                .filter(Boolean),
                            )
                          }
                          variant="bordered"
                          size="md"
                          radius="md"
                          className="w-full md:max-w-[66%]"
                        />
                      </div>
                    </div>

                    <div className="mt-2 grid gap-2 md:grid-cols-2">
                      <div className="space-y-1">
                        <p className={compactFieldLabelClass}>Partner Requirements *</p>
                        <Textarea
                          aria-label="Partner Requirements"
                          value={values.requirements || ''}
                          onValueChange={(value) => handleInput('requirements', value)}
                          variant="bordered"
                          minRows={3}
                          size="md"
                          radius="md"
                          className="w-full md:max-w-[66%]"
                          isRequired
                          isInvalid={Boolean(fieldErrors.requirements)}
                          errorMessage={fieldErrors.requirements}
                        />
                      </div>
                      <div className="space-y-1">
                        <p className={compactFieldLabelClass}>General Notes</p>
                        <Textarea
                          aria-label="General Notes"
                          value={values.notes || ''}
                          onValueChange={(value) => handleInput('notes', value)}
                          variant="bordered"
                          minRows={3}
                          size="md"
                          radius="md"
                          className="w-full md:max-w-[66%]"
                        />
                      </div>
                    </div>
                  </div>
                ) : null}

                {currentStep === 4 ? (
                  <div className={`${stagePanelClass} space-y-3`}>
                    <h2 className="text-base font-semibold">Pictures</h2>
                    <div className="flex flex-wrap items-center gap-3">
                      <Button as="label" color="primary" variant="flat" size="sm" radius="md">
                        Upload Photos
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          onChange={handleImageUpload}
                          aria-label="Upload photos"
                        />
                      </Button>
                      <p className="text-xs text-default-500">Supports multiple images. Reorder and remove before saving.</p>
                    </div>

                    {(values.thumbnails || []).length === 0 ? (
                      <div className="rounded-lg border border-dashed border-default-300 bg-content1 p-4 text-sm text-default-500">
                        No photos added yet.
                      </div>
                    ) : (
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {(values.thumbnails || []).map((imageUrl, index) => (
                          <div key={`img-${index}`} className="rounded-lg border border-default-200/80 bg-content1 p-2">
                            <img
                              src={imageUrl}
                              alt={`Uploaded profile ${index + 1}`}
                              className="h-32 w-full rounded-md border border-default-200 object-cover"
                            />
                            <div className="mt-2 flex gap-2">
                              <Button size="sm" color="primary" variant="flat" radius="md" onPress={() => moveImage(index, -1)} isDisabled={index === 0}>
                                Left
                              </Button>
                              <Button
                                size="sm"
                                color="primary"
                                variant="flat"
                                radius="md"
                                onPress={() => moveImage(index, 1)}
                                isDisabled={index === (values.thumbnails || []).length - 1}
                              >
                                Right
                              </Button>
                              <Button size="sm" color="danger" variant="flat" radius="md" onPress={() => removeImage(index)}>
                                Remove
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : null}

                {isReviewStep ? (
                  <div className={`${stagePanelClass} space-y-3`}>
                    <h2 className="text-base font-semibold">Review</h2>
                    <div className="grid gap-2 md:grid-cols-2">
                      {[...stepFieldKeys[0], ...stepFieldKeys[1], ...stepFieldKeys[2], ...stepFieldKeys[3]].map((field) => (
                        <div key={`review-${field}`} className="rounded-lg border border-default-200/80 bg-content1 p-2">
                          <p className="text-xs font-medium uppercase tracking-wide text-default-500">{profileFieldLabels[field] || field}</p>
                          <p className="mt-1 text-sm text-default-800">{formatReviewValue(field)}</p>
                        </div>
                      ))}
                      <div className="rounded-lg border border-default-200/80 bg-content1 p-2">
                        <p className="text-xs font-medium uppercase tracking-wide text-default-500">Pictures</p>
                        <p className="mt-1 text-sm text-default-800">{formatReviewValue('thumbnails')}</p>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="flex items-center justify-between">
                <Button variant="flat" size="sm" radius="md" onPress={previousStep} isDisabled={currentStep === 0}>
                  Previous
                </Button>
                {isReviewStep ? (
                  <Button color="primary" size="sm" radius="md" type="submit">
                    Submit Match
                  </Button>
                ) : (
                  <Button color="primary" size="sm" radius="md" onPress={handleNextStep}>
                    Next
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
            {showRequiredFieldsNotice ? (
              <div className="section-card p-3">
                <p className="text-sm text-default-700" role="status" aria-live="polite">
                  {`Required fields remaining: ${missingMandatoryCount}.`}
                </p>
              </div>
            ) : null}

            <div className="section-card space-y-5">
              <h2 className="text-base font-semibold">Match Details</h2>
              {sectionGroups.map((section, sectionIndex) => (
                <div key={section.title} className={sectionIndex === 0 ? '' : 'border-t border-default-200 pt-4'}>
                  <h3 className="mb-3 text-sm font-semibold text-default-700">{section.title}</h3>
                  {section.kind === 'family' ? (
                    <div className="space-y-3">
                      <div className="grid gap-3 md:grid-cols-2">
                        <div className="space-y-4">
                          <p className="text-xs font-semibold uppercase tracking-wide text-default-500">Father</p>
                          {renderStackedInput('father', fieldInputTypes.father || 'text')}
                          {renderStackedInput('contactF', fieldInputTypes.contactF || 'tel')}
                        </div>

                        <div className="space-y-4">
                          <p className="text-xs font-semibold uppercase tracking-wide text-default-500">Mother</p>
                          {renderStackedInput('mother', fieldInputTypes.mother || 'text')}
                          {renderStackedInput('contactM', fieldInputTypes.contactM || 'tel')}
                        </div>
                      </div>
                      {renderStackedInput('siblings', fieldInputTypes.siblings || 'text')}
                    </div>
                  ) : (
                    <div className="grid gap-3 md:grid-cols-2">
                      {section.fields.map((field) => renderStackedInput(field, fieldInputTypes[field] || 'text'))}
                    </div>
                  )}
                </div>
              ))}

              <div className="border-t border-default-200 pt-4">
                <h3 className="mb-3 text-sm font-semibold text-default-700">Other Information</h3>
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-default-600">Stage</p>
                    <Select
                      aria-label="Stage"
                      selectedKeys={[values.stage || 'NEW']}
                      onSelectionChange={(keys) => handleInput('stage', [...keys][0])}
                      variant="bordered"
                    >
                      {stageOptions.map((stage) => (
                        <SelectItem key={stage}>{stage}</SelectItem>
                      ))}
                    </Select>
                  </div>

                  <div className="space-y-1">
                    <p className="text-sm font-medium text-default-600">Next Action Date</p>
                    <Input
                      aria-label="Next action date"
                      type="date"
                      value={values.nextActionDate || ''}
                      onValueChange={(value) => handleInput('nextActionDate', value)}
                      variant="bordered"
                      isInvalid={Boolean(fieldErrors.nextActionDate)}
                      errorMessage={fieldErrors.nextActionDate}
                    />
                  </div>

                  <div className="space-y-1">
                    <p className="text-sm font-medium text-default-600">Tags (comma separated)</p>
                    <Input
                      aria-label="Tags (comma separated)"
                      value={(values.tags || []).join(', ')}
                      onValueChange={(value) =>
                        handleInput(
                          'tags',
                          value
                            .split(',')
                            .map((item) => item.trim())
                            .filter(Boolean),
                        )
                      }
                      variant="bordered"
                    />
                  </div>
                </div>

                <div className="mt-3 grid gap-3 md:grid-cols-2">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-default-600">Partner Requirements *</p>
                    <Textarea
                      aria-label="Partner Requirements"
                      value={values.requirements || ''}
                      onValueChange={(value) => handleInput('requirements', value)}
                      variant="bordered"
                      minRows={3}
                      isRequired
                      isInvalid={Boolean(fieldErrors.requirements)}
                      errorMessage={fieldErrors.requirements}
                    />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-default-600">General Notes</p>
                    <Textarea
                      aria-label="General Notes"
                      value={values.notes || ''}
                      onValueChange={(value) => handleInput('notes', value)}
                      variant="bordered"
                      minRows={3}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="section-card">
              <h2 className="mb-3 text-base font-semibold">Photos</h2>
              <div className="flex flex-wrap items-center gap-3">
                <Button as="label" color="primary" variant="flat">
                  Upload Photos
                  <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} aria-label="Upload photos" />
                </Button>
                <p className="text-xs text-default-500">Supports multiple images. Reorder and remove before saving.</p>
              </div>

              {(values.thumbnails || []).length === 0 ? (
                <div className="mt-3 rounded-lg border border-dashed border-default-300 p-4 text-sm text-default-500">
                  No photos added yet.
                </div>
              ) : (
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {(values.thumbnails || []).map((imageUrl, index) => (
                    <div key={`img-${index}`} className="rounded-lg border border-default-200 p-2">
                      <img
                        src={imageUrl}
                        alt={`Uploaded profile ${index + 1}`}
                        className="h-32 w-full rounded-md border border-default-200 object-cover"
                      />
                      <div className="mt-2 flex gap-2">
                        <Button size="sm" color="primary" variant="flat" onPress={() => moveImage(index, -1)} isDisabled={index === 0}>
                          Left
                        </Button>
                        <Button
                          size="sm"
                          color="primary"
                          variant="flat"
                          onPress={() => moveImage(index, 1)}
                          isDisabled={index === (values.thumbnails || []).length - 1}
                        >
                          Right
                        </Button>
                        <Button size="sm" color="danger" variant="flat" onPress={() => removeImage(index)}>
                          Remove
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )) : null}
      </div>
    </form>
  )
}
