import { useState } from 'react'
import { requestApi } from '../api'

function CategoryManager({ categories, onChanged }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')

  async function addCategory(event) {
    event.preventDefault()
    setError('')
    try {
      const category = await requestApi('/categorias', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre: name, descripcion: description }),
      })
      onChanged([...categories, category].sort((a, b) => a.nombre.localeCompare(b.nombre)))
      setName('')
      setDescription('')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function deleteCategory(category) {
    if (!window.confirm(`¿Eliminar la categoría "${category.nombre}"?`)) return
    setError('')
    try {
      await requestApi(`/categorias/${category.id_categoria}`, { method: 'DELETE' })
      onChanged(categories.filter((item) => item.id_categoria !== category.id_categoria))
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <section>
      <h2>Categorías</h2>
      <form onSubmit={addCategory}>
        <input placeholder="Nombre" value={name} onChange={(event) => setName(event.target.value)} required />
        <input placeholder="Descripción" value={description} onChange={(event) => setDescription(event.target.value)} />
        <button type="submit">Agregar categoría</button>
      </form>
      <ul>{categories.map((category) => <li key={category.id_categoria}>{category.nombre} <button type="button" onClick={() => deleteCategory(category)}>Eliminar</button></li>)}</ul>
      {error && <p>{error}</p>}
    </section>
  )
}

export default CategoryManager
