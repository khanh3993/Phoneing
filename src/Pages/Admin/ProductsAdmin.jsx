import { useState } from "react";
import { useProducts } from "../../context/ProductsContext";
import { CATEGORIES, PRODUCTS } from "../../data/products";
import { formatPrice } from "../../data/format";
import { deleteProduct, saveProduct, seedSampleData } from "../../services/adminService";
import { Btn, Field, Msg, PageTitle, Table, inputCls } from "./ui";

const IMAGES = [
  { v: "/assets/phone.png", l: "Điện thoại" },
  { v: "/assets/headphones.png", l: "Tai nghe" },
  { v: "/assets/speakers.png", l: "Loa" },
  { v: "/assets/JBL_BOOMBOX.png", l: "Loa lớn" },
  { v: "/assets/keyboard.png", l: "Bàn phím / cáp" },
  { v: "/assets/g-black.png", l: "Phụ kiện khác" },
];

const emptyForm = (type) => ({
  id: "",
  title: "",
  brand: "",
  type: type || "",
  price: "",
  discount: "",
  stock: 10,
  ram: "",
  storage: "",
  imageSrc: IMAGES[0].v,
  colors: "",
  details: "",
  specs: [{ k: "", v: "" }],
  warrantyMonths: 12,
  warrantyProvider: "",
  warrantyPolicy: "",
});

const toForm = (p) => ({
  id: p.id,
  title: p.title || "",
  brand: p.brand || "",
  type: p.type || "",
  price: p.price ?? "",
  discount: p.discount ?? "",
  stock: p.stock ?? 0,
  ram: p.ram ?? "",
  storage: p.storage ?? "",
  imageSrc: p.imageSrc || IMAGES[0].v,
  colors: (p.colors || []).join(", "),
  details: p.details || "",
  specs: Object.entries(p.specs || {}).map(([k, v]) => ({ k, v })).concat([{ k: "", v: "" }]),
  warrantyMonths: p.warranty?.months ?? 12,
  warrantyProvider: p.warranty?.provider || "",
  warrantyPolicy: (p.warranty?.policy || []).join("\n"),
});

const ProductsAdmin = () => {
  const { products, categories, reload } = useProducts();
  const [form, setForm] = useState(null);
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const setSpec = (i, key, val) =>
    setForm({ ...form, specs: form.specs.map((s, j) => (j === i ? { ...s, [key]: val } : s)) });

  const run = async (fn, okText) => {
    setBusy(true);
    setMsg(null);
    try {
      await fn();
      await reload();
      setMsg({ type: "ok", text: okText });
      return true;
    } catch (e) {
      setMsg({ type: "error", text: `${e.message || "Lỗi"} ${e.code || ""}` });
      return false;
    } finally {
      setBusy(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.type || Number(form.price) <= 0)
      return setMsg({ type: "error", text: "Cần nhập tên, danh mục và giá lớn hơn 0." });
    const existing = products.find((p) => p.id === form.id);
    const data = {
      title: form.title.trim(),
      brand: form.brand.trim(),
      type: form.type,
      price: Number(form.price),
      discount: form.discount === "" ? "" : Number(form.discount),
      stock: Number(form.stock) || 0,
      imageSrc: form.imageSrc,
      colors: form.colors.split(",").map((c) => c.trim()).filter(Boolean),
      details: form.details.trim(),
      specs: Object.fromEntries(form.specs.filter((s) => s.k.trim()).map((s) => [s.k.trim(), s.v.trim()])),
      warranty: {
        months: Number(form.warrantyMonths) || 0,
        provider: form.warrantyProvider.trim(),
        policy: form.warrantyPolicy.split("\n").map((l) => l.trim()).filter(Boolean),
      },
      stars: existing?.stars ?? 4,
      rates: existing?.rates ?? 0,
    };
    if (form.ram !== "") data.ram = Number(form.ram);
    if (form.storage !== "") data.storage = Number(form.storage);
    const ok = await run(() => saveProduct(form.id || null, data), "Đã lưu sản phẩm.");
    if (ok) setForm(null);
  };

  const remove = (p) =>
    window.confirm(`Xóa "${p.title}"?`) && run(() => deleteProduct(p.id), "Đã xóa sản phẩm.");

  const seed = () =>
    window.confirm("Nạp 16 sản phẩm mẫu và danh mục mặc định? (ghi đè sản phẩm trùng id)") &&
    run(() => seedSampleData(PRODUCTS, CATEGORIES), "Đã nạp dữ liệu mẫu.");

  if (form) {
    return (
      <form onSubmit={submit} className="max-w-3xl flex flex-col gap-4">
        <PageTitle title={form.id ? "Sửa sản phẩm" : "Thêm sản phẩm"} />
        <Msg msg={msg} />
        <Field label="Tên sản phẩm *"><input className={inputCls} value={form.title} onChange={set("title")} /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Hãng"><input className={inputCls} value={form.brand} onChange={set("brand")} /></Field>
          <Field label="Danh mục *">
            <select className={inputCls} value={form.type} onChange={set("type")}>
              <option value="">— Chọn —</option>
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Giá bán (₫) *"><input type="number" min="0" className={inputCls} value={form.price} onChange={set("price")} /></Field>
          <Field label="Giảm giá (%)" hint="Để trống nếu không giảm"><input type="number" min="0" max="90" className={inputCls} value={form.discount} onChange={set("discount")} /></Field>
          <Field label="Tồn kho"><input type="number" min="0" className={inputCls} value={form.stock} onChange={set("stock")} /></Field>
          <Field label="Ảnh sản phẩm">
            <select className={inputCls} value={IMAGES.some((i) => i.v === form.imageSrc) ? form.imageSrc : ""} onChange={set("imageSrc")}>
              {IMAGES.map((i) => <option key={i.v} value={i.v}>{i.l}</option>)}
              <option value="">(dùng link bên dưới)</option>
            </select>
          </Field>
          <Field label="RAM (GB)" hint="Dùng cho bộ lọc, chỉ với điện thoại"><input type="number" min="0" className={inputCls} value={form.ram} onChange={set("ram")} /></Field>
          <Field label="Bộ nhớ (GB)"><input type="number" min="0" className={inputCls} value={form.storage} onChange={set("storage")} /></Field>
        </div>
        <Field label="Link ảnh (tùy chọn)"><input className={inputCls} value={form.imageSrc} onChange={set("imageSrc")} /></Field>
        <Field label="Màu sắc" hint="Cách nhau bằng dấu phẩy"><input className={inputCls} value={form.colors} onChange={set("colors")} /></Field>
        <Field label="Mô tả"><textarea rows={3} className={inputCls} value={form.details} onChange={set("details")} /></Field>

        <div className="flex flex-col gap-2">
          <span className="text-sm text-gray-600">Thông số kỹ thuật</span>
          {form.specs.map((s, i) => (
            <div key={i} className="flex gap-2">
              <input className={inputCls} placeholder="Tên (VD: Màn hình)" value={s.k} onChange={(e) => setSpec(i, "k", e.target.value)} />
              <input className={inputCls} placeholder="Giá trị" value={s.v} onChange={(e) => setSpec(i, "v", e.target.value)} />
              <Btn type="button" variant="ghost" onClick={() => setForm({ ...form, specs: form.specs.filter((_, j) => j !== i) })}>×</Btn>
            </div>
          ))}
          <Btn type="button" variant="ghost" className="self-start" onClick={() => setForm({ ...form, specs: [...form.specs, { k: "", v: "" }] })}>+ Thêm thông số</Btn>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Bảo hành (tháng)"><input type="number" min="0" className={inputCls} value={form.warrantyMonths} onChange={set("warrantyMonths")} /></Field>
          <Field label="Đơn vị bảo hành"><input className={inputCls} value={form.warrantyProvider} onChange={set("warrantyProvider")} /></Field>
        </div>
        <Field label="Chính sách bảo hành" hint="Mỗi dòng một điều khoản">
          <textarea rows={4} className={inputCls} value={form.warrantyPolicy} onChange={set("warrantyPolicy")} />
        </Field>
        <div className="flex gap-3">
          <Btn type="submit" disabled={busy}>{busy ? "Đang lưu..." : "Lưu"}</Btn>
          <Btn type="button" variant="ghost" onClick={() => { setForm(null); setMsg(null); }}>Hủy</Btn>
        </div>
      </form>
    );
  }

  const list = products.filter((p) => `${p.title} ${p.brand} ${p.type}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <PageTitle title={`Sản phẩm (${products.length})`}>
        <Btn variant="ghost" onClick={seed} disabled={busy}>Nạp dữ liệu mẫu</Btn>
        <Btn onClick={() => { setMsg(null); setForm(emptyForm(categories[0])); }}>+ Thêm sản phẩm</Btn>
      </PageTitle>
      <Msg msg={msg} />
      <input className={`${inputCls} max-w-sm mb-4`} placeholder="Tìm sản phẩm..." value={q} onChange={(e) => setQ(e.target.value)} />
      <Table head={["Sản phẩm", "Danh mục", "Giá", "Tồn kho", ""]}>
        {list.map((p) => (
          <tr key={p.id}>
            <td className="px-3 py-2"><div className="flex items-center gap-3"><img src={p.imageSrc} alt="" className="h-10 w-10 object-contain bg-zinc-100 rounded" /><div><div className="font-medium">{p.title}</div><div className="text-xs text-gray-500">{p.brand}</div></div></div></td>
            <td className="px-3 py-2">{p.type}</td>
            <td className="px-3 py-2">{formatPrice(p.price)}{p.discount ? <span className="text-xs text-red-500"> -{p.discount}%</span> : null}</td>
            <td className={`px-3 py-2 ${(p.stock ?? 0) <= 5 ? "text-red-500 font-semibold" : ""}`}>{p.stock ?? 0}</td>
            <td className="px-3 py-2 text-right whitespace-nowrap">
              <Btn variant="ghost" onClick={() => { setMsg(null); setForm(toForm(p)); }}>Sửa</Btn>{" "}
              <Btn variant="danger" onClick={() => remove(p)} disabled={busy}>Xóa</Btn>
            </td>
          </tr>
        ))}
      </Table>
    </div>
  );
};

export default ProductsAdmin;
