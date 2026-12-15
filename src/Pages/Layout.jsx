// Layout.js
import { Outlet } from "react-router-dom";
import Header from "../components/Header/Header";
import Footer from "../components/Footer/Footer";
import TopHeader from "../components/TopHeader/TopHeader";
import RouteSeo from "../components/common/components/Seo";
import CompareBar from "../components/common/components/CompareBar";

const Layout = () => {
  return (
    <>
      <RouteSeo />
      <TopHeader />
      <Header />
      <Outlet />
      <Footer />
      <CompareBar />
    </>
  );
};

export default Layout;
