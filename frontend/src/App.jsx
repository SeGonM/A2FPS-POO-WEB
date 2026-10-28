import { useEffect, useState } from 'react'

function App() {
  const [health, setHealth] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const apiUrl = import.meta.env.VITE_API_URL

    fetch(`${apiUrl}/health`)
      .then(async (response) => {
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.db || 'La API respondió con un error.')
        }

        return data
      })
      .then(setHealth)
      .catch((requestError) => {
        setError(requestError.message)
      })
  }, [])

  return (
    <main>
      <h1>A2FPS</h1>
      <p>Base del frontend con React y Vite</p>
      {health && (
        <p className="success">
          API conectada: {health.ok ? 'correcto' : 'error'} | Base de datos:{' '}
          {health.db}
        </p>
      )}
      {!health && !error && <p>Comprobando conexión con la API...</p>}
      {error && <p className="error">No se pudo conectar con la API: {error}</p>}
    </main>
  )
}

export default App
