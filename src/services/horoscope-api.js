const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

export async function fetchHoroscopeScore({ userPob, userTob, matchPob, matchTob, matchId }) {
  const response = await fetch(`${API_BASE}/api/horoscope/score`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      match_id: matchId,
      user: {
        place_of_birth: userPob,
        time_of_birth: userTob,
      },
      match: {
        place_of_birth: matchPob,
        time_of_birth: matchTob,
      },
    }),
  })

  if (!response.ok) {
    throw new Error(`Horoscope API failed: ${response.status}`)
  }

  return response.json()
}
