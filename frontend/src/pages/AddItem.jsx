
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './AddItem.css'

function AddItem() {
  const navigate = useNavigate()

  const token = localStorage.getItem('token')

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    itemCondition: ''
  })

  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')

    if (!token) {
      navigate('/login')
      return
    }

    try {
      setLoading(true)

      const response = await fetch(
        'https://reusehub-production.up.railway.app/api/items/add',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(formData)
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
          `Unable to add item. Server error: ${response.status}`
        )
      }

      setMessage('Item added successfully!')

      setFormData({
        name: '',
        description: '',
        category: '',
        itemCondition: ''
      })

    } catch (error) {
      console.error('Add item error:', error)
      setMessage(error.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="add-item-container">
      <div className="add-item-card">

        <h1>Add New Item</h1>

        <p>
          Share your unused resources with other students.
        </p>

        <form onSubmit={handleSubmit}>

          <label>Item Name</label>

          <input
            type="text"
            name="name"
            placeholder="Enter item name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <label>Description</label>

          <textarea
            name="description"
            placeholder="Describe your item"
            value={formData.description}
            onChange={handleChange}
          />

          <label>Category</label>

          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
          >
            <option value="">Select Category</option>
            <option value="Books">Books</option>
            <option value="Electronics">Electronics</option>
            <option value="Lab Equipment">Lab Equipment</option>
            <option value="Stationery">Stationery</option>
            <option value="Other">Other</option>
          </select>

          <label>Item Condition</label>

          <select
            name="itemCondition"
            value={formData.itemCondition}
            onChange={handleChange}
            required
          >
            <option value="">Select Condition</option>
            <option value="New">New</option>
            <option value="Excellent">Excellent</option>
            <option value="Good">Good</option>
            <option value="Fair">Fair</option>
          </select>

          <button
            type="submit"
            disabled={loading}
          >
            {loading ? 'Adding Item...' : 'Add Item'}
          </button>

        </form>

        {message && (
          <p className="add-item-message">
            {message}
          </p>
        )}

      </div>
    </div>
  )
}

export default AddItem
