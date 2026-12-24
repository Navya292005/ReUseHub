
import { useEffect, useState } from 'react'
import { Navigate, Link } from 'react-router-dom'
import './Dashboard.css'

function Dashboard() {
  let student = null

  try {
    student = JSON.parse(localStorage.getItem('student'))
  } catch {
    student = null
  }

  const token = localStorage.getItem('token')

  const [myItems, setMyItems] = useState([])
  const [availableItems, setAvailableItems] = useState(0)
  const [receivedRequests, setReceivedRequests] = useState([])
  const [myRequests, setMyRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  async function fetchDashboardData() {
    try {
      setLoading(true)
      setMessage('')

      const authHeaders = {
        Authorization: `Bearer ${token}`
      }

      const myItemsResponse = await fetch(
        'https://reusehub-production.up.railway.app/api/items/my-items',
        { headers: authHeaders }
      )

      if (!myItemsResponse.ok) {
        throw new Error('Unable to load your shared items.')
      }

      const myItemsData = await myItemsResponse.json()
      setMyItems(myItemsData)

      const availableResponse = await fetch(
        'https://reusehub-production.up.railway.app/api/items/available',
        { headers: authHeaders }
      )

      if (!availableResponse.ok) {
        throw new Error('Unable to load available items.')
      }

      const availableData = await availableResponse.json()
      setAvailableItems(availableData.length)

      const receivedResponse = await fetch(
        'https://reusehub-production.up.railway.app/api/requests/owner',
        { headers: authHeaders }
      )

      if (!receivedResponse.ok) {
        throw new Error('Unable to load received requests.')
      }

      const receivedData = await receivedResponse.json()
      setReceivedRequests(receivedData)

      const myRequestsResponse = await fetch(
        'https://reusehub-production.up.railway.app/api/requests/requester',
        { headers: authHeaders }
      )

      if (!myRequestsResponse.ok) {
        throw new Error('Unable to load your requests.')
      }

      const myRequestsData = await myRequestsResponse.json()
      setMyRequests(myRequestsData)

    } catch (error) {
      console.error('Dashboard error:', error)
      setMessage(error.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (student && token) {
      fetchDashboardData()
    } else {
      setLoading(false)
    }
  }, [])

  if (!student || !token) {
    return <Navigate to="/login" replace />
  }

  const pendingReceived = receivedRequests.filter(
    request => request.status?.toLowerCase() === 'pending'
  ).length

  const pendingMyRequests = myRequests.filter(
    request => request.status?.toLowerCase() === 'pending'
  ).length

  return (
    <div className="dashboard-container">

      <section className="dashboard-welcome">
        <div className="welcome-content">
          <p className="welcome-tag">♻️ STUDENT PORTAL</p>

          <h1>Welcome back, {student.name}!</h1>

          <p className="welcome-description">
            Your community sharing journey starts here.
            Share unused resources, discover useful items
            and help build a sustainable community.
          </p>

          <Link to="/add-item" className="welcome-add-btn">
            Share an Item
          </Link>
        </div>

        <div className="welcome-illustration">
          <div className="welcome-icon-circle">
            <span>♻️</span>
          </div>
          <p>Share more.</p>
          <p>Waste less.</p>
        </div>
      </section>

      <section className="dashboard-overview">

        <div className="dashboard-section-title">
          <h2>Your Dashboard</h2>
          <p>
            Everything you need to manage your shared resources.
            Select a section to explore.
          </p>
        </div>

        {loading ? (
          <div className="dashboard-loading">
            <div className="dashboard-spinner"></div>
            <p>Loading your dashboard...</p>
          </div>
        ) : !message ? (

          <div className="dashboard-cards">

            <Link to="/my-items" className="dashboard-card">
              <div className="card-icon icon-blue">📦</div>
              <h3>My Shared Items</h3>
              <h2>{myItems.length}</h2>
              <p>View and manage the resources you have shared.</p>
              <span className="card-open">View My Items</span>
            </Link>

            <Link to="/browse" className="dashboard-card">
              <div className="card-icon icon-green">♻️</div>
              <h3>Available Items</h3>
              <h2>{availableItems}</h2>
              <p>Explore resources available to reuse.</p>
              <span className="card-open">Browse Items</span>
            </Link>

            <Link to="/received-requests" className="dashboard-card">
              <div className="card-icon icon-purple">🤝</div>
              <h3>Received Requests</h3>
              <h2>{receivedRequests.length}</h2>
              <p>{pendingReceived} pending requests need your attention.</p>
              <span className="card-open">View Requests</span>
            </Link>

            <Link to="/my-requests" className="dashboard-card">
              <div className="card-icon icon-orange">📋</div>
              <h3>My Requests</h3>
              <h2>{myRequests.length}</h2>
              <p>{pendingMyRequests} requests are awaiting a response.</p>
              <span className="card-open">Track Requests</span>
            </Link>

            <Link to="/add-item" className="dashboard-card">
              <div className="card-icon icon-teal">＋</div>
              <h3>Share an Item</h3>
              <h2 className="card-action-title">Add New</h2>
              <p>Give your unused items a new life.</p>
              <span className="card-open">Add Item</span>
            </Link>

          </div>

        ) : (
          <div className="dashboard-error">
            <p>⚠️ {message}</p>
            <button onClick={fetchDashboardData}>
              Try Again
            </button>
          </div>
        )}

      </section>

      <section className="dashboard-info-banner">
        <div className="info-banner-icon">♻️</div>
        <div>
          <h3>Make a difference with ReUseHub</h3>
          <p>
            Share resources, reduce waste and build a
            stronger, more sustainable community.
          </p>
        </div>
      </section>

      <footer className="dashboard-footer">
        © 2026 ReUseHub. Community Resource Sharing Platform.
      </footer>

    </div>
  )
}

export default Dashboard
