import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate
} from 'react-router-dom'

import { useState, useEffect } from 'react'

import BrowseItems from './pages/BrowseItems'
import ItemDetails from './pages/ItemDetails'
import Register from './pages/Register'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import AddItem from './pages/AddItem'
import MyItems from './pages/MyItems'
import ReceivedRequests from './pages/ReceivedRequests'
import MyRequests from './pages/MyRequests'

import './App.css'

function Home() {
  return (
    <>
      <section className="hero-section">

        <div className="hero-content">

          <p className="hero-tagline">
            COMMUNITY RESOURCE SHARING PLATFORM
          </p>

          <h1>
            Share More.
            <br />
            <span>Waste Less.</span>
          </h1>

          <p className="hero-description">
            Give your unused resources a second life.
            Share, exchange and reuse items with your
            college community.
          </p>

          <div className="hero-buttons">

            <Link to="/register">
              <button className="get-started-btn">
                Get Started
              </button>
            </Link>

            <Link to="/browse">
              <button className="browse-btn">
                Browse Resources
              </button>
            </Link>

          </div>

        </div>

      </section>

      <section className="features-section">

        <div className="features-heading">

          <p className="features-tag">
            WHAT WE OFFER
          </p>

          <h2>
            Everything You Need to
            <span> Share and Reuse</span>
          </h2>

          <p>
            A simple way to connect people, share useful resources
            and reduce unnecessary waste in your college community.
          </p>

        </div>

        <div className="features-grid">

          <div className="feature-card">

            <div className="feature-icon">♻</div>

            <h3>Share Unused Items</h3>

            <p>
              Share books, electronics and other useful items
              with students who need them.
            </p>

          </div>

          <div className="feature-card">

            <div className="feature-icon">🔍</div>

            <h3>Browse Resources</h3>

            <p>
              Explore available resources shared by other
              students in your college community.
            </p>

          </div>

          <div className="feature-card">

            <div className="feature-icon">🤝</div>

            <h3>Request Items</h3>

            <p>
              Find useful items and send requests to their
              owners easily.
            </p>

          </div>

          <div className="feature-card">

            <div className="feature-icon">📋</div>

            <h3>Manage Requests</h3>

            <p>
              Track your sent requests and manage requests
              received for your shared items.
            </p>

          </div>

        </div>

      </section>

      <section className="home-cta">

        <div>

          <h2>
            Have Something to Share?
          </h2>

          <p>
            Give your unused items a new purpose.
            Start sharing with your community today.
          </p>

        </div>

        <Link to="/register">
          <button className="cta-button">
            Join ReUseHub
          </button>
        </Link>

      </section>
    </>
  )
}

function Navbar() {
  const navigate = useNavigate()
  const [student, setStudent] = useState(null)

  useEffect(() => {
    function updateStudent() {
      try {
        const savedStudent = localStorage.getItem('student')

        setStudent(
          savedStudent ? JSON.parse(savedStudent) : null
        )
      } catch {
        setStudent(null)
      }
    }

    updateStudent()

    window.addEventListener('storage', updateStudent)

    return () => {
      window.removeEventListener('storage', updateStudent)
    }
  }, [])

  function handleLogout() {
    localStorage.removeItem('student')
    localStorage.removeItem('token')

    setStudent(null)

    navigate('/login')
  }

  return (
    <nav className="navbar">

      <Link to="/" className="logo-link">

        <span className="logo-icon">
          ♻
        </span>

        <div className="logo-content">

          <span className="logo-text">
            ReUseHub
          </span>

          <span className="logo-subtitle">
            Community Resource Sharing & Reuse Platform
          </span>

        </div>

      </Link>

      <div className="nav-links">

        <Link to="/">
          Home
        </Link>

        <Link to="/browse">
          Browse Items
        </Link>

        {student ? (
          <>

            <Link to="/dashboard">
              Dashboard
            </Link>

            <span>
              Welcome, {student.name}
            </span>

            <button onClick={handleLogout}>
              Logout
            </button>

          </>
        ) : (
          <>

            <Link to="/login">
              Login
            </Link>

            <Link to="/register" className="nav-register">
              Register
            </Link>

          </>
        )}

      </div>

    </nav>
  )
}

function Footer() {
  return (
    <footer className="site-footer">

      <div className="footer-content">

        <div className="footer-brand">

          <Link to="/" className="footer-logo">
            <span>♻</span>
            ReUseHub
          </Link>

          <p>
            Community Resource Sharing & Reuse Platform.
            Give unused items a second life by sharing
            resources with your college community.
          </p>

        </div>

        <div className="footer-links">

          <h3>Quick Links</h3>

          <Link to="/">Home</Link>
          <Link to="/browse">Browse Items</Link>
          <Link to="/register">Create Account</Link>
          <Link to="/login">Login</Link>

        </div>

        <div className="footer-links">

          <h3>Explore</h3>

          <Link to="/add-item">Share an Item</Link>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/my-items">My Shared Items</Link>
          <Link to="/my-requests">My Requests</Link>

        </div>

      </div>

      <div className="footer-bottom">

        <p>
          © {new Date().getFullYear()} ReUseHub. All rights reserved.
        </p>

        <p>
          Share Resources. Build Community. Reduce Waste.
        </p>

      </div>

    </footer>
  )
}

function App() {
  return (
    <BrowserRouter>

      <div className="app">

        <Navbar />

        <Routes>

          <Route path="/" element={<Home />} />
          <Route path="/browse" element={<BrowseItems />} />
          <Route path="/item/:id" element={<ItemDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/my-items" element={<MyItems />} />
          <Route path="/received-requests" element={<ReceivedRequests />} />
          <Route path="/my-requests" element={<MyRequests />} />
          <Route path="/add-item" element={<AddItem />} />

        </Routes>

        <Footer />

      </div>

    </BrowserRouter>
  )
}

export default App