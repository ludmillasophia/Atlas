import type { Filters } from './publications'

export type Search = { term: string; page: number; filters: Filters }

export function readSearch(): Search | null {
  const params = new URLSearchParams(window.location.search)
  const term = params.get('q')?.trim() ?? ''
  if (term.length < 2) return null
  return {
    term,
    page: Math.min(500, Math.max(1, Number(params.get('page')) || 1)),
    filters: {
      yearFrom: params.get('de') ?? '',
      yearTo: params.get('ate') ?? '',
      openAccess: params.get('aberto') === '1',
    },
  }
}

export function toUrl(search: Search | null): string {
  if (!search) return window.location.pathname
  const params = new URLSearchParams({ q: search.term })
  if (search.page > 1) params.set('page', String(search.page))
  if (search.filters.yearFrom) params.set('de', search.filters.yearFrom)
  if (search.filters.yearTo) params.set('ate', search.filters.yearTo)
  if (search.filters.openAccess) params.set('aberto', '1')
  return `?${params}`
}
