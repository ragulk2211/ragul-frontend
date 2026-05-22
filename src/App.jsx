import { BrowserRouter, Routes, Route } from "react-router-dom";

// Layouts
import AuthLayout from "./layouts/AuthLayout";
import CustomerLayout from "./layouts/CustomerLayout";

// Auth Pages
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";

// Customer Pages
import Home from "./pages/customer/Home";
import Menu from "./pages/customer/Menu";
import Cart from "./pages/customer/Cart";
import OrderConfirm from "./pages/customer/OrderConfirm";
import RestaurantMenu from "./pages/customer/RestaurantMenu";
import Breakfast from "./pages/customer/Breakfast";
import Burgers from "./pages/customer/Burgers";
import Deserts from "./pages/customer/Deserts";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/menu/:restaurantId" element={<Menu />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/breakfast" element={<Breakfast />} />
        <Route path="/burgers" element={<Burgers />} />
        <Route path="/deserts" element={<Deserts />} />
        <Route path="/order/confirm" element={<OrderConfirm />} />
        <Route path="/restaurant/menu" element={<RestaurantMenu />} />

        {/* Auth Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
