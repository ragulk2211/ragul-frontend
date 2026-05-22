import { useState, useEffect } from "react"
import Navbar from "../../components/common/Navbar"
import FoodCard from "../../components/menu/FoodCard"
import "../../styles/menu.css"

const API_BASE_URL = "http://localhost:5000"

function Deserts() {
  const [deserts, setDeserts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchDeserts = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/menu?category=desert`)
        if (!res.ok) throw new Error("Failed to fetch deserts")
        const data = await res.json()
        setDeserts(data)
      } catch (err) {
        setError(err.message)
        console.error("Error fetching deserts:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchDeserts()
  }, [])

  return (
    <>
      <Navbar />

      <div className="food-grid">
        {loading ? (
          <p>Loading deserts...</p>
        ) : error ? (
          <p>Error: {error}</p>
        ) : deserts.length === 0 ? (
          <p>No deserts available</p>
        ) : (
          deserts.map((item) => (
            <FoodCard key={item._id} item={item} />
          ))
        )}
      </div>
    </>
  )
}

export default Deserts
