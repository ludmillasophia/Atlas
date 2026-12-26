export type Publication = {
  id: string
  title: string
  year: number | null
  authors: string[]
  source: string | null
  cited_by_count: number
  doi: string | null
  is_open_access: boolean
}

export type SearchResult = {
  total: number
  page: number
  results: Publication[]
}
