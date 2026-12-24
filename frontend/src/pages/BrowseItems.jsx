
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './BrowseItems.css'

function BrowseItems() {
  const navigate = useNavigate()

  const [items, setItems] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [requestingItemId, setRequestingItemId] = useState(null)
  const [requestMessages, setRequestMessages] = useState({})

  const token = localStorage.getItem('token')

  let currentStudent = null

  try {
    currentStudent = JSON.parse(localStorage.getItem('student') || 'null')
  } catch {
    currentStudent = null
  }

  const authHeaders = {
    Authorization: `Bearer ${token}`
  }

  useEffect(() => {
    if (!token || !currentStudent) {
      navigate('/login')
      return
    }

    fetchItems()
  }, [])

  async function fetchItems() {
    try {
      setLoading(true)
      setError('')

      const response = await fetch(
        'https://reusehub-production.up.railway.app/api/items/available',
        { headers: authHeaders }
      )

      if (!response.ok) {
        throw new Error(
          response.status === 401 || response.status === 403
            ? 'Your session is invalid. Please log in again.'
            : 'Unable to load items. Please try again.'
        )
      }

      const data = await response.json()

      if (!Array.isArray(data)) {
        throw new Error('Invalid response received from the server.')
      }

      setItems(data)
    } catch (error) {
      console.error('Browse items error:', error)
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleRequest(item) {
    if (!currentStudent || !token) {
      navigate('/login')
      return
    }

    if (String(item.owner?.id) === String(currentStudent.id)) {
      return
    }

    setRequestingItemId(item.id)

    setRequestMessages(prev => ({
      ...prev,
      [item.id]: ''
    }))

    try {
      const response = await fetch(
        `https://reusehub-production.up.railway.app/api/requests/item/${item.id}`,
        {
          method: 'POST',
          headers: authHeaders
        }
      )

      const responseText = await response.text()
      let data = {}

      if (responseText) {
        try {
          data = JSON.parse(responseText)
        } catch {
          data = { message: responseText }
        }
      }

      if (!response.ok) {
        throw new Error(
          data.message ||
          data.error ||
          'Unable to request this item. Please try again.'
        )
      }

      setRequestMessages(prev => ({
        ...prev,
        [item.id]: 'Request sent successfully!'
      }))
    } catch (error) {
      setRequestMessages(prev => ({
        ...prev,
        [item.id]: error.message
      }))
    } finally {
      setRequestingItemId(null)
    }
  }

  function openItemDetails(item) {
    navigate(`/item/${item.id}`)
  }

  function goToDashboard() {
    navigate('/dashboard')
  }

  const categories = [
    'All',
    'Books',
    'Electronics',
    'Lab Equipment',
    'Stationery',
    'Other'
  ]

  const filteredItems = items.filter(item => {
    const searchText = search.trim().toLowerCase()

    const matchesSearch =
      (item.name || '').toLowerCase().includes(searchText) ||
      (item.description || '').toLowerCase().includes(searchText) ||
      (item.category || '').toLowerCase().includes(searchText)

    const matchesCategory =
      category === 'All' || item.category === category

    return matchesSearch && matchesCategory
  })

  if (loading) {
    return (
      <div className="browse-container">
        <div className="browse-empty">
          <div className="browse-empty-icon">♻️</div>
          <h3>Loading resources...</h3>
          <p>Please wait while we find available items.</p>
          <button className="back-dashboard-btn" onClick={goToDashboard}>
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="browse-container">
        <div className="browse-empty">
          <div className="browse-empty-icon">⚠️</div>
          <h3>Unable to load resources</h3>
          <p className="browse-error">{error}</p>
          <button className="retry-btn" onClick={fetchItems}>
            Try Again
          </button>
          <button className="back-dashboard-btn" onClick={goToDashboard}>
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="browse-container">
      <div className="browse-header">
        <p className="browse-tag">COMMUNITY RESOURCE SHARING</p>
        <h1>Browse Resources</h1>
        <p>
          Discover useful resources shared by students.
          Find what you need and give items a second life.
        </p>
      </div>

      <div className="browse-filters">
        <input
          type="text"
          placeholder="Search by item name, description or category..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="search-input"
          aria-label="Search resources"
        />

        <select
          value={category}
          onChange={e => setCategory(e.target.value)}
          className="category-select"
          aria-label="Filter by category"
        >
          {categories.map(cat => (
            <option key={cat} value={cat}>
              {cat === 'All' ? 'All Categories' : cat}
            </option>
          ))}
        </select>
      </div>

      <div className="browse-back-section">
        <button className="back-dashboard-btn" onClick={goToDashboard}>
          Back to Dashboard
        </button>
      </div>

      <div className="browse-results">
        <div>
          <h2>Available Resources</h2>
          <p>Explore items shared by your community.</p>
        </div>
        <span>
          {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'} found
        </span>
      </div>

      {filteredItems.length === 0 ? (
        <div className="browse-empty">
          <div className="browse-empty-icon">📦</div>
          <h3>No resources found</h3>
          <p>
            {items.length === 0
              ? 'No resources have been shared yet. Be the first to contribute!'
              : 'We could not find any matching resources. Try another search or category.'}
          </p>

          {(search || category !== 'All') && (
            <button
              className="clear-filter-btn"
              onClick={() => {
                setSearch('')
                setCategory('All')
              }}
            >
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <div className="browse-items-grid">
          {filteredItems.map(item => {
            const isOwner =
              String(currentStudent?.id) === String(item.owner?.id)

            return (
              <div
                className="browse-item-card"
                key={item.id}
                onClick={() => openItemDetails(item)}
                role="button"
                tabIndex={0}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    openItemDetails(item)
                  }
                }}
              >
                <div className="browse-item-top">
                  <span className="item-category">
                    {item.category || 'General'}
                  </span>
                  <span className="available-status">
                    {item.status || 'Available'}
                  </span>
                </div>

                <h3>{item.name}</h3>

                <div className="item-details">
                  <p>
                    <strong>Condition:</strong>{' '}
                    {item.itemCondition || 'Not specified'}
                  </p>
                  <p>
                    <strong>Description:</strong>{' '}
                    {item.description || 'No description available.'}
                  </p>
                  <p>
                    <strong>Shared by:</strong>{' '}
                    {item.owner?.name || 'Student'}
                  </p>
                </div>

                <div className="browse-card-footer">
                  <span>♻️ Reuse and reduce waste</span>
                </div>

                <div className="request-action">
                  <button
                    className="view-details-btn"
                    onClick={e => {
                      e.stopPropagation()
                      openItemDetails(item)
                    }}
                  >
                    View Details
                  </button>

                  {isOwner ? (
                    <button
                      className="request-btn"
                      disabled
                      onClick={e => e.stopPropagation()}
                    >
                      Your Item
                    </button>
                  ) : (
                    <button
                      className="request-btn"
                      onClick={e => {
                        e.stopPropagation()
                        handleRequest(item)
                      }}
                      disabled={requestingItemId === item.id}
                    >
                      {requestingItemId === item.id
                        ? 'Sending...'
                        : 'Request Item'}
                    </button>
                  )}

                  {requestMessages[item.id] && (
                    <p className="request-message" role="status">
                      {requestMessages[item.id]}
                    </p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default BrowseItems
