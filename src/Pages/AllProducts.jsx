import { useMemo, useState } from "react";
import { Grid, Typography } from "@mui/material";
import { useSearchParams } from "react-router-dom";
import FlashSaleItem from "../components/common/components/FlashSaleItem";
import { useProducts } from "../context/ProductsContext";

const PRICE_RANGES = [
  { key: "all", label: "Tất cả mức giá", min: 0, max: Infinity },
  { key: "u5", label: "Dưới 5 triệu", min: 0, max: 5_000_000 },
  { key: "5-10", label: "5 – 10 triệu", min: 5_000_000, max: 10_000_000 },
  { key: "10-20", label: "10 – 20 triệu", min: 10_000_000, max: 20_000_000 },
  { key: "o20", label: "Trên 20 triệu", min: 20_000_000, max: Infinity },
];

const SORTS = [
  { key: "default", label: "Mặc định" },
  { key: "price-asc", label: "Giá tăng dần" },
  { key: "price-desc", label: "Giá giảm dần" },
  { key: "rates", label: "Đánh giá nhiều nhất" },
  { key: "discount", label: "Giảm giá nhiều nhất" },
];

const PAGE_SIZE = 8;

// eslint-disable-next-line react/prop-types
const Select = ({ label, value, onChange, children }) => (
  <label className="flex flex-col text-sm gap-1">
    <span className="text-gray-500">{label}</span>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="border border-gray-300 rounded px-3 py-2 bg-white"
    >
      {children}
    </select>
  </label>
);

const AllProducts = () => {
  const { products, categories: CATEGORIES } = useProducts();
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get("q") || "");
  const [category, setCategory] = useState(params.get("category") || "all");
  const [brand, setBrand] = useState("all");
  const [priceKey, setPriceKey] = useState("all");
  const [ram, setRam] = useState("all");
  const [sort, setSort] = useState("default");
  const [shown, setShown] = useState(PAGE_SIZE);

  const brands = useMemo(
    () => [...new Set(products.map((p) => p.brand).filter(Boolean))].sort(),
    [products]
  );
  const rams = useMemo(
    () => [...new Set(products.map((p) => p.ram).filter(Boolean))].sort((a, b) => a - b),
    [products]
  );

  const filtered = useMemo(() => {
    const range = PRICE_RANGES.find((r) => r.key === priceKey);
    const term = q.trim().toLowerCase();
    let list = products.filter(
      (p) =>
        (category === "all" || p.type === category) &&
        (brand === "all" || p.brand === brand) &&
        p.price >= range.min &&
        p.price < range.max &&
        (ram === "all" || p.ram === Number(ram)) &&
        (!term ||
          `${p.title} ${p.brand} ${p.type}`.toLowerCase().includes(term))
    );
    if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    if (sort === "rates") list = [...list].sort((a, b) => b.rates - a.rates);
    if (sort === "discount")
      list = [...list].sort((a, b) => (Number(b.discount) || 0) - (Number(a.discount) || 0));
    return list;
  }, [products, q, category, brand, priceKey, ram, sort]);

  const reset = (setter) => (v) => {
    setter(v);
    setShown(PAGE_SIZE);
  };

  return (
    <div className="mt-40 flex flex-col gap-5 px-4">
      <Typography variant="h3" align="center" gutterBottom>
        Tất cả sản phẩm
      </Typography>

      <div className="max-w-screen-lg mx-auto w-full grid grid-cols-2 md:grid-cols-6 gap-3 items-end">
        <label className="flex flex-col text-sm gap-1 col-span-2">
          <span className="text-gray-500">Tìm kiếm</span>
          <input
            value={q}
            onChange={(e) => reset(setQ)(e.target.value)}
            placeholder="Tên sản phẩm, hãng..."
            className="border border-gray-300 rounded px-3 py-2"
          />
        </label>
        <Select label="Danh mục" value={category} onChange={reset(setCategory)}>
          <option value="all">Tất cả</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </Select>
        <Select label="Hãng" value={brand} onChange={reset(setBrand)}>
          <option value="all">Tất cả hãng</option>
          {brands.map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </Select>
        <Select label="Mức giá" value={priceKey} onChange={reset(setPriceKey)}>
          {PRICE_RANGES.map((r) => (
            <option key={r.key} value={r.key}>{r.label}</option>
          ))}
        </Select>
        <Select label="RAM" value={ram} onChange={reset(setRam)}>
          <option value="all">Tất cả</option>
          {rams.map((r) => (
            <option key={r} value={r}>{r} GB</option>
          ))}
        </Select>
        <Select label="Sắp xếp" value={sort} onChange={reset(setSort)}>
          {SORTS.map((s) => (
            <option key={s.key} value={s.key}>{s.label}</option>
          ))}
        </Select>
      </div>

      <p className="text-center text-sm text-gray-500">
        {filtered.length} sản phẩm
      </p>

      <div className="mx-auto">
        {filtered.length === 0 ? (
          <p className="text-center py-20 text-gray-500">Không có sản phẩm phù hợp bộ lọc.</p>
        ) : (
          <Grid container spacing={6} justifyContent="center" alignItems="center">
            {filtered.slice(0, shown).map((item) => (
              <Grid item key={item.id}>
                <FlashSaleItem item={item} stars={item.stars} rates={item.rates} />
              </Grid>
            ))}
          </Grid>
        )}
      </div>

      {shown < filtered.length && (
        <div className="flex justify-center my-10">
          <button
            onClick={() => setShown(shown + PAGE_SIZE)}
            className="border border-gray-400 rounded px-10 py-3 hover:bg-gray-100"
          >
            Xem thêm
          </button>
        </div>
      )}
    </div>
  );
};

export default AllProducts;
