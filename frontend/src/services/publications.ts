import type { SearchResult, PublicationDetail } from '../types/publication'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000'

export type Sort = 'relevance' | 'citations' | 'date'

export type Filters = {
  yearFrom: string
  yearTo: string
  openAccess: boolean
  sort?: Sort
}

// Guarda as buscas já feitas, para "Voltar" mostrar os resultados na hora
const cache = new Map<string, SearchResult>()

export async function searchPublications(
  query: string,
  page: number,
  filters: Filters,
): Promise<SearchResult> {
  const params = new URLSearchParams({ q: query, page: String(page) })
  if (filters.yearFrom) params.set('year_from', filters.yearFrom)
  if (filters.yearTo) params.set('year_to', filters.yearTo)
  if (filters.openAccess) params.set('open_access', 'true')
  if (filters.sort) params.set('sort', filters.sort)

  const key = params.toString()
  const saved = cache.get(key)
  if (saved) return saved

  const response = await fetch(`${API_URL}/api/v1/publications?${key}`)
  if (!response.ok) throw new Error('Falha na busca')
  const data: SearchResult = await response.json()
  cache.set(key, data)
  return data
}

export async function getPublication(id: string): Promise<PublicationDetail> {
  const response = await fetch(`${API_URL}/api/v1/publications/${id}`)
  if (response.status === 404) throw new Error('Publicação não encontrada.')
  if (!response.ok) throw new Error('Não foi possível carregar a publicação.')
  return response.json()
}
