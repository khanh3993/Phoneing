import { useEffect, useState } from "react";
import { useProducts } from "../../context/ProductsContext";
import { deleteCategory, listCategories, saveCategory } from "../../services/adminService";
import { Btn, Msg, PageTitle, Table, inputCls } from "./ui";

const CategoriesAdmin = () => {
  const { products, reload } = useProducts();
  const [cats, setCats] = useState(null);
  const [name, setName] = useState("");
  const [msg, setMsg] = useState(null);

  const load = () =>
    listCategories().then(setCats).catch((e) => setMsg({ type: "error", text: e.message }));
  useEffect(() => { load(); }, []);

  const run = async (fn, ok) => {
    try {
      await fn();
      await Promise.all([load(), reload()]);
      setMsg({ type: "ok", text: ok });
    } catch (e) {
      setMsg({ type: "error", text: `${e.message} ${e.code || ""}` });
    }
  };

  const add = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    run(() => saveCategory(null, { name: name.trim(), order: cats.length }), "Đã thêm danh mục.").then(() => setName(""));
  };
  const rename = async (c) => {
    const n = window.prompt("Tên mới cho danh mục:", c.name);
    if (n && n.trim() && n.trim() !== c.name)
      run(() => saveCategory(c.id, { name: n.trim() }), "Đã đổi tên. Lưu ý: sản phẩm cũ vẫn mang tên danh mục cũ, hãy sửa lại sản phẩm.");
  };
  const remove = (c) => {
    const used = products.filter((p) => p.type === c.name).length;
    if (used) return setMsg({ type: "error", text: `Không xóa được: còn ${used} sản phẩm thuộc danh mục này.` });
    if (window.confirm(`Xóa danh mục "${c.name}"?`)) run(() => deleteCategory(c.id), "Đã xóa danh mục.");
  };

  return (
    <div className="max-w-2xl">
      <PageTitle title="Danh mục" />
      <Msg msg={msg} />
      {cats && cats.length === 0 && (
        <p className="text-sm text-gray-500 mb-4">Chưa có danh mục trên Firestore, cửa hàng đang dùng danh mục mặc định. Thêm danh mục hoặc dùng “Nạp dữ liệu mẫu” ở trang Sản phẩm.</p>
      )}
      <form onSubmit={add} className="flex gap-2 mb-4">
        <input className={inputCls} placeholder="Tên danh mục mới" value={name} onChange={(e) => setName(e.target.value)} />
        <Btn type="submit">Thêm</Btn>
      </form>
      <Table head={["Danh mục", "Số sản phẩm", ""]}>
        {(cats || []).map((c) => (
          <tr key={c.id}>
            <td className="px-3 py-2">{c.name}</td>
            <td className="px-3 py-2">{products.filter((p) => p.type === c.name).length}</td>
            <td className="px-3 py-2 text-right whitespace-nowrap">
              <Btn variant="ghost" onClick={() => rename(c)}>Đổi tên</Btn>{" "}
              <Btn variant="danger" onClick={() => remove(c)}>Xóa</Btn>
            </td>
          </tr>
        ))}
      </Table>
    </div>
  );
};

export default CategoriesAdmin;
