
import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import './ReceivedRequests.css'

function ReceivedRequests() {
  const [receivedRequests, setReceivedRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [processingId, setProcessingId] = useState(null)

  let student = null

  try {
    student = JSON.parse(localStorage.getItem('student'))
  } catch {
    student = null
  }

  const token = localStorage.getItem('token')

  useEffect(() => {
    if (student && token) {
      fetchReceivedRequests()
    }
  }, [])

  async function fetchReceivedRequests() {
    try {
      setLoading(true)
      setError('')

      const response = await fetch(
        'https://reusehub-production.up.railway.app/api/requests/owner',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      if (!response.ok) {
        throw new Error('Unable to load received requests.')
      }

      const data = await response.json()
      setReceivedRequests(data)
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  async function handleRequestAction(requestId, action) {
    try {
      setMessage('')
      setError('')
      setProcessingId(requestId)

      const response = await fetch(
        `https://reusehub-production.up.railway.app/api/requests/${requestId}/${action}`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      if (!response.ok) {
        throw new Error(`Unable to ${action} this request.`)
      }

      setMessage(
        action === 'accept'
          ? 'Request accepted successfully.'
          : 'Request rejected successfully.'
      )

      await fetchReceivedRequests()
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setProcessingId(null)
    }
  }

  if (!student || !token) {
    return <Navigate to="/login" replace />
  }

  const pendingCount = receivedRequests.filter(
    request => (request.status || 'PENDING').toUpperCase() === 'PENDING'
  ).length

  const acceptedCount = receivedRequests.filter(
    request => (request.status || '').toUpperCase() === 'ACCEPTED'
  ).length

  const rejectedCount = receivedRequests.filter(
    request => (request.status || '').toUpperCase() === 'REJECTED'
  ).length

  return (
    <div className="received-requests-page">

      <div className="received-requests-header">
        <div className="received-requests-heading-content">
          <span className="received-requests-tag">
            REQUEST MANAGEMENT
          </span>

          <h1>Received Requests</h1>

          <p>
            Manage requests from students interested in your shared items.
            Review each request and respond to your community.
          </p>
        </div>
      </div>

      <div className="received-requests-navigation">
        <Link to="/dashboard">
          ← Back to Dashboard
        </Link>
      </div>

      {!loading && !error && receivedRequests.length > 0 && (
        <div className="received-summary">

          <div className="received-summary-card">
            <span>Total Requests</span>
            <h2>{receivedRequests.length}</h2>
          </div>

          <div className="received-summary-card pending-summary">
            <span>Pending</span>
            <h2>{pendingCount}</h2>
          </div>

          <div className="received-summary-card accepted-summary">
            <span>Accepted</span>
            <h2>{acceptedCount}</h2>
          </div>

          <div className="received-summary-card rejected-summary">
            <span>Rejected</span>
            <h2>{rejectedCount}</h2>
          </div>

        </div>
      )}

      {message && (
        <div className="received-requests-success">
          <span>✓</span>
          {message}
        </div>
      )}

      {error && (
        <div className="received-requests-error">
          <p>{error}</p>

          <button onClick={fetchReceivedRequests}>
            Try Again
          </button>
        </div>
      )}

      {loading ? (
        <div className="received-requests-empty">
          <div className="received-loader"></div>
          <h3>Loading requests...</h3>
          <p>Please wait while we fetch your requests.</p>
        </div>
      ) : !error && receivedRequests.length === 0 ? (
        <div className="received-requests-empty">
          <div className="received-empty-icon">♻</div>

          <h2>No requests received yet</h2>

          <p>
            When students request your shared items, their requests
            will appear here. Share useful resources to get started.
          </p>

          <Link to="/my-items" className="received-browse-button">
            View My Shared Items
          </Link>
        </div>
      ) : !error ? (
        <div className="received-requests-list">

          <div className="received-list-heading">
            <div>
              <h2>Request Activity</h2>
              <p>Review and manage requests for your shared resources.</p>
            </div>

            <span>{receivedRequests.length} Requests</span>
          </div>

          <div className="received-requests-grid">

            {receivedRequests.map((request) => {
              const status = (
                request.status || 'PENDING'
              ).toUpperCase()

              return (
                <div className="received-request-card" key={request.id}>

                  <div className="received-request-top">
                    <span className="received-request-label">
                      RESOURCE REQUEST
                    </span>

                    <span className={`received-request-status ${status}`}>
                      <span className="received-status-dot"></span>
                      {status}
                    </span>
                  </div>

                  <div className="received-item-info">
                    <div className="received-item-icon">♻</div>

                    <div>
                      <h2>{request.item?.name || 'Item'}</h2>
                      <span>Your Shared Resource</span>
                    </div>
                  </div>

                  <div className="received-requester-section">
                    <span className="received-section-title">
                      STUDENT INFORMATION
                    </span>

                    <div className="received-detail-row">
                      <span className="received-detail-icon">👤</span>

                      <div>
                        <span className="received-detail-label">
                          Requested By
                        </span>
                        <p>{request.requester?.name || 'Student'}</p>
                      </div>
                    </div>

                    <div className="received-detail-row">
                      <span className="received-detail-icon">✉</span>

                      <div>
                        <span className="received-detail-label">
                          Email Address
                        </span>
                        <p className="received-email">
                          {request.requester?.email || 'Not available'}
                        </p>
                      </div>
                    </div>

                    <div className="received-detail-row">
                      <span className="received-detail-icon">📅</span>

                      <div>
                        <span className="received-detail-label">
                          Requested On
                        </span>
                        <p>
                          {request.requestedAt
                            ? new Date(request.requestedAt).toLocaleDateString()
                            : 'Not available'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className={`received-status-message ${status}`}>
                    {status === 'PENDING' && (
                      <>
                        <strong>Awaiting your response</strong>
                        <p>Review this request and choose whether to accept or reject it.</p>
                      </>
                    )}

                    {status === 'ACCEPTED' && (
                      <>
                        <strong>Request accepted</strong>
                        <p>You have approved this student's request.</p>
                      </>
                    )}

                    {status === 'REJECTED' && (
                      <>
                        <strong>Request rejected</strong>
                        <p>This request was not approved.</p>
                      </>
                    )}

                    {!['PENDING', 'ACCEPTED', 'REJECTED'].includes(status) && (
                      <>
                        <strong>Request status</strong>
                        <p>Current status: {status}</p>
                      </>
                    )}
                  </div>

                  {status === 'PENDING' && (
                    <div className="received-request-actions">

                      <button
                        className="received-accept-button"
                        onClick={() => handleRequestAction(request.id, 'accept')}
                        disabled={processingId !== null}
                      >
                        {processingId === request.id ? 'Processing...' : '✓ Accept Request'}
                      </button>

                      <button
                        className="received-reject-button"
                        onClick={() => handleRequestAction(request.id, 'reject')}
                        disabled={processingId !== null}
                      >
                        {processingId === request.id ? 'Processing...' : '✕ Reject'}
                      </button>

                    </div>
                  )}

                </div>
              )
            })}

          </div>
        </div>
      ) : null}

    </div>
  )
}

export default ReceivedRequests
