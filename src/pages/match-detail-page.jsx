import { useMemo, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Chip,
  Divider,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
  Textarea,
} from '@nextui-org/react'
import { ConfirmDeleteModal } from '../components/confirm-delete-modal'
import { useMatchStore } from '../store/match-store'
import { formatDisplayName, profileFieldLabels, stageOptions } from '../utils/profile-fields'

const detailGroups = [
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
  {
    title: 'Other Information',
    fields: ['requirements', 'notes'],
  },
]

export function MatchDetailPage() {
  const navigate = useNavigate()
  const { matchId } = useParams()
  const { matches, commentsByMatch, updateMatch, deleteMatch, addComment, editComment, deleteComment } = useMatchStore()
  const profile = matches.find((item) => item.id === matchId)

  const [commentDraft, setCommentDraft] = useState('')
  const [editingCommentId, setEditingCommentId] = useState('')
  const [editingCommentDraft, setEditingCommentDraft] = useState('')
  const [visibleCount, setVisibleCount] = useState(3)

  const comments = useMemo(() => commentsByMatch[matchId] || [], [commentsByMatch, matchId])

  if (!profile) {
    return <Navigate to="/matches" replace />
  }

  const handleDelete = () => {
    deleteMatch(matchId)
    navigate('/matches')
  }

  const handleAddComment = () => {
    addComment(matchId, commentDraft)
    setCommentDraft('')
  }

  const startEdit = (comment) => {
    setEditingCommentId(comment.id)
    setEditingCommentDraft(comment.body)
  }

  const saveEdit = () => {
    editComment(matchId, editingCommentId, editingCommentDraft)
    setEditingCommentId('')
    setEditingCommentDraft('')
  }

  const renderFieldRow = (field) => (
    <div className="flex items-start gap-2 text-sm" key={field}>
      <span className="min-w-[110px] text-xs font-medium uppercase tracking-wide text-default-500">
        {profileFieldLabels[field] || field}
      </span>
      <span className="text-default-800">{profile[field] || 'Not provided'}</span>
    </div>
  )

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="section-title">{formatDisplayName(profile)}</h1>
          <div className="mt-2 flex flex-wrap gap-2">
            <Chip color="primary" variant="flat">
              {profile.stage}
            </Chip>
            <Chip variant="flat">Next action: {profile.nextActionDate || 'Not set'}</Chip>
            <Chip variant="flat">Updated: {new Date(profile.lastUpdated).toLocaleString()}</Chip>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Dropdown>
            <DropdownTrigger>
              <Button variant="flat" color="primary">
                Set Status
              </Button>
            </DropdownTrigger>
            <DropdownMenu aria-label="Set status" onAction={(key) => updateMatch(matchId, { stage: String(key) })}>
              {stageOptions.map((stage) => (
                <DropdownItem key={stage}>{stage}</DropdownItem>
              ))}
            </DropdownMenu>
          </Dropdown>
          <Button color="primary" variant="flat" onPress={() => navigate(`/matches/${profile.id}/edit`)}>
            Edit Match
          </Button>
          <ConfirmDeleteModal matchName={formatDisplayName(profile)} onConfirm={handleDelete}>
            <Button color="danger" variant="flat">
              Delete Match
            </Button>
          </ConfirmDeleteModal>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.7fr_1fr]">
        <Card className="border border-default-200 bg-content1">
          <CardHeader className="pb-1 text-base font-semibold">Profile Details</CardHeader>
          <CardBody className="space-y-4">
            <div className="grid gap-4 md:grid-cols-[220px_1fr]">
              <div>
                {profile.thumbnails.length > 0 ? (
                  <img
                    src={profile.thumbnails[0]}
                    alt={`${formatDisplayName(profile)} primary image`}
                    className="h-52 w-full rounded-lg border border-default-200 object-cover"
                  />
                ) : (
                  <div className="flex h-52 w-full items-center justify-center rounded-lg border border-dashed border-default-300 text-xs text-default-500">
                    No image
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <p className="text-sm text-default-700">
                  <span className="font-medium">Astro Score:</span>{' '}
                  {typeof profile.horoscopeScore === 'number'
                    ? `${profile.horoscopeScore}/${profile.horoscopeScale || 36}`
                    : 'Not available'}
                </p>
                <p className="text-sm text-default-700">
                  <span className="font-medium">Tags:</span>{' '}
                  {profile.tags.length ? profile.tags.join(', ') : 'None'}
                </p>
                <p className="text-sm text-default-700">
                  <span className="font-medium">UUID:</span> {profile.id}
                </p>
              </div>
            </div>

            <Divider />

            <div className="space-y-4">
              {detailGroups.map((group, index) => (
                <div key={group.title} className={index === 0 ? '' : 'border-t border-default-200 pt-4'}>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-default-500">{group.title}</h3>
                  {group.kind === 'family' ? (
                    <div className="mt-2 grid gap-3 md:grid-cols-2">
                      <div className="space-y-1 rounded-lg border border-default-200/70 p-2">
                        <p className="text-xs font-semibold uppercase tracking-wide text-default-500">Father</p>
                        {renderFieldRow('father')}
                        {renderFieldRow('contactF')}
                      </div>
                      <div className="space-y-1 rounded-lg border border-default-200/70 p-2">
                        <p className="text-xs font-semibold uppercase tracking-wide text-default-500">Mother</p>
                        {renderFieldRow('mother')}
                        {renderFieldRow('contactM')}
                      </div>
                      <div className="space-y-1 md:col-span-2">{renderFieldRow('siblings')}</div>
                    </div>
                  ) : (
                    <div className="mt-2 grid gap-x-4 gap-y-1 md:grid-cols-2">
                      {group.fields.map((field) => renderFieldRow(field))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <Divider />
            <div>
              <h2 className="mb-1 text-sm font-semibold uppercase tracking-wide text-default-600">Updates / Activity</h2>
              <ul className="space-y-1 text-sm text-default-700">
                <li>Stage is currently set to {profile.stage}.</li>
                <li>Next action date: {profile.nextActionDate || 'not scheduled'}.</li>
                <li>Last updated on {new Date(profile.lastUpdated).toLocaleString()}.</li>
              </ul>
            </div>
          </CardBody>
        </Card>

        <Card className="border border-default-200 bg-content1">
          <CardHeader className="pb-1 text-base font-semibold">Comments</CardHeader>
          <CardBody className="space-y-3">
            <Textarea
              label="Add comment"
              labelPlacement="outside"
              value={commentDraft}
              onValueChange={setCommentDraft}
              placeholder="Share latest update..."
              variant="bordered"
              minRows={2}
            />
            <Button color="primary" variant="flat" onPress={handleAddComment} isDisabled={!commentDraft.trim()}>
              Post comment
            </Button>

            <Divider />

            {comments.length === 0 ? (
              <p className="text-sm text-default-500">No comments yet.</p>
            ) : (
              <div className="space-y-2">
                {comments.slice(0, visibleCount).map((comment) => (
                  <div key={comment.id} className="rounded-md border border-default-200 p-2">
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <p className="text-xs text-default-500">
                        {comment.author} · {new Date(comment.createdAt).toLocaleString()}
                        {comment.isEdited ? ' · edited' : ''}
                      </p>
                      <div className="flex gap-1">
                        <Button size="sm" color="primary" variant="light" onPress={() => startEdit(comment)}>
                          Edit
                        </Button>
                        <Button size="sm" color="danger" variant="light" onPress={() => deleteComment(matchId, comment.id)}>
                          Delete
                        </Button>
                      </div>
                    </div>

                    {editingCommentId === comment.id ? (
                      <div className="space-y-2">
                        <Textarea
                          value={editingCommentDraft}
                          onValueChange={setEditingCommentDraft}
                          variant="bordered"
                          minRows={2}
                        />
                        <div className="flex gap-2">
                          <Button size="sm" color="primary" onPress={saveEdit} isDisabled={!editingCommentDraft.trim()}>
                            Save
                          </Button>
                          <Button
                            size="sm"
                            variant="flat"
                            onPress={() => {
                              setEditingCommentId('')
                              setEditingCommentDraft('')
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-default-700">{comment.body}</p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {comments.length > visibleCount ? (
              <Button color="primary" variant="flat" onPress={() => setVisibleCount((prev) => prev + 3)}>
                Load more comments
              </Button>
            ) : null}
          </CardBody>
        </Card>
      </div>
    </section>
  )
}
