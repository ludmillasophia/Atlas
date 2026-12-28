import type { Sort } from '../../services/publications'
import { readSearch, toUrl } from '../../services/searchUrl'
import './SortSelect.css'

export default function SortSelect() {
  function change(sort: Sort) {
    const current = readSearch()
    if (!current) return
    const next = { ...current, page: 1, filters: { ...current.filters, sort } }
    window.history.pushState({ inApp: true }, '', toUrl(next))
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  return (
    <label className="sort">
      Ordenar por{' '}
      <select
        value={readSearch()?.filters.sort ?? 'relevance'}
        onChange={(event) => change(event.target.value as Sort)}
      >
        <option value="relevance">Relevância</option>
        <option value="citations">Mais citados</option>
        <option value="date">Mais recentes</option>
      </select>
    </label>
  )
}
