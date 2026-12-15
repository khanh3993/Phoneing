// TopHeader.jsx
import i18n from "../common/components/LangConfig";
import { Link } from "react-router-dom";
import { STORE } from "../../data/store";

const TopHeader = () => {
  return (
    <div className="fixed top-0 left-0 w-full bg-black z-40 px-2 md:px-4">
      <div className="bg-black flex justify-between items-center lg:px-64 py-1 md:py-2">
        <div className="text-white flex justify-center gap-2 items-center flex-1">
          <h1 className="text-[11px] md:text-sm">
            {i18n.t("topHeader")}
          </h1>
          <Link to="/allProducts">
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="text-sm md:text-base font-semibold underline whitespace-nowrap"
            >
              {i18n.t("shop")}
            </button>
          </Link>
        </div>
        <a
          href={STORE.phoneLink}
          className="hidden md:block text-white text-sm whitespace-nowrap ml-6"
        >
          Hotline: {STORE.phone}
        </a>
      </div>
    </div>
  );
};

export default TopHeader;
