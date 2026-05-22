import { Outlet } from "react-router-dom"
import Navbar from "../components/common/Navbar"

function CustomerLayout() {
  return (
    <div className="customer-layout">
      <Navbar />
      <main className="customer-main">
        <Outlet />
      </main>
    </div>
  )
}

export default CustomerLayout
