import { useEffect, useState } from 'react'
import PublicationCard from '../components/common/PublicationCard'
import { checkHealth } from '../services/health'
import { searchPublications, type Filters } from '../services/publications'
import type { SearchResult } from '../types/publication'
import './Home.css'

type Status = 'checking' | 'online' | 'offline'

const messages: Record<Status, string> = {
  checking: 'Verificando a API...',
  online: 'API no ar',
  offline: 'API fora do ar',
}

const noFilters: Filters = { yearFrom: '', yearTo: '', openAccess: false }

export default function Home() {
  const [status, setStatus] = useState<Status>('checking')
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState<Filters>(noFilters)
  const [applied, setApplied] = useState({ term: '', filters: noFilters })
  const [data, setData] = useState<SearchResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    checkHealth().then((ok) => setStatus(ok ? 'online' : 'offline'))
  }, [])

  async function search(term: string, page: number, active: Filters) {
    if (term.length < 2 || loading) return
    if (active.yearFrom && active.yearTo && Number(active.yearFrom) > Number(active.yearTo)) {
      setData(null)
      setError('O ano inicial deve ser menor ou igual ao ano final.')
      return
    }
    setApplied({ term, filters: active })
    setLoading(true)
    setError('')
    try {
      setData(await searchPublications(term, page, active))
    } catch {
      setData(null)
      setError('Não foi possível buscar. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="home">
      <h1>ATLAS</h1>
      <p>Descubra publicações, autores e conceitos científicos.</p>
      <p className={`status status-${status}`} role="status">
        {messages[status]}
      </p>

      <form
        onSubmit={(event) => {
          event.preventDefault()
          search(query.trim(), 1, filters)
        }}
      >
        <div className="search">
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ex.: machine learning"
            aria-label="Buscar publicações"
            minLength={2}
            maxLength={200}
            required
          />
          <button type="submit" disabled={loading}>
            Buscar
          </button>
        </div>

        <div className="filters">
          <label>
            Ano inicial{' '}
            <input
              type="number"
              min={1500}
              max={2100}
              value={filters.yearFrom}
              onChange={(event) => setFilters({ ...filters, yearFrom: event.target.value })}
            />
          </label>
          <label>
            Ano final{' '}
            <input
              type="number"
              min={1500}
              max={2100}
              value={filters.yearTo}
              onChange={(event) => setFilters({ ...filters, yearTo: event.target.value })}
            />
          </label>
          <label>
            <input
              type="checkbox"
              checked={filters.openAccess}
              onChange={(event) => setFilters({ ...filters, openAccess: event.target.checked })}
            />{' '}
            Somente acesso aberto
          </label>
        </div>
      </form>

      {loading && <p role="status">Buscando...</p>}
      {error && <p className="status-offline" role="alert">{error}</p>}

      {!loading && data && (
        <section>
          <p>
            {data.total === 0
              ? 'Nenhum resultado encontrado.'
              : `${data.total.toLocaleString('pt-BR')} resultados`}
          </p>
          {data.results.map((publication) => (
            <PublicationCard key={publication.id} publication={publication} />
          ))}
          {data.total > 10 && (
            <nav className="pages">
              <button
                disabled={data.page === 1}
                onClick={() => search(applied.term, data.page - 1, applied.filters)}
              >
                Anterior
              </button>
              <span>Página {data.page}</span>
              <button
                disabled={data.page >= Math.min(500, Math.ceil(data.total / 10))}
                onClick={() => search(applied.term, data.page + 1, applied.filters)}
              >
                Próxima
              </button>
            </nav>
          )}
        </section>
      )}
    </main>
  )
}
