import { useEffect, useState } from 'react'
import PublicationCard from '../components/common/PublicationCard'
import GraticuleMap from '../components/layout/GraticuleMap'
import { checkHealth } from '../services/health'
import { searchPublications, type Filters } from '../services/publications'
import { readSearch, toUrl, type Search } from '../services/searchUrl'
import type { SearchResult } from '../types/publication'
import SortSelect from '../components/common/SortSelect'
import './Home.css'

const noFilters: Filters = { yearFrom: '', yearTo: '', openAccess: false }
const topics = ['machine learning', 'banco de dados', 'saúde mental', 'sistemas de recomendação']

type Result = { data?: SearchResult; error?: string }

export default function Home() {
  const [offline, setOffline] = useState(false)
  const [search, setSearch] = useState<Search | null>(readSearch)
  const [result, setResult] = useState<Result | null>(null)
  const [query, setQuery] = useState(() => readSearch()?.term ?? '')
  const [filters, setFilters] = useState<Filters>(() => readSearch()?.filters ?? noFilters)
  const [formError, setFormError] = useState('')

  function show(next: Search | null) {
    setSearch(next)
    setResult(null)
    setFormError('')
    setQuery(next?.term ?? '')
    setFilters(next?.filters ?? noFilters)
    window.scrollTo(0, 0)
  }

  function navigate(next: Search | null) {
    window.history.pushState({ inApp: true }, '', toUrl(next))
    show(next)
  }

  function goBack() {
    if (window.history.state?.inApp) window.history.back()
    else navigate(null)
  }

  useEffect(() => {
    checkHealth().then((ok) => setOffline(!ok))
  }, [])

  useEffect(() => {
    const onPopState = () => show(readSearch())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    if (!search) return
    let active = true
    searchPublications(search.term, search.page, search.filters)
      .then((data) => active && setResult({ data }))
      .catch(() => active && setResult({ error: 'Não foi possível buscar. Tente novamente.' }))
    return () => {
      active = false
    }
  }, [search])

  function submit(term: string) {
    if (term.length < 2) return
    const { yearFrom, yearTo } = filters
    if (yearFrom && yearTo && Number(yearFrom) > Number(yearTo)) {
      setFormError('O ano inicial deve ser menor ou igual ao ano final.')
      return
    }
    navigate({ term, page: 1, filters })
  }

  const compact = search !== null || formError !== ''
  const loading = search !== null && result === null
  const data = result?.data
  const error = formError || result?.error

  return (
    <main>
      <header className="hero">
        <div className="hero-inner">
          <div className="topbar">
            <button className="brand" onClick={() => navigate(null)}>
              ATLAS
            </button>
            {search && (
              <button className="back" onClick={goBack}>
                Voltar
              </button>
            )}
          </div>

          {!compact && (
            <div className="intro">
              <div>
                <h1>Encontre a pesquisa por trás de qualquer assunto</h1>
                <p>Busque publicações científicas do mundo todo, veja quem as escreveu e quantas vezes foram citadas.</p>
              </div>
              <GraticuleMap />
            </div>
          )}

          <form
            onSubmit={(event) => {
              event.preventDefault()
              submit(query.trim())
            }}
          >
            <div className="search">
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="O que você quer pesquisar?"
                aria-label="Buscar publicações"
                minLength={2}
                maxLength={200}
                required
              />
              <button type="submit">Buscar</button>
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

          {!compact && (
            <div className="topics">
              <span>Experimente:</span>
              {topics.map((topic) => (
                <button key={topic} onClick={() => submit(topic)}>
                  {topic}
                </button>
              ))}
            </div>
          )}

          {offline && (
            <p className="notice" role="alert">
              A busca está indisponível. Verifique se o servidor está ligado.
            </p>
          )}
        </div>
      </header>

      {compact && (
        <section className="results">
          {loading && !formError && <p role="status">Buscando...</p>}
          {error && <p className="error" role="alert">{error}</p>}
          {!formError && search && data && (
            <>
              <SortSelect />
              <p className="count">
                {data.total === 0
                  ? 'Nenhum resultado. Tente outro termo ou remova os filtros.'
                  : `${data.total.toLocaleString('pt-BR')} resultados`}
              </p>
              {data.results.map((publication) => (
                <PublicationCard key={publication.id} publication={publication} />
              ))}
              {data.total > 10 && (
                <nav className="pages">
                  <button
                    disabled={data.page === 1}
                    onClick={() => navigate({ ...search, page: data.page - 1 })}
                  >
                    Anterior
                  </button>
                  <span>Página {data.page}</span>
                  <button
                    disabled={data.page >= Math.min(500, Math.ceil(data.total / 10))}
                    onClick={() => navigate({ ...search, page: data.page + 1 })}
                  >
                    Próxima
                  </button>
                </nav>
              )}
            </>
          )}
        </section>
      )}
    </main>
  )
}

