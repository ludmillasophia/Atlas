import { useEffect, useState } from 'react'
import PublicationCard from '../components/common/PublicationCard'
import { checkHealth } from '../services/health'
import { searchPublications } from '../services/publications'
import type { SearchResult } from '../types/publication'
import './Home.css'

type Status = 'checking' | 'online' | 'offline'

const messages: Record<Status, string> = {
  checking: 'Verificando a API...',
  online: 'API no ar',
  offline: 'API fora do ar',
}

export default function Home() {
  const [status, setStatus] = useState<Status>('checking')
  const [query, setQuery] = useState('')
  const [term, setTerm] = useState('')
  const [data, setData] = useState<SearchResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    checkHealth().then((ok) => setStatus(ok ? 'online' : 'offline'))
  }, [])

  async function search(text: string, page: number) {
    if (text.length < 2 || loading) return
    setTerm(text)
    setLoading(true)
    setError('')
    try {
      setData(await searchPublications(text, page))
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
        className="search"
        onSubmit={(event) => {
          event.preventDefault()
          search(query.trim(), 1)
        }}
      >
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
              <button disabled={data.page === 1} onClick={() => search(term, data.page - 1)}>
                Anterior
              </button>
              <span>Página {data.page}</span>
              <button
                disabled={data.page >= Math.min(500, Math.ceil(data.total / 10))}
                onClick={() => search(term, data.page + 1)}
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
