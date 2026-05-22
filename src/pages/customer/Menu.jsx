import { useEffect, useState, useRef } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  Typography,
  Button,
  Spin,
  Empty,
  Modal,
  message,
  Badge,
  Divider,
  Drawer,
  Input,
  Dropdown,
  Tooltip,
  Popconfirm,
  Row,
  Col
} from "antd";
import {
  ShoppingCartOutlined,
  PlusOutlined,
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  ClockCircleOutlined,
  FireOutlined,
  MenuOutlined,
  CloseOutlined,
  UpOutlined,
  SearchOutlined,
  ArrowLeftOutlined,
  FilterOutlined,
  DownOutlined
} from "@ant-design/icons";
import "../../styles/menu.css";

const API_BASE_URL = import.meta.env.VITE_API_URL?.replace("/api", "") || "http://localhost:5000";
const { Text, Title } = Typography;
const PLACEHOLDER_IMAGE = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&h=200&fit=crop";

// ─── Safe image resolver ────────────────────────────────────────────────────
const resolveImageUrl = (image) => {
  if (!image) return null;
  if (typeof image === "string" && image.trim() !== "") return image.trim();
  if (
    typeof image === "object" &&
    !Array.isArray(image) &&
    typeof image.url === "string" &&
    image.url.trim() !== ""
  ) {
    return image.url.trim();
  }
  return null;
};

// ─── KEY FIX: Extract category name from a menu item ───────────────────────
// After .populate("categoryId", "name"), categoryId becomes { _id: "...", name: "Burger" }
// This handles BOTH the populated object AND a plain ObjectId string fallback
const getCategoryName = (item, catMap) => {
  // Case 1: Populated object — { _id: "...", name: "Burger" }
  if (item.categoryId && typeof item.categoryId === "object" && item.categoryId.name) {
    return item.categoryId.name;
  }
  // Case 2: Plain ObjectId string — look up in catMap built from /api/categories
  if (item.categoryId) {
    const id =
      typeof item.categoryId === "object"
        ? item.categoryId._id?.toString()
        : item.categoryId.toString();
    if (catMap[id]) return catMap[id];
  }
  // Case 3: Old string-based category field
  if (item.category) return item.category;
  // Fallback
  return "Others";
};

function Menu() {
  const navigate = useNavigate();
  const { restaurantId } = useParams();
  const [searchParams] = useSearchParams();
  const categoryParam = searchParams.get("category");

  const [activeCategory, setActiveCategory] = useState("");
  const [menuData, setMenuData] = useState({});
  const [originalData, setOriginalData] = useState({});
  const [foodTypeFilter, setFoodTypeFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [categoryMap, setCategoryMap] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFood, setSelectedFood] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [cartDrawerVisible, setCartDrawerVisible] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [pulseAnimation, setPulseAnimation] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const [isHeaderHidden, setIsHeaderHidden] = useState(false);
  const [imageErrors, setImageErrors] = useState({});
  const categoryRefs = useRef({});
  const categoryTabsRef = useRef(null);
  const searchHeaderRef = useRef(null);

  // ─── Storage ───────────────────────────────────────────────────────────────
  useEffect(() => {
    loadCartFromStorage();
    loadFavoritesFromStorage();
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
      const searchHeaderHeight = searchHeaderRef.current?.offsetHeight || 56;
      setIsHeaderHidden(window.scrollY > searchHeaderHeight);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleCategoryScroll = () => {
      const categories = Object.keys(menuData);
      for (let i = categories.length - 1; i >= 0; i--) {
        const category = categories[i];
        const element = categoryRefs.current[category];
        if (element && element.getBoundingClientRect().top <= 100) {
          setActiveCategory(category);
          break;
        }
      }
    };
    window.addEventListener("scroll", handleCategoryScroll);
    return () => window.removeEventListener("scroll", handleCategoryScroll);
  }, [menuData]);

  const loadCartFromStorage = () => {
    try {
      const saved = localStorage.getItem("cart");
      if (saved) setCartItems(JSON.parse(saved));
    } catch (e) {
      console.error("Error loading cart:", e);
    }
  };

  const loadFavoritesFromStorage = () => {
    try {
      const saved = localStorage.getItem("favorites");
      if (saved) setFavorites(JSON.parse(saved));
    } catch (e) {
      console.error("Error loading favorites:", e);
    }
  };

  const handleStorageChange = (e) => {
    if (e.key === "cart") loadCartFromStorage();
    if (e.key === "favorites") loadFavoritesFromStorage();
  };

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cartItems));
    localStorage.setItem("favorites", JSON.stringify(favorites));
    window.dispatchEvent(new Event("storage"));
  }, [cartItems, favorites]);

  const cartCount = cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const cartTotal = cartItems.reduce((sum, item) => {
    const price =
      item.discount > 0
        ? item.price - (item.price * item.discount) / 100
        : item.price;
    return sum + price * (item.quantity || 1);
  }, 0);

  // ─── Image helpers ─────────────────────────────────────────────────────────
  const handleImageError = (itemId) => {
    setImageErrors((prev) => ({ ...prev, [itemId]: true }));
  };

  const getImageSrc = (food) => {
    if (imageErrors[food._id]) return PLACEHOLDER_IMAGE;
    const url = resolveImageUrl(food.image);
    if (!url) return PLACEHOLDER_IMAGE;
    return url.startsWith("http") ? url : `${API_BASE_URL}/uploads/${url}`;
  };

  const getCartImageSrc = (item) => {
    const url = resolveImageUrl(item.image);
    if (!url) return PLACEHOLDER_IMAGE;
    return url.startsWith("http") ? url : `${API_BASE_URL}/uploads/${url}`;
  };

  const getModalImageSrc = (food) => {
    const url = resolveImageUrl(food.image);
    if (!url) return PLACEHOLDER_IMAGE;
    return url.startsWith("http") ? url : `${API_BASE_URL}/uploads/${url}`;
  };

  // ─── Cart actions ──────────────────────────────────────────────────────────
  const addToCart = (item) => {
    setCartItems((prev) => {
      const existing = prev.find((c) => c._id === item._id);
      if (existing) {
        return prev.map((c) =>
          c._id === item._id ? { ...c, quantity: (c.quantity || 1) + 1 } : c
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
    setPulseAnimation(true);
    setTimeout(() => setPulseAnimation(false), 600);
    message.success(`${item.name} added to cart!`);
  };

  const removeFromCart = (itemId) => {
    Modal.confirm({
      title: "Remove Item",
      content: "Are you sure you want to remove this item from cart?",
      okText: "Yes",
      cancelText: "No",
      okButtonProps: { danger: true },
      onOk: () => {
        setCartItems((prev) => prev.filter((item) => item._id !== itemId));
        message.success("Item removed from cart");
      },
    });
  };

  const updateQuantity = (itemId, newQty) => {
    if (newQty < 1) {
      removeFromCart(itemId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item._id === itemId ? { ...item, quantity: newQty } : item
      )
    );
  };

  const proceedToCheckout = () => {
    if (cartItems.length === 0) {
      message.warning("Your cart is empty");
      return;
    }
    setCartDrawerVisible(false);
    navigate("/cart");
  };

  // ─── Fetch menu ────────────────────────────────────────────────────────────
  useEffect(() => {
    fetchMenu();
  }, [restaurantId, categoryParam]);

  const fetchMenu = async () => {
    setIsLoading(true);
    try {
      if (!restaurantId) {
        setMenuData({});
        setOriginalData({});
        message.error("Restaurant not specified");
        return;
      }

      // Step 1: fetch categories to build catMap { id -> name }
      let catMap = {};
      try {
        const catRes = await fetch(
          `${API_BASE_URL}/api/categories?restaurantId=${restaurantId}`
        );
        const catBody = await catRes.json();
        const cats = catBody?.data || [];
        cats.forEach((cat) => {
          catMap[cat._id] = cat.name;
        });
        setCategoryMap(catMap);
      } catch (e) {
        console.error("Category fetch error:", e);
      }

      // Step 2: fetch menu items
      let url = `${API_BASE_URL}/api/menu`;
      const params = [`restaurantId=${restaurantId}`];
      if (categoryParam) params.push(`category=${categoryParam}`);
      url += `?${params.join("&")}`;

      const res = await fetch(url);
      const body = await res.json();
      const data = body?.data || [];

      console.log(`[Menu] Fetched ${data.length} items for restaurant ${restaurantId}`);

      // Step 3: group items by category name
      // ─── FIXED: use getCategoryName() which handles populated objects ───────
      const grouped = {};
      data.forEach((item) => {
        const categoryName = getCategoryName(item, catMap);
        if (!grouped[categoryName]) grouped[categoryName] = [];
        grouped[categoryName].push(item);
      });

      console.log("[Menu] Grouped categories:", Object.keys(grouped));

      // Step 4: sort categories in preferred order
      const categoryOrder = [
        "Burgers", "Pizza", "Salad", "Rajasthani",
        "Arabic Food", "Starters", "Soups", "Others",
      ];
      const sortedGrouped = {};
      // First add known categories (case-insensitive match)
      categoryOrder.forEach((preferred) => {
        const match = Object.keys(grouped).find(
          (k) => k.toLowerCase() === preferred.toLowerCase()
        );
        if (match) sortedGrouped[match] = grouped[match];
      });
      // Then add any remaining categories not in the order list
      Object.keys(grouped).forEach((cat) => {
        if (!sortedGrouped[cat]) sortedGrouped[cat] = grouped[cat];
      });

      setMenuData(sortedGrouped);
      setOriginalData(sortedGrouped);

      const firstCategory = Object.keys(sortedGrouped)[0];
      if (firstCategory) setActiveCategory(firstCategory);
    } catch (error) {
      console.error("Menu load error:", error);
      message.error("Failed to load menu");
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Filter effect ─────────────────────────────────────────────────────────
  useEffect(() => {
    let filtered = { ...originalData };

    if (foodTypeFilter !== "all") {
      const typeFiltered = {};
      Object.keys(originalData).forEach((category) => {
        const matched = originalData[category].filter((item) => {
          const ft = item.foodType?.toLowerCase() || "";
          if (foodTypeFilter === "veg") return ft === "veg" || ft === "vegetarian" || ft === "vegan";
          if (foodTypeFilter === "nonveg") return ft === "non-veg" || ft === "nonveg" || ft === "meat" || ft === "chicken" || ft === "fish";
          return true;
        });
        if (matched.length > 0) typeFiltered[category] = matched;
      });
      filtered = typeFiltered;
    }

    if (searchTerm.trim()) {
      const searchFiltered = {};
      Object.keys(filtered).forEach((category) => {
        const items = filtered[category].filter(
          (item) =>
            item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.description?.toLowerCase().includes(searchTerm.toLowerCase())
        );
        if (items.length > 0) searchFiltered[category] = items;
      });
      filtered = searchFiltered;
    }

    setMenuData(filtered);

    if (!filtered[activeCategory] && Object.keys(filtered).length > 0) {
      setActiveCategory(Object.keys(filtered)[0]);
    }
  }, [foodTypeFilter, searchTerm, originalData]);

  // ─── Delete item ───────────────────────────────────────────────────────────
  const deleteItem = async (id) => {
    try {
      await fetch(`${API_BASE_URL}/api/menu/${id}`, { method: "DELETE" });
      message.success("Item deleted successfully");
      fetchMenu();
    } catch (error) {
      message.error("Failed to delete item");
    }
  };

  const viewDetails = (food) => {
    setSelectedFood(food);
    setModalVisible(true);
  };

  const getFoodTypeDisplay = (foodType) => {
    const type = foodType?.toLowerCase() || "";
    if (type === "veg" || type === "vegetarian" || type === "vegan") {
      return { text: "VEG", color: "#22c55e" };
    }
    return { text: "NON-VEG", color: "#ef4444" };
  };

  const getDiscountedPrice = (price, discount) => {
    if (discount > 0 && discount < 100) {
      return Math.round(price - (price * discount) / 100);
    }
    return price;
  };

  const scrollToCategory = (category) => {
    setActiveCategory(category);
    const element = categoryRefs.current[category];
    if (element) {
      const elementPosition = element.getBoundingClientRect().top;
      window.scrollTo({
        top: elementPosition + window.pageYOffset - 70,
        behavior: "smooth",
      });
    }
  };

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  const filterMenuItems = [
    { key: "all", label: "All Items" },
    { key: "veg", label: "Vegetarian" },
    { key: "nonveg", label: "Non-Vegetarian" },
  ];

  const getFilterLabel = () => {
    if (foodTypeFilter === "veg") return "Veg";
    if (foodTypeFilter === "nonveg") return "Non-Veg";
    return "All";
  };

  // ─── Loading state ─────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="menu-page">
        <div className="menu-loading-container">
          <Spin size="large" />
          <Text type="secondary">Loading delicious menu...</Text>
        </div>
      </div>
    );
  }

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="menu-page">
      {/* Search + Filter Header */}
      <div
        className={`search-header ${isHeaderHidden ? "hidden" : ""}`}
        ref={searchHeaderRef}
      >
        <div className="search-header-content">
          <button onClick={() => navigate("/")} className="back-btn">
            <ArrowLeftOutlined />
          </button>
          <div className="search-wrapper">
            <Input
              placeholder="Search menu items..."
              allowClear
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
              prefix={<SearchOutlined />}
            />
          </div>
          <Dropdown
            menu={{
              items: filterMenuItems,
              onClick: ({ key }) => setFoodTypeFilter(key),
              selectedKeys: [foodTypeFilter],
            }}
            trigger={["click"]}
            placement="bottomRight"
          >
            <button className="filter-btn">
              <FilterOutlined /> {getFilterLabel()} <DownOutlined />
            </button>
          </Dropdown>
        </div>
      </div>

      {/* Sticky Category Tabs */}
      {Object.keys(menuData).length > 0 && (
        <div className="category-tabs-wrapper" ref={categoryTabsRef}>
          <div className="category-tabs">
            {Object.keys(menuData).map((category) => (
              <button
                key={category}
                onClick={() => scrollToCategory(category)}
                className={`category-tab ${activeCategory === category ? "active" : ""}`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Menu Items */}
      <div className="menu-items-container">
        {Object.keys(menuData).length === 0 ? (
          <div className="empty-menu-state">
            <MenuOutlined className="empty-icon" />
            <Title level={3}>No menu items found</Title>
            <p>Try adjusting your filters or search term</p>
            <Button
              type="primary"
              onClick={() => {
                setFoodTypeFilter("all");
                setSearchTerm("");
              }}
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          Object.keys(menuData).map((category) => (
            <section
              key={category}
              ref={(el) => (categoryRefs.current[category] = el)}
              className="menu-category-section"
            >
              <div className="menu-category-header">
                <h2 className="menu-category-title">{category}</h2>
                <div className="category-title-underline"></div>
              </div>

              <Row gutter={[16, 16]} className="menu-grid-row">
                {menuData[category]?.map((food) => {
                  const discountedPrice = getDiscountedPrice(food.price, food.discount);
                  const foodTypeDisplay = getFoodTypeDisplay(food.foodType);
                  const hasValidDiscount =
                    food.discount > 0 &&
                    food.discount < 100 &&
                    discountedPrice !== food.price;

                  return (
                    <Col xs={24} sm={12} md={8} lg={8} xl={6} key={food._id}>
                      <div className="menu-card">
                        <div className="menu-card-image">
                          <img
                            src={getImageSrc(food)}
                            alt={food.name}
                            onError={() => handleImageError(food._id)}
                          />
                          {hasValidDiscount && (
                            <span className="discount-badge">
                              -{food.discount}%
                            </span>
                          )}
                        </div>

                        <div className="menu-card-content">
                          <h3 className="menu-card-title">{food.name}</h3>
                          <p className="menu-card-description">
                            {food.description || food.desc || "Delicious dish prepared with fresh ingredients"}
                          </p>

                          <div className="menu-card-meta">
                            {food.kcal > 0 && (
                              <span className="meta-badge">
                                <FireOutlined /> {food.kcal}kcal
                              </span>
                            )}
                            {(food.prepTime || food.time) > 0 && (
                              <span className="meta-badge">
                                <ClockCircleOutlined /> {food.prepTime || food.time}min
                              </span>
                            )}
                            <span
                              className={`meta-badge food-type ${
                                foodTypeDisplay.text === "VEG" ? "veg" : "nonveg"
                              }`}
                            >
                              {foodTypeDisplay.text}
                            </span>
                          </div>

                          <div className="menu-card-price-row">
                            <div className="menu-card-price">
                              {hasValidDiscount ? (
                                <>
                                  <span className="current-price">
                                    ₹{discountedPrice}
                                  </span>
                                  <span className="original-price">
                                    ₹{food.price}
                                  </span>
                                </>
                              ) : (
                                <span className="current-price">₹{food.price}</span>
                              )}
                            </div>
                            <button
                              className="card-add-btn"
                              onClick={() => addToCart(food)}
                            >
                              <ShoppingCartOutlined /> Add
                            </button>
                          </div>

                          <div className="menu-card-actions">
                            <button
                              className="card-action-btn view-btn"
                              onClick={() => viewDetails(food)}
                            >
                              <EyeOutlined /> View
                            </button>
                            <button
                              className="card-action-btn edit-btn"
                              onClick={() => navigate(`/edit-item/${food._id}`)}
                            >
                              <EditOutlined /> Edit
                            </button>
                            <Popconfirm
                              title="Delete Item"
                              description="Are you sure you want to delete this item?"
                              onConfirm={() => deleteItem(food._id)}
                              okText="Yes"
                              cancelText="No"
                              okButtonProps={{ danger: true }}
                            >
                              <button className="card-action-btn delete-btn">
                                <DeleteOutlined /> Del
                              </button>
                            </Popconfirm>
                          </div>
                        </div>
                      </div>
                    </Col>
                  );
                })}
              </Row>
            </section>
          ))
        )}
      </div>

      {/* Floating Action Buttons */}
      <div className="fab-container">
        <Tooltip title="Add New Item">
          <button
            className="fab-btn add-fab"
            onClick={() => navigate("/add-item")}
          >
            <PlusOutlined />
          </button>
        </Tooltip>

        <Tooltip title="View Cart">
          <Badge count={cartCount} className="cart-floating-badge" offset={[5, -5]}>
            <button
              className="fab-btn cart-fab"
              onClick={() => setCartDrawerVisible(true)}
            >
              <ShoppingCartOutlined />
            </button>
          </Badge>
        </Tooltip>

        {showScrollTop && (
          <Tooltip title="Scroll to Top">
            <button className="fab-btn scroll-fab" onClick={scrollToTop}>
              <UpOutlined />
            </button>
          </Tooltip>
        )}
      </div>

      {/* Cart Drawer */}
      <Drawer
        title="My Order"
        placement="right"
        onClose={() => setCartDrawerVisible(false)}
        open={cartDrawerVisible}
        className="cart-drawer"
        closeIcon={<CloseOutlined />}
        width={380}
      >
        {cartItems.length === 0 ? (
          <Empty description="Your cart is empty" />
        ) : (
          <>
            <div className="cart-items-list">
              {cartItems.map((item) => {
                const discountedPrice = getDiscountedPrice(item.price, item.discount);
                return (
                  <div key={item._id} className="cart-item">
                    <img
                      src={getCartImageSrc(item)}
                      alt={item.name}
                      className="cart-item-image"
                      onError={(e) => { e.currentTarget.src = PLACEHOLDER_IMAGE; }}
                    />
                    <div className="cart-item-info">
                      <div className="cart-item-name">{item.name}</div>
                      <div className="cart-item-price">₹{discountedPrice}</div>
                      <div className="quantity-control">
                        <button onClick={() => updateQuantity(item._id, (item.quantity || 1) - 1)}>-</button>
                        <span>{item.quantity || 1}</span>
                        <button onClick={() => updateQuantity(item._id, (item.quantity || 1) + 1)}>+</button>
                      </div>
                    </div>
                    <button
                      className="cart-item-delete"
                      onClick={() => removeFromCart(item._id)}
                    >
                      <DeleteOutlined />
                    </button>
                  </div>
                );
              })}
            </div>
            <Divider />
            <div className="cart-summary">
              <div className="cart-total-row">
                <span>Total</span>
                <span className="cart-total-amount">
                  ₹{Math.round(cartTotal + 2.99)}
                </span>
              </div>
              <button className="checkout-btn" onClick={proceedToCheckout}>
                Proceed to Checkout
              </button>
            </div>
          </>
        )}
      </Drawer>

      {/* Food Detail Modal */}
      <Modal
        open={modalVisible}
        footer={null}
        onCancel={() => setModalVisible(false)}
        className="food-detail-modal"
        width={500}
        centered
      >
        {selectedFood && (
          <div className="food-detail-content">
            <img
              src={getModalImageSrc(selectedFood)}
              alt={selectedFood.name}
              className="food-detail-image"
              onError={(e) => { e.currentTarget.src = PLACEHOLDER_IMAGE; }}
            />
            <div className="food-detail-info">
              <h2>{selectedFood.name}</h2>
              <p>
                {selectedFood.description ||
                  selectedFood.desc ||
                  "Delicious dish prepared with fresh ingredients"}
              </p>
              <div className="food-detail-meta">
                {selectedFood.kcal > 0 && (
                  <span>
                    <FireOutlined /> {selectedFood.kcal} kcal
                  </span>
                )}
                {(selectedFood.prepTime || selectedFood.time) > 0 && (
                  <span>
                    <ClockCircleOutlined /> {selectedFood.prepTime || selectedFood.time} min
                  </span>
                )}
              </div>
              <div className="food-detail-price">
                <span className="price">
                  ₹{getDiscountedPrice(selectedFood.price, selectedFood.discount)}
                </span>
                {selectedFood.discount > 0 && (
                  <span className="original">₹{selectedFood.price}</span>
                )}
              </div>
              <div className="food-detail-actions">
                <button
                  className="detail-add-btn"
                  onClick={() => {
                    addToCart(selectedFood);
                    setModalVisible(false);
                  }}
                >
                  <ShoppingCartOutlined /> Add to Cart
                </button>
                <button
                  className="detail-edit-btn"
                  onClick={() => navigate(`/edit-item/${selectedFood._id}`)}
                >
                  <EditOutlined /> Edit Item
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default Menu;