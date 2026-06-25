const API_URL = 'http://localhost:3000'

const request = async (path, options = {}) => {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Erro desconhecido' }))
    throw new Error(error.error || `HTTP ${response.status}`)
  }

  if (response.status === 204) return null

  return response.json()
}

const api = {
  games: {
    getAll: (params = {}) => {
      const query = new URLSearchParams(params).toString()
      return request(`/games${query ? '?' + query : ''}`)
    },
    getById: (id) => request(`/games/${id}`),
    create: (data) => request('/games', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/games/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    remove: (id) => request(`/games/${id}`, { method: 'DELETE' }),
    addGenre: (gameId, genreId) => request(`/games/${gameId}/genres`, {
      method: 'POST',
      body: JSON.stringify({ genreId })
    }),
    removeGenre: (gameId, genreId) => request(`/games/${gameId}/genres/${genreId}`, {
      method: 'DELETE'
    })
  },

  genres: {
    getAll: () => request('/genres'),
    create: (name) => request('/genres', { method: 'POST', body: JSON.stringify({ name }) }),
    remove: (id) => request(`/genres/${id}`, { method: 'DELETE' })
  },

  platforms: {
    getAll: () => request('/platforms'),
    create: (name) => request('/platforms', { method: 'POST', body: JSON.stringify({ name }) }),
    remove: (id) => request(`/platforms/${id}`, { method: 'DELETE' })
  }
}