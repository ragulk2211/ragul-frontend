export const API_ENDPOINTS = {
  // Auth
  LOGIN: "/auth/login",
  SIGNUP: "/auth/signup",

  // Restaurants
  RESTAURANTS: "/restaurants",
  RESTAURANT_BY_ID: (id) => `/restaurants/${id}`,

  // Menu
  MENU: "/menu",
  MENU_BY_RESTAURANT: (restaurantId) => `/menu/restaurant/${restaurantId}`,
  MENU_ITEM_BY_ID: (id) => `/menu/${id}`,

  // Categories
  CATEGORIES: "/categories",
  CATEGORY_BY_ID: (id) => `/categories/${id}`,

  // Orders
  ORDERS: "/orders",
  ORDER_BY_ID: (id) => `/orders/${id}`,

  // Coupons
  COUPONS: "/coupons",
  COUPON_BY_CODE: (code) => `/coupons/${code}`,

  // Tables
  TABLES: "/tables",
  TABLE_BY_ID: (id) => `/tables/${id}`
}
