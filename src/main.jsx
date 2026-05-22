import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles/global.css";
import "./styles/home.css";
import { CartProvider } from "./store/CartContext";
import ToastContainer from "./components/common/Toast";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <CartProvider>
      <App />
      <ToastContainer />
    </CartProvider>
  </React.StrictMode>
);