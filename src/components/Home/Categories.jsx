import RedTitle from "../common/components/RedTitle";
import i18n from "../common/components/LangConfig";
import { Link } from "react-router-dom";
import { Grid } from "@mui/material";
import PropTypes from "prop-types";
import { useProducts } from "../../context/ProductsContext";
import { ACCESSORY_CATEGORIES, ACCESSORY_GROUP_NAME, isAccessoryType } from "../../data/products";
import MobileAccessories from "./MobileAccessories";

const ICONS = {
  "Điện thoại": (
    <>
      <rect x="17" y="6" width="22" height="44" rx="5" />
      <line x1="24" y1="12" x2="32" y2="12" />
      <circle cx="28" cy="43" r="1.5" />
    </>
  ),
  "Tai nghe": (
    <>
      <path d="M10 32v-4a18 18 0 0 1 36 0v4" />
      <rect x="8" y="31" width="9" height="15" rx="4" />
      <rect x="39" y="31" width="9" height="15" rx="4" />
    </>
  ),
  Loa: (
    <>
      <rect x="14" y="6" width="28" height="44" rx="6" />
      <circle cx="28" cy="20" r="5" />
      <circle cx="28" cy="36" r="8" />
    </>
  ),
};
const FALLBACK = (
  <>
    <rect x="10" y="22" width="36" height="12" rx="6" />
    <path d="M18 22v-6M38 22v-6M22 34v8M34 34v8" />
  </>
);

const Category = ({ name, count }) => (
  <Link
    to={`/san-pham?category=${encodeURIComponent(name)}`}
    onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    className="w-full flex gap-4 items-center justify-center flex-col bg-white py-8 rounded-lg border border-gray-300 transition duration-300 hover:bg-red-50 hover:shadow-xl hover:-translate-y-2"
  >
    <svg
      width="56"
      height="56"
      viewBox="0 0 56 56"
      fill="none"
      stroke="#1B1A1F"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name] || FALLBACK}
    </svg>
    <div className="text-lg">{name}</div>
    <div className="text-xs text-gray-500">{count} sản phẩm</div>
  </Link>
);

Category.propTypes = {
  name: PropTypes.string.isRequired,
  count: PropTypes.number.isRequired,
};

const Categories = () => {
  const { products, categories } = useProducts();
  const mainNames = (categories?.length ? categories.map((c) => c.name || c) : [])
    .filter((name) => Boolean(name) && name !== "Phụ kiện" && !ACCESSORY_CATEGORIES.includes(name));
  const accessoryCount = products.filter((p) => isAccessoryType(p.type)).length;

  return (
    <div className="px-4 py-12 flex flex-col gap-10">
      <div>
        <RedTitle title={i18n.t("category.redTitle")} />
        <div className="flex gap-20 flex-col md:flex-row mb-8">
          <h2 className="text-xl md:text-3xl font-semibold ">
            {i18n.t("category.title")}
          </h2>
        </div>
        <Grid container spacing={2} justifyContent="center" alignItems="stretch">
          {mainNames.map((name) => (
            <Grid item key={name} xs={6} sm={4} md={3}>
              <Category
                name={name}
                count={products.filter((p) => p.type === name).length}
              />
            </Grid>
          ))}
          <Grid item xs={6} sm={4} md={3}>
            <Category name={ACCESSORY_GROUP_NAME} count={accessoryCount} />
          </Grid>
        </Grid>
      </div>

      <MobileAccessories />
    </div>
  );
};

export default Categories;
