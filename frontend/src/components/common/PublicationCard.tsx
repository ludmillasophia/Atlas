import type { Publication } from '../../types/publication'

export default function PublicationCard({ publication }: { publication: Publication }) {
  const { title, authors, year, source, cited_by_count, doi, is_open_access } = publication
  const names = authors.slice(0, 3).join(', ') + (authors.length > 3 ? ' et al.' : '')

  return (
    <article className="card">
      <h2>{title}</h2>
      <p>{names || 'Autores não informados'}</p>
      <p>{[year, source].filter(Boolean).join(' · ')}</p>
      <p>
        {cited_by_count.toLocaleString('pt-BR')} citações
        {is_open_access && ' · Acesso aberto'}
      </p>
      {doi && (
        <a href={doi} target="_blank" rel="noreferrer">
          Ver publicação
        </a>
      )}
    </article>
  )
}
