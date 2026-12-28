import { useEffect, useState } from 'react'
import { closeArticle } from '../services/articleUrl'
import { getPublication } from '../services/publications'
import type { PublicationDetail as Detail } from '../types/publication'
import './Home.css'
import './PublicationDetail.css'

const WEAK_TOPIC = 0.3

type Result = { id: string; data?: Detail; error?: string }

export default function PublicationDetail({ id }: { id: string }) {
  const [result, setResult] = useState<Result | null>(null)

  useEffect(() => {
    let active = true
    window.scrollTo(0, 0)
    getPublication(id)
      .then((data) => active && setResult({ id, data }))
      .catch((error: Error) => active && setResult({ id, error: error.message }))
    return () => {
      active = false
    }
  }, [id])

  const current = result?.id === id ? result : null
  const data = current?.data

  return (
    <main>
      <header className="hero">
        <div className="hero-inner topbar">
          <a className="brand" href={window.location.pathname}>
            ATLAS
          </a>
          <button className="back" onClick={closeArticle}>
            Voltar
          </button>
        </div>
      </header>

      <article className="detail">
        {!current && <p role="status">Carregando...</p>}
        {current?.error && <p className="error" role="alert">{current.error}</p>}

        {data && (
          <>
            <h1>{data.title}</h1>
            <p>{data.authors.join(', ') || 'Autores não informados'}</p>
            <p className="meta">{[data.year, data.source].filter(Boolean).join(', ')}</p>

            <dl className="numbers">
              <div><dt>Citações</dt><dd>{data.cited_by_count.toLocaleString('pt-BR')}</dd></div>
              <div><dt>Referências</dt><dd>{data.references_count}</dd></div>
              <div><dt>Acesso aberto</dt><dd>{data.is_open_access ? 'Sim' : 'Não'}</dd></div>
            </dl>

            {data.doi && (
              <a href={data.doi} target="_blank" rel="noreferrer">
                Ver publicação original
              </a>
            )}

            <h2>Resumo</h2>
            <p>{data.abstract ?? 'A OpenAlex não disponibiliza o resumo desta publicação.'}</p>

            {data.keywords.length > 0 && (
              <>
                <h2>Palavras-chave</h2>
                <ul className="chips">
                  {data.keywords.map((keyword) => (
                    <li key={keyword}>{keyword}</li>
                  ))}
                </ul>
              </>
            )}

            {data.topics.length > 0 && (
              <>
                <h2>Temas</h2>
                <p className="meta">
                  Classificação automática da OpenAlex. A pontuação vai de 0 a 1; abaixo de 0,30 marcamos como
                  ligação fraca.
                </p>
                <ul className="topic-list">
                  {data.topics.map((topic) => (
                    <li key={topic.name} className={topic.score < WEAK_TOPIC ? 'weak' : ''}>
                      <span>{topic.name}</span>
                      <span>
                        {topic.score.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}
                        {topic.score < WEAK_TOPIC && ' (ligação fraca)'}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        )}
      </article>
    </main>
  )
}
