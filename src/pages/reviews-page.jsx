import { useEffect, useState } from 'react'
import { Button, Card, CardBody, CardHeader, Input, Skeleton, Textarea } from '@nextui-org/react'

const reviewsStorageKey = 'match-tracker-reviews-v1'

const defaultReviews = [
  {
    id: crypto.randomUUID(),
    reviewerName: 'Priya',
    rating: '5',
    comment: 'Clean app flow and very useful stage tracking.',
    createdAt: new Date().toISOString(),
  },
]

const getSafeRating = (ratingValue) => {
  const value = Number(ratingValue)
  return Number.isFinite(value) ? Math.max(0, Math.min(5, value)) : 0
}

function readReviews() {
  const stored = localStorage.getItem(reviewsStorageKey)

  if (!stored) {
    return defaultReviews
  }

  const parsed = JSON.parse(stored)

  if (!Array.isArray(parsed)) {
    throw new Error('Stored review payload is invalid')
  }

  return parsed
}

export function ReviewsPage() {
  const [reviews, setReviews] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [reviewerName, setReviewerName] = useState('')
  const [rating, setRating] = useState(5)
  const [hoveredRating, setHoveredRating] = useState(0)
  const [comment, setComment] = useState('')
  const [savedMessage, setSavedMessage] = useState('')

  const loadReviews = () => {
    setIsLoading(true)
    setLoadError('')

    const timer = window.setTimeout(() => {
      try {
        setReviews(readReviews())
      } catch {
        setLoadError('Failed to load reviews. Check local data and retry.')
      } finally {
        setIsLoading(false)
      }
    }, 250)

    return () => window.clearTimeout(timer)
  }

  useEffect(() => {
    const cleanup = loadReviews()
    return cleanup
  }, [])

  useEffect(() => {
    if (isLoading || loadError) {
      return
    }

    localStorage.setItem(reviewsStorageKey, JSON.stringify(reviews))
  }, [reviews, isLoading, loadError])

  const submitReview = () => {
    const trimmedName = reviewerName.trim()
    const trimmedComment = comment.trim()
    if (!trimmedName || !trimmedComment) return

    const newReview = {
      id: crypto.randomUUID(),
      reviewerName: trimmedName,
      rating,
      comment: trimmedComment,
      createdAt: new Date().toISOString(),
    }

    setReviews((prev) => [newReview, ...prev])
    setReviewerName('')
    setRating(5)
    setHoveredRating(0)
    setComment('')
    setSavedMessage('Review posted successfully.')
    window.setTimeout(() => setSavedMessage(''), 1400)
  }

  const onRatingKeyDown = (event, star) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      setRating(star)
      return
    }

    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault()
      setRating((prev) => Math.min(5, prev + 1))
      return
    }

    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault()
      setRating((prev) => Math.max(1, prev - 1))
    }
  }

  return (
    <section className="space-y-4">
      <h1 className="section-title">Reviews</h1>

      {loadError ? (
        <Card className="border border-danger-200 bg-danger-50">
          <CardBody className="flex flex-row items-center justify-between gap-3 text-sm text-danger-700">
            <span>{loadError}</span>
            <Button size="sm" color="primary" variant="flat" onPress={loadReviews}>
              Retry
            </Button>
          </CardBody>
        </Card>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr] xl:gap-8">
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Posted Reviews</h2>

          {isLoading ? (
            <div className="space-y-3">
              {[...Array(2)].map((_, idx) => (
                <Skeleton key={idx} className="h-28 rounded-xl" />
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <Card className="border border-default-200 bg-content1">
              <CardBody className="text-sm text-default-600">No reviews yet.</CardBody>
            </Card>
          ) : (
            reviews.map((review) => {
              const safeRating = getSafeRating(review.rating)

              return (
                <Card key={review.id} className="border border-default-200 bg-content1">
                  <CardBody className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold">{review.reviewerName}</p>
                      <p className="text-sm text-default-500">
                        <span className="mr-2 inline-flex items-center gap-0.5" aria-label={`${safeRating} out of 5 stars`}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <svg
                              key={`${review.id}-star-${star}`}
                              viewBox="0 0 24 24"
                              className={`h-3.5 w-3.5 ${star <= safeRating ? 'text-warning-500' : 'text-default-300'}`}
                              fill="currentColor"
                              aria-hidden="true"
                            >
                              <path d="M12 3.5l2.8 5.67 6.26.9-4.53 4.42 1.07 6.24L12 17.9l-5.6 2.83 1.07-6.24L2.94 10.07l6.26-.9L12 3.5z" />
                            </svg>
                          ))}
                        </span>
                        {new Date(review.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <p className="text-sm text-default-700">{review.comment}</p>
                  </CardBody>
                </Card>
              )
            })
          )}
        </div>

        <Card className="h-fit border border-default-200 bg-content1 lg:sticky lg:top-24">
          <CardHeader className="font-semibold">Add Review</CardHeader>
          <CardBody className="space-y-3">
            <Input
              label="Your name"
              labelPlacement="outside"
              placeholder="Enter your name"
              value={reviewerName}
              onValueChange={setReviewerName}
              variant="bordered"
            />

            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground-700">Rating</p>
              <div
                className="flex items-center gap-1"
                role="radiogroup"
                aria-label="Star rating"
                onMouseLeave={() => setHoveredRating(0)}
              >
                {[1, 2, 3, 4, 5].map((star) => {
                  const activeValue = hoveredRating || rating
                  const isActive = star <= activeValue

                  return (
                    <button
                      key={star}
                      type="button"
                      className={`cursor-pointer text-3xl leading-none transition ${
                        isActive ? 'text-warning-500' : 'text-default-300 hover:text-warning-400'
                      }`}
                      onMouseEnter={() => setHoveredRating(star)}
                      onFocus={() => setHoveredRating(star)}
                      onBlur={() => setHoveredRating(0)}
                      onClick={() => setRating(star)}
                      onKeyDown={(event) => onRatingKeyDown(event, star)}
                      aria-label={`${star} star${star > 1 ? 's' : ''}`}
                      aria-checked={rating === star}
                      role="radio"
                      tabIndex={rating === star ? 0 : -1}
                    >
                      ★
                    </button>
                  )
                })}

                <span className="ml-2 text-sm text-default-600">{`${hoveredRating || rating}/5`}</span>
              </div>
              <p className="text-xs text-default-500">Click or use arrow keys to set your rating.</p>
            </div>

            <Textarea
              label="Review"
              labelPlacement="outside"
              placeholder="Share your feedback..."
              value={comment}
              onValueChange={setComment}
              variant="bordered"
              minRows={4}
            />

            <Button color="primary" onPress={submitReview} isDisabled={!reviewerName.trim() || !comment.trim()}>
              Add Review
            </Button>

            {savedMessage ? (
              <p className="text-sm text-success-600" role="status" aria-live="polite">
                {savedMessage}
              </p>
            ) : null}
          </CardBody>
        </Card>
      </div>
    </section>
  )
}
