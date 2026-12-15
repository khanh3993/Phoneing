/* eslint-disable react/prop-types */
import RedTitle from "../common/components/RedTitle";
import i18n from "../common/components/LangConfig";
import { Link } from "react-router-dom";
import { useProducts } from "../../context/ProductsContext";

const Featured = () => {
  const ShopNow = () => {
    return (
      <button className="mb-4 md:mb-0 flex gap-2 underline underline-offset-8 py-2  focus:underline-offset-2  ease-in-out  duration-300 transform hover:translate-x-4">
        <span> {i18n.t("featured.shopNow")}</span>
        <svg
          className="mt-1 "
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M3.5 12H20M20 12L13 5M20 12L13 19"
            stroke="#FAFAFA"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    );
  };
  const { products } = useProducts();
  const pick = (id, fallbackIndex) =>
    products.find((p) => p.id === id) || products[fallbackIndex] || products[0];
  const big = pick("iphone-15", 0);
  const wide = pick("samsung-galaxy-s24", 1);
  const small1 = pick("jbl-boombox-3", 2);
  const small2 = pick("airpods-pro-2", 3);

  const Tile = ({ item, className, imgClass }) => (
    <div className={`bg-black rounded relative overflow-hidden text-white ${className}`}>
      <Link to={`/san-pham/${item.id}`}>
        <img
          loading="lazy"
          src={item.imageSrc}
          alt={item.title}
          className={`absolute inset-0 m-auto transition-transform duration-300 hover:scale-105 opacity-50 hover:opacity-100 ${imgClass}`}
        />
      </Link>
      <div className="absolute bottom-0 left-0 right-0 p-5 flex flex-col gap-1 md:gap-2 pointer-events-none">
        <h2 className="text-lg md:text-2xl font-semibold font-inter">
          {item.title}
        </h2>
        <p className="text-sm line-clamp-2">{item.details}</p>
        <Link to={`/san-pham/${item.id}`} className="pointer-events-auto">
          <ShopNow />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col my-24 mx-auto">
      <div className="mx-2">
        <RedTitle title={i18n.t("featured.redTitle")} />
        <h2 className="text-2xl md:text-3xl font-semibold mb-14">
          {i18n.t("featured.title")}
        </h2>
      </div>
      <div className="flex flex-col xl:flex-row gap-8">
        <Tile item={big} className="h-[420px] md:h-[600px] md:w-[570px]" imgClass="max-h-[60%] object-contain" />
        <div className="flex flex-col gap-8">
          <Tile item={wide} className="h-[284px] md:w-[570px]" imgClass="max-h-[55%] object-contain" />
          <div className="flex flex-col md:flex-row gap-8">
            <Tile item={small1} className="h-[284px] md:w-[270px]" imgClass="max-h-[50%] object-contain" />
            <Tile item={small2} className="h-[284px] md:w-[270px]" imgClass="max-h-[50%] object-contain" />
          </div>
        </div>
      </div>
    </div>
  );
};
export default Featured;
