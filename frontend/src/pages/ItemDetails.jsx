
import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import './ItemDetails.css'

function ItemDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [requesting, setRequesting] = useState(false)
  const [requestMessage, setRequestMessage] = useState('')

  const token = localStorage.getItem('token')

  let currentStudent = null

  try {
    currentStudent = JSON.parse(
      localStorage.getItem('student') || 'null'
    )
  } catch {
    currentStudent = null
  }

  useEffect(() => {
    if (!token || !currentStudent) {
      navigate('/login')
      return
    }

    fetchItemDetails()
  }, [id])

  async function fetchItemDetails() {
    try {
      setLoading(true)
      setError('')
      setItem(null)

      const headers = {
        Authorization: `Bearer ${token}`
      }

      const [availableResponse, myItemsResponse] = await Promise.all([
        fetch('https://reusehub-production.up.railway.app/api/items/available', {
          headers
        }),

        fetch('https://reusehub-production.up.railway.app/api/items/my-items', {
          headers
        })
      ])

      if (!availableResponse.ok && !myItemsResponse.ok) {
        throw new Error('Unable to load item details.')
      }

      let availableItems = []
      let myItems = []

      if (availableResponse.ok) {
        availableItems = await availableResponse.json()
      }

      if (myItemsResponse.ok) {
        myItems = await myItemsResponse.json()
      }

      if (!Array.isArray(availableItems)) {
        availableItems = []
      }

      if (!Array.isArray(myItems)) {
        myItems = []
      }

      const allItems = [...availableItems, ...myItems]

      const selectedItem = allItems.find(
        currentItem => String(currentItem.id) === String(id)
      )

      if (!selectedItem) {
        throw new Error(
          'Item not found. Please go back and try again.'
        )
      }

      setItem(selectedItem)

    } catch (err) {
      console.error('Item details error:', err)
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  async function handleRequest() {
    if (!currentStudent || !token) {
      navigate('/login')
      return
    }

    if (String(item?.owner?.id) === String(currentStudent.id)) {
      return
    }

    setRequesting(true)
    setRequestMessage('')

    try {
      const response = await fetch(
        `https://reusehub-production.up.railway.app/api/requests/item/${item.id}`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          }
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

      setRequestMessage('Your request has been sent successfully!')

    } catch (err) {
      setRequestMessage(err.message)
    } finally {
      setRequesting(false)
    }
  }

  if (loading) {
    return (
      <div className="item-details-page">
        <div className="details-status">
          <div className="details-loader"></div>
          <p>Loading item details...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="item-details-page">
        <div className="details-error">
          <div className="error-icon">!</div>

          <h2>Unable to display item</h2>

          <p>{error}</p>

          <button onClick={() => navigate('/browse')}>
            Back to Browse Resources
          </button>
        </div>
      </div>
    )
  }

  const isOwner =
    String(currentStudent?.id) === String(item.owner?.id)

  return (
    <div className="item-details-page">

      <div className="details-breadcrumb">
        <Link to={isOwner ? '/my-items' : '/browse'}>
          {isOwner ? 'My Shared Items' : 'Browse Resources'}
        </Link>

        <span className="breadcrumb-separator">/</span>

        <span>{item.name}</span>
      </div>

      <div className="details-heading">
        <span className="details-tag">RESOURCE DETAILS</span>

        <h1>Explore this resource</h1>

        <p>
          Find out more about this shared item and connect with
          your college community.
        </p>
      </div>

      <div className="item-details-layout">

        <main className="details-main-card">

          <div className="details-top">
            <span className="details-category">
              {item.category || 'General'}
            </span>

            <span className="details-status-badge">
              <span className="status-dot"></span>
              {item.status || 'Available'}
            </span>
          </div>

          <div className="details-icon">
            ♻️
          </div>

          <h2 className="details-item-name">
            {item.name}
          </h2>

          <p className="details-subtitle">
            Shared with the community through ReUseHub.
          </p>

          <div className="details-divider"></div>

          <section className="details-section">
            <h3>About this item</h3>

            <p className="details-description">
              {item.description || 'No description available.'}
            </p>
          </section>

          <div className="details-divider"></div>

          <section className="details-section">
            <h3>Item Information</h3>

            <div className="details-information">

              <div className="information-row">
                <div className="information-label">
                  <span>▦</span>
                  Category
                </div>

                <strong>
                  {item.category || 'Not specified'}
                </strong>
              </div>

              <div className="information-row">
                <div className="information-label">
                  <span>✦</span>
                  Condition
                </div>

                <strong>
                  {item.itemCondition || 'Not specified'}
                </strong>
              </div>

              <div className="information-row">
                <div className="information-label">
                  <span>●</span>
                  Availability
                </div>

                <strong>
                  {item.status || 'Available'}
                </strong>
              </div>

            </div>
          </section>

        </main>

        <aside className="details-sidebar">

          <div className="owner-card">

            <p className="owner-label">
              RESOURCE CONTRIBUTOR
            </p>

            <div className="owner-profile">

              <div className="owner-avatar">
                {(item.owner?.name || 'S')
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <div className="owner-profile-info">
                <h3>
                  {item.owner?.name || 'Student'}
                </h3>

                <p>Community Member</p>
              </div>

            </div>

            <div className="details-divider"></div>

            <div className="owner-description">
              <span className="owner-description-icon">♻</span>

              <p>
                This resource has been shared by a member of your
                college community. Request it if you need it.
              </p>
            </div>

            {isOwner ? (
              <button
                className="details-request-btn owner-item-btn"
                disabled
              >
                Your Shared Item
              </button>
            ) : (
              <button
                className="details-request-btn"
                onClick={handleRequest}
                disabled={requesting}
              >
                {requesting
                  ? 'Sending Request...'
                  : 'Request This Item'}
              </button>
            )}

            {requestMessage && (
              <p className="details-request-message">
                {requestMessage}
              </p>
            )}

          </div>

          <div className="details-note">
            <span className="details-note-icon">🌱</span>

            <div>
              <h4>Make a difference</h4>

              <p>
                Reuse resources, reduce waste, and make a positive
                difference in your community.
              </p>
            </div>
          </div>

        </aside>

      </div>

      <button
        className="back-to-browse"
        onClick={() => navigate(isOwner ? '/my-items' : '/browse')}
      >
        Back to {isOwner ? 'My Shared Items' : 'Browse Resources'}
      </button>

    </div>
  )
}

export default ItemDetails
