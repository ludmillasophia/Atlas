const API_URL = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000'

export async function checkHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_URL}/api/v1/health`)
    if (!response.ok) return false
    const data = await response.json()
    return data.status === 'healthy'
  } catch {
    return false
  }
}
