/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { dummyMatches } from '../data/dummy-matches'
import { fetchHoroscopeScore } from '../services/horoscope-api'
import { useAuth } from './auth-store'

const MatchContext = createContext(null)

const initialComments = {
  '9db3de07-74f6-4f9a-8ac0-71fd7275d17f': [
    { id: crypto.randomUUID(), body: 'Family requested TOB reconfirmation.', author: 'You', createdAt: '2026-02-23T10:00:00.000Z' },
    { id: crypto.randomUUID(), body: 'Shared horoscope details over call.', author: 'You', createdAt: '2026-02-23T12:30:00.000Z' },
  ],
  '261f091a-5fa0-4efb-a2f3-13a7d933d619': [
    { id: crypto.randomUUID(), body: 'Waiting for updated profile photos.', author: 'You', createdAt: '2026-02-23T18:10:00.000Z' },
  ],
  '4ef5ca20-24f5-49d3-ae80-8b9549652212': [],
}

function normalizePlace(value) {
  return String(value || '').trim().toLowerCase()
}

function buildHoroscopeSignature(userPob, userTob, matchPob, matchTob) {
  return [normalizePlace(userPob), String(userTob || '').trim(), normalizePlace(matchPob), String(matchTob || '').trim()].join('|')
}

function defaultHoroscopeFields() {
  return {
    horoscopeScore: 18,
    horoscopeBand: 'Green',
    horoscopeState: 'ready',
    horoscopeSignature: '',
    horoscopeScale: 36,
  }
}

export function MatchProvider({ children }) {
  const { userPob, userTob } = useAuth()
  const [matches, setMatches] = useState(() =>
    dummyMatches.map((item) => ({
      ...defaultHoroscopeFields(),
      ...item,
    })),
  )
  const [commentsByMatch, setCommentsByMatch] = useState(initialComments)
  const [pendingDelete, setPendingDelete] = useState(null)
  const deleteTimerRef = useRef(null)
  const scoreInFlightRef = useRef(new Set())

  useEffect(() => {
    return () => {
      if (deleteTimerRef.current) {
        clearTimeout(deleteTimerRef.current)
      }
    }
  }, [])

  const createMatch = (payload) => {
    const match = {
      ...defaultHoroscopeFields(),
      ...payload,
      id: crypto.randomUUID(),
      lastUpdated: new Date().toISOString(),
    }

    setMatches((prev) => [match, ...prev])
    setCommentsByMatch((prev) => ({ ...prev, [match.id]: [] }))

    const canCalculateNow = Boolean(
      String(userPob || '').trim() &&
        String(userTob || '').trim() &&
        String(match.dob || '').trim() &&
        String(match.pob || '').trim() &&
        String(match.tob || '').trim(),
    )

    if (canCalculateNow) {
      void requestHoroscopeForMatch({ ...match, horoscopeState: 'pending' })
    }
  }

  const updateMatch = (matchId, updates) => {
    const shouldRecalculate =
      Object.prototype.hasOwnProperty.call(updates, 'dob') ||
      Object.prototype.hasOwnProperty.call(updates, 'pob') ||
      Object.prototype.hasOwnProperty.call(updates, 'tob')
    let updatedMatchForScoring = null

    setMatches((prev) =>
      prev.map((item) => {
        if (item.id !== matchId) {
          return item
        }

        const nextItem = {
          ...item,
          ...updates,
          lastUpdated: new Date().toISOString(),
        }

        if (shouldRecalculate) {
          updatedMatchForScoring = { ...nextItem, horoscopeState: 'pending' }
          return updatedMatchForScoring
        }

        return nextItem
      }),
    )

    if (shouldRecalculate && updatedMatchForScoring) {
      void requestHoroscopeForMatch(updatedMatchForScoring)
    }
  }

  const deleteMatch = (matchId) => {
    setMatches((prev) => {
      const found = prev.find((item) => item.id === matchId)
      if (!found) return prev

      setPendingDelete({
        match: found,
        expiresAt: Date.now() + 30000,
      })

      if (deleteTimerRef.current) clearTimeout(deleteTimerRef.current)
      deleteTimerRef.current = setTimeout(() => {
        setPendingDelete(null)
      }, 30000)

      return prev.filter((item) => item.id !== matchId)
    })
  }

  const undoDelete = () => {
    if (!pendingDelete?.match) return
    setMatches((prev) => [pendingDelete.match, ...prev])
    setPendingDelete(null)
    if (deleteTimerRef.current) {
      clearTimeout(deleteTimerRef.current)
      deleteTimerRef.current = null
    }
  }

  const addComment = (matchId, body) => {
    const trimmed = body.trim()
    if (!trimmed) return

    const newComment = {
      id: crypto.randomUUID(),
      body: trimmed,
      author: 'You',
      createdAt: new Date().toISOString(),
      isEdited: false,
    }

    setCommentsByMatch((prev) => ({
      ...prev,
      [matchId]: [newComment, ...(prev[matchId] || [])],
    }))

    setMatches((prev) =>
      prev.map((item) => (item.id === matchId ? { ...item, lastUpdated: new Date().toISOString() } : item)),
    )
  }

  const editComment = (matchId, commentId, body) => {
    const trimmed = body.trim()
    if (!trimmed) return

    setCommentsByMatch((prev) => ({
      ...prev,
      [matchId]: (prev[matchId] || []).map((comment) =>
        comment.id === commentId
          ? { ...comment, body: trimmed, isEdited: true, editedAt: new Date().toISOString() }
          : comment,
      ),
    }))
  }

  const deleteComment = (matchId, commentId) => {
    setCommentsByMatch((prev) => ({
      ...prev,
      [matchId]: (prev[matchId] || []).filter((comment) => comment.id !== commentId),
    }))
  }

  const requestHoroscopeForMatch = useCallback(
    async (match) => {
      const hasUserBirth = Boolean(String(userPob || '').trim() && String(userTob || '').trim())
      const hasMatchBirth = Boolean(
        String(match.dob || '').trim() && String(match.pob || '').trim() && String(match.tob || '').trim(),
      )

      if (!hasUserBirth || !hasMatchBirth) {
        setMatches((prev) =>
          prev.map((item) =>
            item.id === match.id
              ? {
                  ...item,
                  ...defaultHoroscopeFields(),
                }
              : item,
          ),
        )
        return
      }

      const signature = buildHoroscopeSignature(userPob, userTob, match.pob, match.tob)

      if (scoreInFlightRef.current.has(match.id)) {
        return
      }

      scoreInFlightRef.current.add(match.id)

      setMatches((prev) => {
        let changed = false
        const next = prev.map((item) => {
          if (item.id !== match.id || item.horoscopeState === 'pending') {
            return item
          }

          changed = true
          return {
            ...item,
            horoscopeState: 'pending',
          }
        })

        return changed ? next : prev
      })

      try {
        const result = await fetchHoroscopeScore({
          userPob,
          userTob,
          matchPob: match.pob,
          matchTob: match.tob,
          matchId: match.id,
        })

        setMatches((prev) =>
          prev.map((item) =>
            item.id === match.id
              ? {
                  ...item,
                  horoscopeScore: result.score,
                  horoscopeBand: result.band,
                  horoscopeScale: 36,
                  horoscopeState: 'ready',
                  horoscopeSignature: signature,
                }
              : item,
          ),
        )
      } catch {
        setMatches((prev) =>
          prev.map((item) =>
            item.id === match.id
              ? {
                  ...item,
                  horoscopeState: 'error',
                  horoscopeScore: 18,
                  horoscopeBand: 'Green',
                  horoscopeSignature: signature,
                }
              : item,
          ),
        )
      } finally {
        scoreInFlightRef.current.delete(match.id)
      }
    },
    [userPob, userTob],
  )

  const value = {
    matches,
    commentsByMatch,
    pendingDelete,
    createMatch,
    updateMatch,
    deleteMatch,
    undoDelete,
    addComment,
    editComment,
    deleteComment,
  }

  return <MatchContext.Provider value={value}>{children}</MatchContext.Provider>
}

export function useMatchStore() {
  const context = useContext(MatchContext)

  if (!context) {
    throw new Error('useMatchStore must be used inside MatchProvider')
  }

  return context
}
