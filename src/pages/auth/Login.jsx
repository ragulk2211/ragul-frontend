import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Card, Input, Button, Typography, message } from "antd"
import { login } from "../../api/authApi"
import { useAuthContext } from "../../store/AuthContext"
import { roleRedirect } from "../../utils/roleRedirect"

const { Title } = Typography

function Login() {
  const navigate = useNavigate()
  const { login: authLogin } = useAuthContext()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    try {
      setLoading(true)

      const data = await login(email, password)

      if (!data.success) {
        message.error(data.message)
        return
      }

      const { token, user } = data
      authLogin(token, user)
      navigate(roleRedirect(user.role))

    } catch {
      message.error("Login failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      background: "#fff9f0"
    }}>
      <Card style={{ width: 380, borderRadius: 20 }}>
        <Title level={3} style={{ textAlign: "center" }}>
          Login
        </Title>

        <Input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ marginBottom: 16 }}
        />

        <Input.Password
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ marginBottom: 20 }}
        />

        <Button
          type="primary"
          block
          loading={loading}
          onClick={handleLogin}
        >
          Login
        </Button>
      </Card>
    </div>
  )
}

export default Login
