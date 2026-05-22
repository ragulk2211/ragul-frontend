import { useState, useEffect } from "react"
import Navbar from "../../components/common/Navbar"
import FoodCard from "../../components/menu/FoodCard"

const API_BASE_URL = "http://localhost:5000"

function Burgers() {
  const [burgers, setBurgers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchBurgers = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/menu?category=burger`)
        if (!res.ok) throw new Error("Failed to fetch burgers")
        const data = await res.json()
        setBurgers(data)
      } catch (err) {
        setError(err.message)
        console.error("Error fetching burgers:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchBurgers()
  }, [])

  return (
    <>
      <Navbar />

      <div className="food-grid">
        {loading ? (
          <p>Loading burgers...</p>
        ) : error ? (
          <p>Error: {error}</p>
        ) : burgers.length === 0 ? (
          <p>No burgers available</p>
        ) : (
          burgers.map((item) => (
            <FoodCard key={item._id} item={item} />
          ))
        )}
      </div>
    </>
  )
}

export default Burgers