// routes.js
import Layout from "./Pages/Layout";
import Home from "./Pages/Home";
import Wishlist from "./Pages/Wishlist";
import Cart from "./Pages/Cart";
import Checkout from "./Pages/Checkout";
import OrderSuccess from "./Pages/OrderSuccess";
import Orders from "./Pages/Orders";
import Contact from "./Pages/Contact";
import Account from "./Pages/Account";
import About from "./Pages/About";
import SignUp from "./Pages/SignUp";
import LogIn from "./Pages/LogIn";
import Product from "./Pages/Product";
import AllProducts from "./Pages/AllProducts";
import NotFound from "./Pages/NotFound";
import Category from "./Pages/Category";
import Compare from "./Pages/Compare";
import { createElement } from "react";
import { Navigate, useParams } from "react-router-dom";
import AdminLayout from "./Pages/Admin/AdminLayout";
import Dashboard from "./Pages/Admin/Dashboard";
import ProductsAdmin from "./Pages/Admin/ProductsAdmin";
import CategoriesAdmin from "./Pages/Admin/CategoriesAdmin";
import OrdersAdmin from "./Pages/Admin/OrdersAdmin";
import CustomersAdmin from "./Pages/Admin/CustomersAdmin";
import CouponsAdmin from "./Pages/Admin/CouponsAdmin";

// Đường dẫn cũ (tiếng Anh) chuyển sang đường dẫn mới
const OldProduct = () =>
  createElement(Navigate, { to: `/san-pham/${useParams().id}`, replace: true });
const redirect = (to) => () => createElement(Navigate, { to, replace: true });

const routes = [
  {
    path: "/",
    element: Layout,
    children: [
      { path: "", element: Home },
      { path: "lien-he", element: Contact },
      { path: "tai-khoan", element: Account },
      { path: "gioi-thieu", element: About },
      { path: "dang-ky", element: SignUp },
      { path: "dang-nhap", element: LogIn },
      { path: "yeu-thich", element: Wishlist },
      { path: "gio-hang", element: Cart },
      { path: "thanh-toan", element: Checkout },
      { path: "don-hang", element: Orders },
      { path: "dat-hang-thanh-cong/:id", element: OrderSuccess },
      { path: "san-pham", element: AllProducts },
      { path: "danh-muc", element: Category },
      { path: "so-sanh", element: Compare },
      { path: "san-pham/:id", element: Product },
      { path: "allProducts", element: redirect("/san-pham") },
      { path: "allProducts/:id", element: OldProduct },
      { path: "*", element: NotFound },
    ],
  },
];

routes.push({
  path: "/admin",
  element: AdminLayout,
  children: [
    { path: "", element: Dashboard },
    { path: "products", element: ProductsAdmin },
    { path: "categories", element: CategoriesAdmin },
    { path: "orders", element: OrdersAdmin },
    { path: "customers", element: CustomersAdmin },
    { path: "coupons", element: CouponsAdmin },
  ],
});

export default routes;
