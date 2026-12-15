/* eslint-disable react/prop-types */
import { useContext, useEffect } from "react";
import { setMeta } from "../../components/common/components/Seo";
import { Link, NavLink, Outlet } from "react-router-dom";
import { AuthContext, isFirebaseConfigured } from "../../Auth/firebase";

const MENU = [
  { to: "/admin", label: "Tổng quan", end: true },
  { to: "/admin/products", label: "Sản phẩm" },
  { to: "/admin/categories", label: "Danh mục" },
  { to: "/admin/orders", label: "Đơn hàng" },
  { to: "/admin/customers", label: "Khách hàng" },
  { to: "/admin/coupons", label: "Mã giảm giá" },
];

const Notice = ({ title, children }) => (
  <div className="max-w-lg mx-auto mt-40 text-center flex flex-col gap-4 items-center px-4">
    <h1 className="text-2xl">{title}</h1>
    <p className="text-gray-600">{children}</p>
    <Link to="/" className="bg-red-600 text-white px-8 py-3 rounded hover:bg-red-500">Về trang chủ</Link>
  </div>
);

// Chặn truy cập: chỉ tài khoản có users/{uid}.role == "admin".
// (Đây chỉ là lớp giao diện — quyền ghi thật nằm ở firestore.rules.)
const AdminLayout = () => {
  useEffect(() => {
    setMeta({ title: "Quản trị", description: "Trang quản trị Phoneing", noindex: true });
  }, []);
  const { currentUser, isAdmin, roleLoading, role } = useContext(AuthContext) || {};

  if (!isFirebaseConfigured)
    return <Notice title="Trang quản trị">Cần cấu hình Firebase (.env) và đăng nhập bằng tài khoản admin.</Notice>;
  if (!currentUser)
    return (
      <Notice title="Trang quản trị">
        Vui lòng <Link to="/dang-nhap" className="underline">đăng nhập</Link> bằng tài khoản admin.
      </Notice>
    );
  if (roleLoading || role === null) return <p className="mt-40 text-center text-gray-500">Đang kiểm tra quyền...</p>;
  if (!isAdmin) return <Notice title="Không có quyền truy cập">Tài khoản này không phải admin.</Notice>;

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-zinc-50">
      <aside className="md:w-56 bg-black text-white flex md:flex-col gap-1 p-3 overflow-x-auto md:min-h-screen">
        <Link to="/admin" className="text-xl font-semibold px-3 py-3 whitespace-nowrap">Phoneing Admin</Link>
        {MENU.map((m) => (
          <NavLink
            key={m.to}
            to={m.to}
            end={m.end}
            className={({ isActive }) =>
              `px-3 py-2 rounded whitespace-nowrap ${isActive ? "bg-red-600" : "hover:bg-zinc-800"}`
            }
          >
            {m.label}
          </NavLink>
        ))}
        <Link to="/" className="px-3 py-2 rounded hover:bg-zinc-800 md:mt-auto whitespace-nowrap text-zinc-300">← Về cửa hàng</Link>
      </aside>
      <main className="flex-1 p-4 md:p-8 min-w-0">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
