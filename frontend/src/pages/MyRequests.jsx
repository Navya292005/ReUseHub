
import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import './MyRequests.css'

function MyRequests() {
  const [myRequests, setMyRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  let student = null

  try {
    student = JSON.parse(localStorage.getItem('student'))
  } catch {
    student = null
  }

  const token = localStorage.getItem('token')

  useEffect(() => {
    if (student && token) {
      fetchMyRequests()
    }
  }, [])

  async function fetchMyRequests() {
    try {
      setLoading(true)
      setError('')

      const response = await fetch(
        'https://reusehub-production.up.railway.app/api/requests/requester',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      if (!response.ok) {
        throw new Error('Unable to load your requests.')
      }

      const data = await response.json()
      setMyRequests(data)
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  if (!student || !token) {
    return <Navigate to="/login" replace />
  }

  const pendingCount = myRequests.filter(
    request => (request.status || 'PENDING').toUpperCase() === 'PENDING'
  ).length

  const acceptedCount = myRequests.filter(
    request => (request.status || '').toUpperCase() === 'ACCEPTED'
  ).length

  const rejectedCount = myRequests.filter(
    request => (request.status || '').toUpperCase() === 'REJECTED'
  ).length

  return (
    <div className="my-requests-page">

      <div className="my-requests-header">
        <div className="my-requests-heading-content">
          <span className="my-requests-tag">YOUR ACTIVITY</span>
          <h1>My Requests</h1>
          <p>
            Keep track of the resources you've requested from your community.
            Stay updated on every request.
          </p>
        </div>

        <Link to="/browse" className="browse-items-button">
          + Browse Items
        </Link>
      </div>

      <div className="my-requests-navigation">
        <Link to="/dashboard">
          ← Back to Dashboard
        </Link>
      </div>

      {!loading && !error && myRequests.length > 0 && (
        <div className="request-summary">
          <div className="request-summary-card">
            <span className="summary-label">Total Requests</span>
            <h2>{myRequests.length}</h2>
          </div>

          <div className="request-summary-card pending-summary">
            <span className="summary-label">Pending</span>
            <h2>{pendingCount}</h2>
          </div>

          <div className="request-summary-card accepted-summary">
            <span className="summary-label">Accepted</span>
            <h2>{acceptedCount}</h2>
          </div>

          <div className="request-summary-card rejected-summary">
            <span className="summary-label">Rejected</span>
            <h2>{rejectedCount}</h2>
          </div>
        </div>
      )}

      {error && (
        <div className="my-requests-error">
          <p>{error}</p>
          <button onClick={fetchMyRequests}>
            Try Again
          </button>
        </div>
      )}

      {loading ? (
        <div className="my-requests-empty">
          <div className="request-loader"></div>
          <h3>Loading your requests...</h3>
          <p>Please wait while we fetch your activity.</p>
        </div>
      ) : !error && myRequests.length === 0 ? (
        <div className="my-requests-empty">
          <div className="empty-request-icon">♻</div>
          <h2>No requests yet</h2>
          <p>
            You haven't requested any items yet. Explore available
            community resources and request something you need.
          </p>
          <Link to="/browse" className="browse-items-button">
            Browse Available Items
          </Link>
        </div>
      ) : !error ? (
        <div className="my-requests-list">
          <div className="my-requests-list-heading">
            <div>
              <h2>Request History</h2>
              <p>View the latest status of your item requests.</p>
            </div>
            <span>{myRequests.length} Requests</span>
          </div>

          <div className="my-requests-grid">
            {myRequests.map((request) => {
              const status = (
                request.status || 'PENDING'
              ).toUpperCase()

              return (
                <div className="my-request-card" key={request.id}>
                  <div className="my-request-top">
                    <span className="my-request-label">
                      RESOURCE REQUEST
                    </span>

                    <span className={`my-request-status ${status}`}>
                      <span className="status-dot"></span>
                      {status}
                    </span>
                  </div>

                  <div className="my-request-item-info">
                    <div className="request-item-icon">♻</div>
                    <div>
                      <h2>{request.item?.name || 'Item'}</h2>
                      <span>Community Resource</span>
                    </div>
                  </div>

                  <div className="my-request-details">
                    <div className="request-detail-row">
                      <span className="detail-icon">👤</span>
                      <div>
                        <span className="detail-label">Item Owner</span>
                        <p>
                          {request.item?.owner?.name ||
                            request.owner?.name ||
                            'Not available'}
                        </p>
                      </div>
                    </div>

                    <div className="request-detail-row">
                      <span className="detail-icon">📅</span>
                      <div>
                        <span className="detail-label">Requested On</span>
                        <p>
                          {request.requestedAt
                            ? new Date(request.requestedAt).toLocaleDateString()
                            : 'Not available'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className={`my-request-status-message ${status}`}>
                    {status === 'PENDING' && (
                      <>
                        <strong>Waiting for response</strong>
                        <p>Your request is waiting for the owner's approval.</p>
                      </>
                    )}

                    {status === 'ACCEPTED' && (
                      <>
                        <strong>Request accepted!</strong>
                        <p>The owner has accepted your request.</p>
                      </>
                    )}

                    {status === 'REJECTED' && (
                      <>
                        <strong>Request not accepted</strong>
                        <p>The owner has rejected your request.</p>
                      </>
                    )}

                    {!['PENDING', 'ACCEPTED', 'REJECTED'].includes(status) && (
                      <>
                        <strong>Request status</strong>
                        <p>Your request status is {status}.</p>
                      </>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default MyRequests
