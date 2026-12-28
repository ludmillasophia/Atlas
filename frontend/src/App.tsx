import { useEffect, useState } from 'react'
import Home from './pages/Home'
import PublicationDetail from './pages/PublicationDetail'
import { readArticleId } from './services/articleUrl'

function App() {
  const [articleId, setArticleId] = useState(readArticleId)

  useEffect(() => {
    const onPopState = () => setArticleId(readArticleId())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  return articleId ? <PublicationDetail id={articleId} /> : <Home />
}

export default App
