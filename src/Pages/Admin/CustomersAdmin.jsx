import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../Auth/firebase";
import { listAllOrders, listUsers, setUserRole } from "../../services/adminService";
import { formatPrice } from "../../data/format";
import { Btn, Msg, PageTitle, Table, inputCls } from "./ui";

const CustomersAdmin = () => {
  const { currentUser } = useContext(AuthContext);
  const [users, setUsers] = useState(null);
  const [orders, setOrders] = useState([]);
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState(null);

  const load = () =>
    Promise.all([listUsers(), listAllOrders()])
      .then(([u, o]) => { setUsers(u); setOrders(o); })
      .catch((e) => setMsg({ type: "error", text: `${e.message} ${e.code || ""}` }));
  useEffect(() => { load(); }, []);

  const toggleRole = async (u) => {
    const next = u.role === "admin" ? "customer" : "admin";
    if (!window.confirm(`Đổi quyền của ${u.email || u.id} thành "${next}"?`)) return;
    try {
      await setUserRole(u.id, next);
      await load();
    } catch (e) {
      setMsg({ type: "error", text: `${e.message} ${e.code || ""}` });
    }
  };

  const stats = (uid) => {
    const mine = orders.filter((o) => o.userId === uid && o.status !== "cancelled");
    return { count: mine.length, spent: mine.reduce((s, o) => s + o.total, 0) };
  };

  const list = (users || []).filter((u) =>
    `${u.firstName || ""} ${u.lastName || ""} ${u.email || ""}`.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div>
      <PageTitle title={`Khách hàng (${users?.length ?? 0})`} />
      <Msg msg={msg} />
      <input className={`${inputCls} max-w-sm mb-4`} placeholder="Tìm theo tên hoặc email..." value={q} onChange={(e) => setQ(e.target.value)} />
      <Table head={["Khách hàng", "Email", "Địa chỉ", "Đơn hàng", "Đã chi", "Vai trò", ""]}>
        {list.map((u) => {
          const s = stats(u.id);
          const self = u.id === currentUser?.uid;
          return (
            <tr key={u.id}>
              <td className="px-3 py-2">{[u.lastName, u.firstName].filter(Boolean).join(" ") || "—"}</td>
              <td className="px-3 py-2">{u.email || "—"}</td>
              <td className="px-3 py-2">{u.address || "—"}</td>
              <td className="px-3 py-2">{s.count}</td>
              <td className="px-3 py-2 whitespace-nowrap">{formatPrice(s.spent)}</td>
              <td className="px-3 py-2">{u.role === "admin" ? <b className="text-red-600">admin</b> : "customer"}</td>
              <td className="px-3 py-2 text-right">
                <Btn variant="ghost" disabled={self} title={self ? "Không thể đổi quyền của chính mình" : ""} onClick={() => toggleRole(u)}>
                  {u.role === "admin" ? "Gỡ admin" : "Cấp admin"}
                </Btn>
              </td>
            </tr>
          );
        })}
      </Table>
    </div>
  );
};

export default CustomersAdmin;
