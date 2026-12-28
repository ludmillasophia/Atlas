import { articleUrl, openArticle } from '../../services/articleUrl'
import type { Publication } from '../../types/publication'

export default function PublicationCard({ publication }: { publication: Publication }) {
  const { id, title, authors, year, source, cited_by_count, doi, is_open_access } = publication
  const names = authors.slice(0, 3).join(', ') + (authors.length > 3 ? ' et al.' : '')

  return (
    <article className="card">
      <h2>
        <a
          href={articleUrl(id)}
          onClick={(event) => {
            if (event.ctrlKey || event.metaKey || event.shiftKey) return
            event.preventDefault()
            openArticle(id)
          }}
        >
          {title}
        </a>
      </h2>
      <p>{names || 'Autores não informados'}</p>
      <p>{[year, source].filter(Boolean).join(', ')}</p>
      <p>
        {cited_by_count.toLocaleString('pt-BR')} citações
        {is_open_access && ', acesso aberto'}
      </p>
      {doi && (
        <a href={doi} target="_blank" rel="noreferrer">
          Ver publicação original
        </a>
      )}
    </article>
  )
}
