
import './MyItems.css'
import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'

function MyItems() {
  const [myItems, setMyItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [savingId, setSavingId] = useState(null)

  const [editForm, setEditForm] = useState({
    name: '',
    description: '',
    category: '',
    itemCondition: ''
  })

  let student = null

  try {
    student = JSON.parse(localStorage.getItem('student'))
  } catch {
    student = null
  }

  const token = localStorage.getItem('token')

  useEffect(() => {
    if (student && token) {
      fetchMyItems()
    }
  }, [])

  async function fetchMyItems() {
    try {
      setLoading(true)
      setError('')

      const response = await fetch(
        'https://reusehub-production.up.railway.app/api/items/my-items',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      if (!response.ok) {
        throw new Error('Unable to load your shared items.')
      }

      const data = await response.json()
      setMyItems(data)

    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  function handleEdit(item) {
    setEditingId(item.id)
    setMessage('')
    setError('')

    setEditForm({
      name: item.name || '',
      description: item.description || '',
      category: item.category || '',
      itemCondition: item.itemCondition || ''
    })
  }

  function handleEditChange(e) {
    setEditForm({
      ...editForm,
      [e.target.name]: e.target.value
    })
  }

  async function handleUpdate(e, itemId) {
    e.preventDefault()

    try {
      setSavingId(itemId)
      setMessage('')
      setError('')

      const response = await fetch(
        `https://reusehub-production.up.railway.app/api/items/${itemId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(editForm)
        }
      )

      if (!response.ok) {
        throw new Error('Unable to update this item. Please try again.')
      }

      setMessage('Item updated successfully!')
      setEditingId(null)

      await fetchMyItems()

    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setSavingId(null)
    }
  }

  async function handleDelete(itemId) {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this item?'
    )

    if (!confirmDelete) return

    try {
      setDeletingId(itemId)
      setMessage('')
      setError('')

      const response = await fetch(
        `https://reusehub-production.up.railway.app/api/items/${itemId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      if (!response.ok) {
        throw new Error('Unable to delete this item.')
      }

      setMessage('Item deleted successfully.')
      await fetchMyItems()

    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setDeletingId(null)
    }
  }

  if (!student || !token) {
    return <Navigate to="/login" replace />
  }

  const totalItems = myItems.length

  const availableItems = myItems.filter(
    item => !item.status || item.status.toLowerCase() === 'available'
  ).length

  return (
    <div className="my-items-page">

      <div className="my-items-header">
        <div>
          <p className="my-items-tag">YOUR CONTRIBUTIONS</p>

          <h1>My Shared Items</h1>

          <p>
            Manage the resources you have shared with your college community.
          </p>
        </div>

        <Link to="/add-item" className="add-item-button">
          + Share New Item
        </Link>
      </div>

      <div className="my-items-navigation">
        <Link to="/dashboard">
          ← Back to Dashboard
        </Link>
      </div>

      {!loading && !error && myItems.length > 0 && (
        <div className="my-items-summary">
          <div className="my-items-summary-card">
            <span>Total Shared Items</span>
            <h2>{totalItems}</h2>
          </div>

          <div className="my-items-summary-card">
            <span>Available Items</span>
            <h2>{availableItems}</h2>
          </div>
        </div>
      )}

      {message && (
        <p className="my-items-success">{message}</p>
      )}

      {error && (
        <div className="my-items-error-section">
          <p className="my-items-error">{error}</p>

          <button
            className="my-items-retry-button"
            onClick={fetchMyItems}
          >
            Try Again
          </button>
        </div>
      )}

      {loading ? (
        <div className="my-items-loading">
          <div className="my-items-spinner"></div>
          <h3>Loading your shared items...</h3>
          <p>Please wait while we fetch your resources.</p>
        </div>
      ) : !error && myItems.length === 0 ? (
        <div className="my-items-empty">
          <div className="my-items-empty-icon">♻️</div>

          <h2>No shared items yet</h2>

          <p>
            You haven't shared any resources. Start by sharing an item
            with your college community.
          </p>

          <Link to="/add-item" className="add-item-button">
            + Share Your First Item
          </Link>
        </div>
      ) : !error ? (
        <div className="my-items-grid">

          {myItems.map((item) => (
            <div className="my-item-card" key={item.id}>

              <div className="my-item-card-top">
                <span className="my-item-category">
                  {item.category || 'General'}
                </span>

                <span className="my-item-status">
                  {item.status || 'Available'}
                </span>
              </div>

              {editingId === item.id ? (

                <form
                  className="my-item-edit-form"
                  onSubmit={(e) => handleUpdate(e, item.id)}
                >
                  <h2>Edit Item</h2>

                  <label htmlFor={`edit-name-${item.id}`}>
                    Item Name
                  </label>

                  <input
                    id={`edit-name-${item.id}`}
                    type="text"
                    name="name"
                    value={editForm.name}
                    onChange={handleEditChange}
                    required
                  />

                  <label htmlFor={`edit-description-${item.id}`}>
                    Description
                  </label>

                  <textarea
                    id={`edit-description-${item.id}`}
                    name="description"
                    value={editForm.description}
                    onChange={handleEditChange}
                    maxLength={1000}
                    rows={4}
                  />

                  <label htmlFor={`edit-category-${item.id}`}>
                    Category
                  </label>

                  <input
                    id={`edit-category-${item.id}`}
                    type="text"
                    name="category"
                    value={editForm.category}
                    onChange={handleEditChange}
                    required
                  />

                  <label htmlFor={`edit-condition-${item.id}`}>
                    Condition
                  </label>

                  <input
                    id={`edit-condition-${item.id}`}
                    type="text"
                    name="itemCondition"
                    value={editForm.itemCondition}
                    onChange={handleEditChange}
                    required
                  />

                  <div className="my-item-actions">
                    <button
                      type="submit"
                      className="my-item-view-button"
                      disabled={savingId === item.id}
                    >
                      {savingId === item.id ? 'Saving...' : 'Save Changes'}
                    </button>

                    <button
                      type="button"
                      className="my-item-delete-button"
                      onClick={() => setEditingId(null)}
                      disabled={savingId === item.id}
                    >
                      Cancel
                    </button>
                  </div>

                </form>

              ) : (

                <>
                  <div className="my-item-content">
                    <h2>{item.name}</h2>

                    <p className="my-item-condition">
                      <strong>Condition:</strong>{' '}
                      {item.itemCondition || 'Not specified'}
                    </p>

                    <p className="my-item-description">
                      {item.description || 'No description available.'}
                    </p>
                  </div>

                  <div className="my-item-actions">
                    <Link
                      to={`/item/${item.id}`}
                      className="my-item-view-button"
                    >
                      View Details
                    </Link>

                    <button
                      className="my-item-edit-button"
                      onClick={() => handleEdit(item)}
                    >
                      Edit
                    </button>

                    <button
                      className="my-item-delete-button"
                      onClick={() => handleDelete(item.id)}
                      disabled={deletingId === item.id}
                    >
                      {deletingId === item.id ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </>

              )}

            </div>
          ))}

        </div>
      ) : null}

    </div>
  )
}

export default MyItems
