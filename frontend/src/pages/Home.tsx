import { useEffect, useState } from 'react'
import { checkHealth } from '../services/health'
import './Home.css'

type Status = 'checking' | 'online' | 'offline'

const messages: Record<Status, string> = {
  checking: 'Verificando a API...',
  online: 'API no ar',
  offline: 'API fora do ar',
}

export default function Home() {
  const [status, setStatus] = useState<Status>('checking')

  useEffect(() => {
    checkHealth().then((ok) => setStatus(ok ? 'online' : 'offline'))
  }, [])

  return (
    <main className="home">
      <h1>ATLAS</h1>
      <p>Descubra publicações, autores e conceitos científicos.</p>
      <p className={`status status-${status}`} role="status">
        {messages[status]}
      </p>
    </main>
  )
}
