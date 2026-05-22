import { useState, useEffect } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import "../../styles/restaurantMenu.css";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function RestaurantMenu() {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();

  // Support both /restaurant/:id and /restaurant?restaurant=id
  const queryParams = new URLSearchParams(location.search);
  const restaurantId = params.id || queryParams.get("restaurant") || queryParams.get("restaurantId");

  const [restaurant, setRestaurant] = useState(null);
  const [menuCategories, setMenuCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!restaurantId) {
      setError("ed. Please scan a valid QR code.")
      setLoading(false)
      return
    }

    const fetchRestaurantData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch restaurant details
        const restaurantRes = await fetch(`${API_BASE}/restaurants/${restaurantId}`)
        const restaurantData = await restaurantRes.json()

        if (!restaurantRes.ok || !restaurantData.success) {
          throw new Error(restaurantData.message || "Restaurant not found")
        }

        setRestaurant(restaurantData.data)

        // Fetch categories for this restaurant
        const categoriesRes = await fetch(`${API_BASE}/categories?restaurantId=${restaurantId}&status=active`)
        const categoriesData = await categoriesRes.json()

        if (categoriesRes.ok && categoriesData.success) {
          setMenuCategories(categoriesData.data || [])
        }

      } catch (err) {
        console.error("Failed to load restaurant:", err)
        setError(err.message || "Failed to load restaurant menu")
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurantData();
  }, [restaurantId]);

  const handleCategoryClick = (categoryId, categoryName) => {
    navigate(`/menu/items?restaurant=${restaurantId}&category=${categoryId}&name=${encodeURIComponent(categoryName)}`);
  };

  if (loading) {
    return (
      <div className="restaurant-menu-container">
        <div className="loading-skeleton">
          <div className="skeleton-header"></div>
          <div className="skeleton-categories">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="skeleton-category"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !restaurant) {
    return (
      <div className="restaurant-menu-container">
        <div className="error-state">
          <p>{error || "Restaurant not found"}</p>
          <button onClick={() => navigate(-1)} className="back-btn">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="restaurant-menu-container">
      {/* Hero Section */}
      <div className="restaurant-hero">
        <img
          src={restaurant.image?.url || restaurant.image || "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format"}
          alt={restaurant.name}
          className="restaurant-hero-image"
        />
        <div className="restaurant-hero-overlay"></div>

        <button className="back-button" onClick={() => navigate(-1)}>
          ← Back
        </button>

        <div className="restaurant-info">
          <span className="restaurant-tagline">{restaurant.tagline || "WELCOME"}</span>
          <h1 className="restaurant-name">{restaurant.name}</h1>
          <div className="restaurant-cuisine">
            <span className="cuisine-badge">{restaurant.cuisine || restaurant.cuisineType}</span>
          </div>
          <div className="restaurant-meta">
            {restaurant.rating && <span className="rating">⭐ {restaurant.rating}</span>}
            {restaurant.address && <span className="location">📍 {restaurant.address}</span>}
          </div>
        </div>
      </div>

      {/* Menu Categories */}
      <div className="menu-categories-section">
        <h2 className="categories-title">Explore Our Menu</h2>

        {menuCategories.length === 0 ? (
          <div className="empty-categories">
            <p>No menu categories available yet.</p>
          </div>
        ) : (
          <div className="categories-grid">
            {menuCategories.map((category) => (
              <div
                key={category._id}
                className="category-card"
                onClick={() => handleCategoryClick(category._id, category.name)}
              >
                <div className="category-icon-wrapper">
                  {category.image?.url ? (
                    <img src={category.image.url} alt={category.name} className="category-img" />
                  ) : (
                    <span className="category-icon">🍽️</span>
                  )}
                </div>
                <div className="category-content">
                  <h3 className="category-name">{category.name}</h3>
                  {category.description && (
                    <p className="category-description">{category.description}</p>
                  )}
                </div>
                <button className="category-arrow">→</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default RestaurantMenu;