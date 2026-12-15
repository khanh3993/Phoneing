import PropTypes from "prop-types";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { CATEGORIES, PRODUCTS } from "../data/products";
import { fetchCategories, fetchProducts } from "../services/productService";

const ProductsContext = createContext({
  products: PRODUCTS,
  categories: CATEGORIES,
  loading: false,
  reload: () => {},
});

export const useProducts = () => useContext(ProductsContext);

export const ProductsProvider = ({ children }) => {
  // Hiển thị ngay dữ liệu mẫu, sau đó thay bằng dữ liệu Firestore nếu có
  const [products, setProducts] = useState(PRODUCTS);
  const [categories, setCategories] = useState(CATEGORIES);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    const [list, cats] = await Promise.all([fetchProducts(), fetchCategories()]);
    setProducts(list);
    setCategories(cats);
    setLoading(false);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return (
    <ProductsContext.Provider value={{ products, categories, loading, reload }}>
      {children}
    </ProductsContext.Provider>
  );
};

ProductsProvider.propTypes = { children: PropTypes.node.isRequired };
