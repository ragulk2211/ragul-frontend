import { Navigate } from "react-router-dom"
import { useAuthContext } from "../../store/AuthContext"

function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuthContext()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" replace />
  return children
}

export default ProtectedRoute
