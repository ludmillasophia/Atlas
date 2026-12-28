export function articleUrl(id: string): string {
  const params = new URLSearchParams(window.location.search)
  params.set('artigo', id)
  return `?${params}`
}

export function readArticleId(): string | null {
  const id = new URLSearchParams(window.location.search).get('artigo')
  return id && /^W\d+$/.test(id) ? id : null
}

function go(url: string) {
  window.history.pushState({ inApp: true }, '', url)
  window.dispatchEvent(new PopStateEvent('popstate'))
}

export function openArticle(id: string) {
  go(articleUrl(id))
}

export function closeArticle() {
  if (window.history.state?.inApp) {
    window.history.back()
    return
  }
  const params = new URLSearchParams(window.location.search)
  params.delete('artigo')
  go(params.size ? `?${params}` : window.location.pathname)
}
