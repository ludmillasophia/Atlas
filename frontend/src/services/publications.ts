import type { SearchResult } from '../types/publication'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000'

export type Filters = {
  yearFrom: string
  yearTo: string
  openAccess: boolean
}

export async function searchPublications(
  query: string,
  page: number,
  filters: Filters,
): Promise<SearchResult> {
  const params = new URLSearchParams({ q: query, page: String(page) })
  if (filters.yearFrom) params.set('year_from', filters.yearFrom)
  if (filters.yearTo) params.set('year_to', filters.yearTo)
  if (filters.openAccess) params.set('open_access', 'true')

  const response = await fetch(`${API_URL}/api/v1/publications?${params}`)
  if (!response.ok) throw new Error('Falha na busca')
  return response.json()
}
