import type { SearchResult } from '../types/publication'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000'

export async function searchPublications(query: string, page: number): Promise<SearchResult> {
  const params = new URLSearchParams({ q: query, page: String(page) })
  const response = await fetch(`${API_URL}/api/v1/publications?${params}`)
  if (!response.ok) throw new Error('Falha na busca')
  return response.json()
}
