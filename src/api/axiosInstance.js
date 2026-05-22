import axios from "axios"

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api"

const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json"
  }
})

/**
 * Request Interceptor
 * Automatically attaches JWT token to all requests if available
 * Token is retrieved from localStorage
 */
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("auth_token")
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

/**
 * Response Interceptor
 * Handles authentication errors globally
 * - 401 Unauthorized: Clears invalid token and redirects to login
 * - 403 Forbidden: Shows permission error
 * - Other errors: Logs and propagates
 */
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const { response: axiosResponse } = error

    if (axiosResponse) {
      const { status, data } = axiosResponse

      // Handle 401 - Unauthorized (invalid/expired token)
      if (status === 401) {
        // Clear invalid token from storage
        localStorage.removeItem("auth_token")
        localStorage.removeItem("auth_user")

        // Show user-friendly message
        const message = data?.message || "Session expired. Please login again."

        // If we're not already on login page, redirect
        if (window.location.pathname !== "/login") {
          window.location.href = "/login"
        }

        return Promise.reject(new Error(message))
      }

      // Handle 403 - Forbidden (insufficient permissions)
      if (status === 403) {
        const message = data?.message || "You don't have permission to perform this action"
        console.warn("Permission denied:", message)
        return Promise.reject(new Error(message))
      }

      // Handle 404 - Not Found
      if (status === 404) {
        console.warn("Resource not found:", axiosResponse.config?.url)
      }

      // Handle 500 - Server Error
      if (status === 500) {
        console.error("Server error:", data?.message || "Internal server error")
      }
    } else if (error.request) {
      // Request was made but no response received (network error)
      console.error("Network error - no response received:", error.message)
    } else {
        // Error in setting up the request
      console.error("Request configuration error:", error.message)
    }

    return Promise.reject(error)
  }
)

export default axiosInstance
