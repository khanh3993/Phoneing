import { useMemo, useState } from "react";
import { useProducts } from "../../context/ProductsContext";
import {
  ACCESSORY_CATEGORIES,
  ACCESSORY_GROUP_NAME,
  CATEGORIES,
  PRODUCTS,
  isAccessoryType,
} from "../../data/products";
import { formatPrice } from "../../data/format";
import {
  deleteProduct,
  saveProduct,
  saveProductsBatch,
  seedSampleData,
} from "../../services/adminService";
import {
  PHONE_API_SOURCES,
  fetchOfficialPhonesFromApi,
} from "../../services/thirdPartyPhoneService";
import { Btn, Field, Msg, PageTitle, Table, inputCls } from "./ui";

const IMAGES = [
  { v: "/assets/phone.png", l: "Ảnh mẫu: Điện thoại" },
  { v: "/assets/headphones.png", l: "Ảnh mẫu: Tai nghe" },
  { v: "/assets/speakers.png", l: "Ảnh mẫu: Loa" },
  { v: "/assets/JBL_BOOMBOX.png", l: "Ảnh mẫu: Loa lớn" },
  { v: "/assets/keyboard.png", l: "Ảnh mẫu: Sạc / cáp" },
  { v: "/assets/g-black.png", l: "Ảnh mẫu: Phụ kiện khác" },
];

const ADMIN_PRICE_RANGES = [
  { key: "all", label: "Tất cả mức giá", min: 0, max: Infinity },
  { key: "u500k", label: "Dưới 500.000₫", min: 0, max: 500_000 },
  { key: "500k-2m", label: "500.000₫ – 2 triệu", min: 500_000, max: 2_000_000 },
  { key: "2m-10m", label: "2 – 10 triệu", min: 2_000_000, max: 10_000_000 },
  { key: "10m-20m", label: "10 – 20 triệu", min: 10_000_000, max: 20_000_000 },
  { key: "o20m", label: "Trên 20 triệu", min: 20_000_000, max: Infinity },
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
  imageSrc: "",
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
  specs: Object.entries(p.specs || {})
    .map(([k, v]) => ({ k, v }))
    .concat([{ k: "", v: "" }]),
  warrantyMonths: p.warranty?.months ?? 12,
  warrantyProvider: p.warranty?.provider || "",
  warrantyPolicy: (p.warranty?.policy || []).join("\n"),
});

const ProductsAdmin = () => {
  const { products, categories, reload } = useProducts();
  const [form, setForm] = useState(null);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  // Tìm & lấy thông tin Điện thoại chính hãng từ API thông số (NanoReview/GSMArena Catalog hoặc DummyJSON)
  const [apiSource, setApiSource] = useState("catalog");
  const [apiKeyword, setApiKeyword] = useState("");
  const [apiBusy, setApiBusy] = useState(false);
  const [apiResult, setApiResult] = useState(null);
  const [apiGallery, setApiGallery] = useState([]);

  // Bộ lọc nâng cao giúp tìm sản phẩm dễ dàng ngay cả khi quên tên
  const [q, setQ] = useState("");
  const [filterCat, setFilterCat] = useState("all");
  const [filterBrand, setFilterBrand] = useState("all");
  const [filterPrice, setFilterPrice] = useState("all");
  const [filterStock, setFilterStock] = useState("all");
  const [filterDiscount, setFilterDiscount] = useState("all");
  const [filterSpec, setFilterSpec] = useState("all");
  const [sortBy, setSortBy] = useState("default");

  const mainCategories = useMemo(
    () =>
      categories.filter(
        (c) => c && c !== "Phụ kiện" && !ACCESSORY_CATEGORIES.includes(c)
      ),
    [categories]
  );

  const brands = useMemo(
    () => [...new Set(products.map((p) => p.brand).filter(Boolean))].sort(),
    [products]
  );

  const specOptions = useMemo(() => {
    const rams = [...new Set(products.map((p) => p.ram).filter(Boolean))]
      .sort((a, b) => a - b)
      .map((r) => ({ key: `ram:${r}`, label: `RAM ${r} GB` }));
    const storages = [...new Set(products.map((p) => p.storage).filter(Boolean))]
      .sort((a, b) => a - b)
      .map((s) => ({ key: `rom:${s}`, label: `Bộ nhớ ${s} GB` }));
    return [...rams, ...storages];
  }, [products]);

  const hasActiveFilter =
    q.trim() !== "" ||
    filterCat !== "all" ||
    filterBrand !== "all" ||
    filterPrice !== "all" ||
    filterStock !== "all" ||
    filterDiscount !== "all" ||
    filterSpec !== "all" ||
    sortBy !== "default";

  const resetFilters = () => {
    setQ("");
    setFilterCat("all");
    setFilterBrand("all");
    setFilterPrice("all");
    setFilterStock("all");
    setFilterDiscount("all");
    setFilterSpec("all");
    setSortBy("default");
  };

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    const priceRange =
      ADMIN_PRICE_RANGES.find((r) => r.key === filterPrice) || ADMIN_PRICE_RANGES[0];

    let result = products.filter((p) => {
      // 1. Lọc theo danh mục (hỗ trợ cả nhóm Phụ kiện di động)
      if (filterCat !== "all") {
        if (filterCat === ACCESSORY_GROUP_NAME) {
          if (!isAccessoryType(p.type)) return false;
        } else if (p.type !== filterCat) {
          return false;
        }
      }

      // 2. Lọc theo hãng
      if (filterBrand !== "all" && p.brand !== filterBrand) return false;

      // 3. Lọc theo mức giá
      const price = Number(p.price) || 0;
      if (price < priceRange.min || price >= priceRange.max) return false;

      // 4. Lọc theo tồn kho
      const stock = Number(p.stock) || 0;
      if (filterStock === "in" && stock <= 5) return false;
      if (filterStock === "low" && (stock <= 0 || stock > 5)) return false;
      if (filterStock === "out" && stock > 0) return false;

      // 5. Lọc theo khuyến mãi
      const hasDisc = Number(p.discount) > 0;
      if (filterDiscount === "yes" && !hasDisc) return false;
      if (filterDiscount === "no" && hasDisc) return false;

      // 6. Lọc theo RAM / Bộ nhớ
      if (filterSpec.startsWith("ram:") && p.ram !== Number(filterSpec.slice(4))) {
        return false;
      }
      if (filterSpec.startsWith("rom:") && p.storage !== Number(filterSpec.slice(4))) {
        return false;
      }

      // 7. Tìm kiếm đa trường (tên, mã ID, hãng, danh mục, màu sắc, mô tả, thông số kỹ thuật)
      if (term) {
        const specsText = Object.entries(p.specs || {})
          .map(([k, v]) => `${k} ${v}`)
          .join(" ");
        const colorsText = (p.colors || []).join(" ");
        const haystack =
          `${p.id} ${p.title} ${p.brand} ${p.type} ${colorsText} ${p.details || ""} ${specsText}`.toLowerCase();
        if (!haystack.includes(term)) return false;
      }

      return true;
    });

    if (sortBy === "price-asc") result = [...result].sort((a, b) => a.price - b.price);
    else if (sortBy === "price-desc") result = [...result].sort((a, b) => b.price - a.price);
    else if (sortBy === "stock-asc")
      result = [...result].sort((a, b) => (a.stock ?? 0) - (b.stock ?? 0));
    else if (sortBy === "stock-desc")
      result = [...result].sort((a, b) => (b.stock ?? 0) - (a.stock ?? 0));
    else if (sortBy === "discount-desc")
      result = [...result].sort(
        (a, b) => (Number(b.discount) || 0) - (Number(a.discount) || 0)
      );
    else if (sortBy === "name-asc")
      result = [...result].sort((a, b) => (a.title || "").localeCompare(b.title || "", "vi"));

    return result;
  }, [
    products,
    q,
    filterCat,
    filterBrand,
    filterPrice,
    filterStock,
    filterDiscount,
    filterSpec,
    sortBy,
  ]);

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
      imageSrc: form.imageSrc.trim() || IMAGES[0].v,
      colors: form.colors.split(",").map((c) => c.trim()).filter(Boolean),
      details: form.details.trim(),
      specs: Object.fromEntries(
        form.specs.filter((s) => s.k.trim()).map((s) => [s.k.trim(), s.v.trim()])
      ),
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
    window.confirm(
      `Nạp ${PRODUCTS.length} sản phẩm mẫu và danh mục mặc định? (ghi đè sản phẩm trùng id)`
    ) && run(() => seedSampleData(PRODUCTS, CATEGORIES), "Đã nạp dữ liệu mẫu.");

  const syncOfficialPhones = async () => {
    if (
      !window.confirm(
        "Đồng bộ bộ dữ liệu Điện thoại chính hãng 2023–2026 (chuẩn thông số NanoReview / GSMArena, tự động lọc bỏ máy nội địa, dùng link ảnh CDN) lên Firestore?"
      )
    ) {
      return;
    }
    setBusy(true);
    setMsg(null);
    try {
      const { phones, skippedDomestic } = await fetchOfficialPhonesFromApi("", "catalog");
      await saveProductsBatch(phones);
      await reload();
      const skippedText = skippedDomestic.length
        ? ` Đã tự động lọc bỏ ${skippedDomestic.length} máy nội địa / khóa mạng (${skippedDomestic
            .map((s) => s.title)
            .join(", ")}).`
        : "";
      setMsg({
        type: "ok",
        text: `Đã đồng bộ ${phones.length} điện thoại chính hãng (đầy đủ thông số & link ảnh) lên Firestore!${skippedText}`,
      });
    } catch (e) {
      setMsg({ type: "error", text: `${e.message || "Lỗi đồng bộ API"} ${e.code || ""}` });
    } finally {
      setBusy(false);
    }
  };

  const searchPhoneApiInForm = async (overrideSource) => {
    const src = typeof overrideSource === "string" ? overrideSource : apiSource;
    setApiBusy(true);
    setMsg(null);
    try {
      const res = await fetchOfficialPhonesFromApi(apiKeyword, src);
      setApiResult(res);
    } catch (e) {
      setMsg({ type: "error", text: e.message || "Không gọi được API thông số điện thoại." });
    } finally {
      setApiBusy(false);
    }
  };

  const applyApiPhoneToForm = (phone) => {
    setApiGallery(phone.galleryImages || []);
    setForm({
      ...toForm(phone),
      // Giữ id hiện tại nếu đang sửa sản phẩm đã có, hoặc dùng id chuẩn từ API nếu thêm mới
      id: form?.id || "",
    });
    setMsg({
      type: "ok",
      text: `Đã điền thông tin & link ảnh chính hãng của "${phone.title}". Kiểm tra lại giá rồi bấm Lưu!`,
    });
  };

  if (form) {
    return (
      <form onSubmit={submit} className="max-w-3xl flex flex-col gap-4">
        <PageTitle title={form.id ? "Sửa sản phẩm" : "Thêm sản phẩm"} />
        <Msg msg={msg} />

        {form.type === "Điện thoại" && (
          <div className="bg-zinc-50 border border-gray-200 rounded-lg p-4 flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <span className="text-sm font-semibold text-zinc-800">
                Lấy thông số &amp; Link ảnh Điện thoại từ API (Chỉ máy bán chính hãng)
              </span>
              <span className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded self-start">
                Tự động lọc bỏ máy nội địa / khóa mạng
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select
                className={inputCls}
                value={apiSource}
                onChange={(e) => {
                  const next = e.target.value;
                  setApiSource(next);
                  if (apiResult) searchPhoneApiInForm(next);
                }}
              >
                {PHONE_API_SOURCES.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
              <div className="sm:col-span-2 flex gap-2">
                <input
                  className={inputCls}
                  placeholder="Tìm tên máy, chip, hãng (VD: iPhone 16, S25, Leica, AnTuTu...) hoặc để trống"
                  value={apiKeyword}
                  onChange={(e) => setApiKeyword(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      searchPhoneApiInForm();
                    }
                  }}
                />
                <Btn
                  type="button"
                  variant="ghost"
                  className="whitespace-nowrap bg-white"
                  disabled={apiBusy}
                  onClick={() => searchPhoneApiInForm()}
                >
                  {apiBusy ? "Đang tải..." : "Tìm từ API"}
                </Btn>
              </div>
            </div>

            {apiResult && (
              <div className="flex flex-col gap-2">
                <div className="text-xs text-gray-500 flex flex-wrap justify-between gap-2">
                  <span>
                    Tìm thấy <strong>{apiResult.phones.length}</strong> mẫu chính hãng phù hợp.
                  </span>
                  {apiResult.skippedDomestic.length > 0 && (
                    <span
                      title={apiResult.skippedDomestic
                        .map((s) => `${s.title} (${s.reason})`)
                        .join(" • ")}
                      className="text-amber-700 cursor-help"
                    >
                      Đã ẩn {apiResult.skippedDomestic.length} máy nội địa:{" "}
                      {apiResult.skippedDomestic.map((s) => s.title).join(", ")}
                    </span>
                  )}
                </div>

                {apiResult.phones.length > 0 && (
                  <div className="max-h-56 overflow-y-auto divide-y divide-gray-100 bg-white border border-gray-200 rounded">
                    {apiResult.phones.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 px-3 py-2 hover:bg-zinc-50"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={item.imageSrc}
                            alt=""
                            className="w-10 h-10 object-contain rounded bg-zinc-100 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-sm font-medium truncate">{item.title}</div>
                            <div className="text-xs text-gray-500">
                              {item.brand} • {item.ram}GB/{item.storage}GB •{" "}
                              {formatPrice(item.price)}
                            </div>
                          </div>
                        </div>
                        <Btn
                          type="button"
                          variant="ghost"
                          className="whitespace-nowrap text-xs py-1 px-2.5"
                          onClick={() => applyApiPhoneToForm(item)}
                        >
                          Điền vào form
                        </Btn>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
        <Field label="Tên sản phẩm *">
          <input className={inputCls} value={form.title} onChange={set("title")} />
        </Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Hãng">
            <input
              className={inputCls}
              list="admin-brand-suggestions"
              value={form.brand}
              onChange={set("brand")}
              placeholder="VD: Apple, Samsung, Anker..."
            />
            <datalist id="admin-brand-suggestions">
              {brands.map((b) => (
                <option key={b} value={b} />
              ))}
            </datalist>
          </Field>
          <Field label="Danh mục *">
            <select className={inputCls} value={form.type} onChange={set("type")}>
              <option value="">— Chọn —</option>
              <optgroup label="Danh mục chính">
                {mainCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </optgroup>
              <optgroup label={ACCESSORY_GROUP_NAME}>
                {ACCESSORY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </optgroup>
            </select>
          </Field>
          <Field label="Giá bán (₫) *">
            <input
              type="number"
              min="0"
              className={inputCls}
              value={form.price}
              onChange={set("price")}
            />
          </Field>
          <Field label="Giảm giá (%)" hint="Để trống nếu không giảm">
            <input
              type="number"
              min="0"
              max="90"
              className={inputCls}
              value={form.discount}
              onChange={set("discount")}
            />
          </Field>
          <Field label="Tồn kho">
            <input
              type="number"
              min="0"
              className={inputCls}
              value={form.stock}
              onChange={set("stock")}
            />
          </Field>
          <Field label="Chọn nhanh ảnh mẫu có sẵn">
            <select
              className={inputCls}
              value={IMAGES.some((i) => i.v === form.imageSrc) ? form.imageSrc : ""}
              onChange={(e) => e.target.value && setForm({ ...form, imageSrc: e.target.value })}
            >
              <option value="">— Đang dùng Link ảnh trực tiếp bên dưới —</option>
              {IMAGES.map((i) => (
                <option key={i.v} value={i.v}>
                  {i.l}
                </option>
              ))}
            </select>
          </Field>
          <Field label="RAM (GB)" hint="Dùng cho bộ lọc điện thoại">
            <input
              type="number"
              min="0"
              className={inputCls}
              value={form.ram}
              onChange={set("ram")}
            />
          </Field>
          <Field label="Bộ nhớ (GB)">
            <input
              type="number"
              min="0"
              className={inputCls}
              value={form.storage}
              onChange={set("storage")}
            />
          </Field>
        </div>

        <div className="flex gap-4 items-start">
          <div className="flex-1 flex flex-col gap-2">
            <Field
              label="Link ảnh sản phẩm (URL)"
              hint="Dán trực tiếp link ảnh online (https://...) hoặc đường dẫn /assets/..."
            >
              <input
                className={inputCls}
                placeholder="https://example.com/product-image.jpg"
                value={form.imageSrc}
                onChange={set("imageSrc")}
              />
            </Field>
            {apiGallery.length > 1 && (
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-gray-500">Chọn góc ảnh từ API:</span>
                {apiGallery.map((url, idx) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => setForm({ ...form, imageSrc: url })}
                    className={`w-11 h-11 rounded border p-0.5 bg-white overflow-hidden ${
                      form.imageSrc === url
                        ? "border-red-500 ring-2 ring-red-200"
                        : "border-gray-200 hover:border-gray-400"
                    }`}
                    title={`Góc ảnh ${idx + 1}`}
                  >
                    <img src={url} alt="" className="w-full h-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="w-20 h-20 rounded border border-gray-200 bg-zinc-50 flex items-center justify-center overflow-hidden shrink-0 mt-1">
            {form.imageSrc ? (
              <img
                src={form.imageSrc}
                alt="Xem trước"
                className="w-full h-full object-contain"
              />
            ) : (
              <span className="text-[11px] text-gray-400 text-center px-1">Xem trước</span>
            )}
          </div>
        </div>

        <Field label="Màu sắc" hint="Cách nhau bằng dấu phẩy">
          <input className={inputCls} value={form.colors} onChange={set("colors")} />
        </Field>
        <Field label="Mô tả">
          <textarea rows={3} className={inputCls} value={form.details} onChange={set("details")} />
        </Field>

        <div className="flex flex-col gap-2">
          <span className="text-sm text-gray-600">Thông số kỹ thuật</span>
          {form.specs.map((s, i) => (
            <div key={i} className="flex gap-2">
              <input
                className={inputCls}
                placeholder="Tên (VD: Màn hình)"
                value={s.k}
                onChange={(e) => setSpec(i, "k", e.target.value)}
              />
              <input
                className={inputCls}
                placeholder="Giá trị"
                value={s.v}
                onChange={(e) => setSpec(i, "v", e.target.value)}
              />
              <Btn
                type="button"
                variant="ghost"
                onClick={() =>
                  setForm({ ...form, specs: form.specs.filter((_, j) => j !== i) })
                }
              >
                ×
              </Btn>
            </div>
          ))}
          <Btn
            type="button"
            variant="ghost"
            className="self-start"
            onClick={() => setForm({ ...form, specs: [...form.specs, { k: "", v: "" }] })}
          >
            + Thêm thông số
          </Btn>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Bảo hành (tháng)">
            <input
              type="number"
              min="0"
              className={inputCls}
              value={form.warrantyMonths}
              onChange={set("warrantyMonths")}
            />
          </Field>
          <Field label="Đơn vị bảo hành">
            <input
              className={inputCls}
              value={form.warrantyProvider}
              onChange={set("warrantyProvider")}
            />
          </Field>
        </div>
        <Field label="Chính sách bảo hành" hint="Mỗi dòng một điều khoản">
          <textarea
            rows={4}
            className={inputCls}
            value={form.warrantyPolicy}
            onChange={set("warrantyPolicy")}
          />
        </Field>
        <div className="flex gap-3">
          <Btn type="submit" disabled={busy}>
            {busy ? "Đang lưu..." : "Lưu"}
          </Btn>
          <Btn
            type="button"
            variant="ghost"
            onClick={() => {
              setForm(null);
              setApiResult(null);
              setApiGallery([]);
              setMsg(null);
            }}
          >
            Hủy
          </Btn>
        </div>
      </form>
    );
  }

  return (
    <div>
      <PageTitle title={`Sản phẩm (${products.length})`}>
        <Btn variant="ghost" onClick={syncOfficialPhones} disabled={busy}>
          Đồng bộ ĐT chính hãng (2023–2026)
        </Btn>
        <Btn variant="ghost" onClick={seed} disabled={busy}>
          Nạp dữ liệu mẫu
        </Btn>
        <Btn
          onClick={() => {
            setMsg(null);
            setApiResult(null);
            setApiGallery([]);
            setForm(emptyForm(categories[0]));
          }}
        >
          + Thêm sản phẩm
        </Btn>
      </PageTitle>
      <Msg msg={msg} />

      {/* Khung bộ lọc nâng cao cho Admin */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 mb-4 flex flex-col gap-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Field label="Tìm theo đặc điểm / từ khóa">
            <input
              className={inputCls}
              placeholder="Tên, màu, chip, pin, công suất (VD: 65W, MagSafe)..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </Field>

          <Field label="Danh mục">
            <select
              className={inputCls}
              value={filterCat}
              onChange={(e) => setFilterCat(e.target.value)}
            >
              <option value="all">Tất cả danh mục</option>
              <optgroup label="Danh mục chính">
                {mainCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </optgroup>
              <optgroup label={ACCESSORY_GROUP_NAME}>
                <option value={ACCESSORY_GROUP_NAME}>
                  Tất cả {ACCESSORY_GROUP_NAME}
                </option>
                {ACCESSORY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </optgroup>
            </select>
          </Field>

          <Field label="Hãng sản xuất">
            <select
              className={inputCls}
              value={filterBrand}
              onChange={(e) => setFilterBrand(e.target.value)}
            >
              <option value="all">Tất cả hãng</option>
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Khoảng giá">
            <select
              className={inputCls}
              value={filterPrice}
              onChange={(e) => setFilterPrice(e.target.value)}
            >
              {ADMIN_PRICE_RANGES.map((r) => (
                <option key={r.key} value={r.key}>
                  {r.label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Tình trạng tồn kho">
            <select
              className={inputCls}
              value={filterStock}
              onChange={(e) => setFilterStock(e.target.value)}
            >
              <option value="all">Tất cả tồn kho</option>
              <option value="in">Còn nhiều (&gt; 5)</option>
              <option value="low">Sắp hết hàng (1 – 5)</option>
              <option value="out">Hết hàng (0)</option>
            </select>
          </Field>

          <Field label="Khuyến mãi">
            <select
              className={inputCls}
              value={filterDiscount}
              onChange={(e) => setFilterDiscount(e.target.value)}
            >
              <option value="all">Tất cả</option>
              <option value="yes">Đang giảm giá</option>
              <option value="no">Không giảm giá</option>
            </select>
          </Field>

          <Field label="Cấu hình (RAM / Bộ nhớ)">
            <select
              className={inputCls}
              value={filterSpec}
              onChange={(e) => setFilterSpec(e.target.value)}
            >
              <option value="all">Tất cả cấu hình</option>
              {specOptions.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Sắp xếp theo">
            <select
              className={inputCls}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="default">Mặc định</option>
              <option value="price-asc">Giá: Thấp → Cao</option>
              <option value="price-desc">Giá: Cao → Thấp</option>
              <option value="stock-asc">Tồn kho: Ít → Nhiều</option>
              <option value="stock-desc">Tồn kho: Nhiều → Ít</option>
              <option value="discount-desc">Giảm giá nhiều nhất</option>
              <option value="name-asc">Tên: A → Z</option>
            </select>
          </Field>
        </div>

        <div className="flex items-center justify-between text-xs text-gray-500 pt-1 border-t border-gray-100">
          <span>
            Hiển thị <strong className="text-zinc-800">{list.length}</strong> /{" "}
            {products.length} sản phẩm
          </span>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-red-600 hover:underline font-medium"
            >
              ✕ Xóa tất cả bộ lọc
            </button>
          )}
        </div>
      </div>

      <Table head={["Sản phẩm", "Danh mục", "Giá", "Tồn kho", ""]}>
        {list.length === 0 ? (
          <tr>
            <td colSpan={5} className="px-3 py-8 text-center text-gray-500">
              Không tìm thấy sản phẩm nào khớp với bộ lọc hiện tại.
            </td>
          </tr>
        ) : (
          list.map((p) => (
            <tr key={p.id}>
              <td className="px-3 py-2">
                <div className="flex items-center gap-3">
                  <img
                    src={p.imageSrc}
                    alt=""
                    className="h-10 w-10 object-contain bg-zinc-100 rounded shrink-0"
                  />
                  <div>
                    <div className="font-medium">{p.title}</div>
                    <div className="text-xs text-gray-500">
                      {p.brand}
                      {p.ram || p.storage
                        ? ` • ${[p.ram && `${p.ram}GB`, p.storage && `${p.storage}GB`]
                            .filter(Boolean)
                            .join("/")}`
                        : ""}
                      {p.colors?.length ? ` • ${p.colors.slice(0, 2).join(", ")}` : ""}
                    </div>
                  </div>
                </div>
              </td>
              <td className="px-3 py-2">{p.type}</td>
              <td className="px-3 py-2">
                {formatPrice(p.price)}
                {p.discount ? (
                  <span className="text-xs text-red-500"> -{p.discount}%</span>
                ) : null}
              </td>
              <td
                className={`px-3 py-2 ${
                  (p.stock ?? 0) <= 5 ? "text-red-500 font-semibold" : ""
                }`}
              >
                {p.stock ?? 0}
              </td>
              <td className="px-3 py-2 text-right whitespace-nowrap">
                <Btn
                  variant="ghost"
                  onClick={() => {
                    setMsg(null);
                    setApiResult(null);
                    setApiGallery([]);
                    setForm(toForm(p));
                  }}
                >
                  Sửa
                </Btn>{" "}
                <Btn variant="danger" onClick={() => remove(p)} disabled={busy}>
                  Xóa
                </Btn>
              </td>
            </tr>
          ))
        )}
      </Table>
    </div>
  );
};

export default ProductsAdmin;
