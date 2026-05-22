import { useState, useEffect } from "react"
import Navbar from "../../components/common/Navbar"
import FoodCard from "../../components/menu/FoodCard"
import "../../styles/menu.css"

const API_BASE_URL = "http://localhost:5000"

function Breakfast() {
  const [breakfastItems, setBreakfastItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchBreakfast = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/menu?category=breakfast`)
        if (!res.ok) throw new Error("Failed to fetch breakfast items")
        const data = await res.json()
        setBreakfastItems(data)
      } catch (err) {
        setError(err.message)
        console.error("Error fetching breakfast items:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchBreakfast()
  }, [])

  return (
    <>
      <Navbar />

      <div className="food-grid">
        {loading ? (
          <p>Loading breakfast items...</p>
        ) : error ? (
          <p>Error: {error}</p>
        ) : breakfastItems.length === 0 ? (
          <p>No breakfast items available</p>
        ) : (
          breakfastItems.map((item) => (
            <FoodCard key={item._id} item={item} />
          ))
        )}
      </div>
    </>
  )
}

export default Breakfast