import { Link } from "react-router-dom";
import logo from "../../assets/phoneing-logo.svg";
import { STORE } from "../../data/store";

const Logo = () => {
  return (
    <Link
      to="/"
      aria-label={`${STORE.name} - Trang chủ`}
      className="flex items-center gap-2 shrink-0"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      <img src={logo} alt={`Logo ${STORE.name}`} className="h-9 w-9 md:h-10 md:w-10" />
      <span className="hidden sm:inline font-inter font-bold text-xl md:text-2xl tracking-tight">
        Phone<span className="text-red-500">ing</span>
      </span>
    </Link>
  );
};

export default Logo;
