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
import AdminLayout from "./Pages/Admin/AdminLayout";
import Dashboard from "./Pages/Admin/Dashboard";
import ProductsAdmin from "./Pages/Admin/ProductsAdmin";
import CategoriesAdmin from "./Pages/Admin/CategoriesAdmin";
import OrdersAdmin from "./Pages/Admin/OrdersAdmin";
import CustomersAdmin from "./Pages/Admin/CustomersAdmin";
import CouponsAdmin from "./Pages/Admin/CouponsAdmin";

const routes = [
  {
    path: "/",
    element: Layout,
    children: [
      { path: "", element: Home },
      { path: "contact", element: Contact },
      { path: "account", element: Account },
      { path: "about", element: About },
      { path: "signup", element: SignUp },
      { path: "login", element: LogIn },
      { path: "wishlist", element: Wishlist },
      { path: "cart", element: Cart },
      { path: "checkout", element: Checkout },
      { path: "orders", element: Orders },
      { path: "order-success/:id", element: OrderSuccess },
      { path: "allProducts", element: AllProducts },
      { path: "category", element: Category },
      { path: "compare", element: Compare },
      { path: "allProducts/:id", element: Product },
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
