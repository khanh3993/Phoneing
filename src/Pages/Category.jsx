import { useState } from "react";
import { Grid, Typography, Menu, MenuItem, Button, Divider } from "@mui/material";
import { Link } from "react-router-dom";
import FlashSaleItem from "../components/common/components/FlashSaleItem";
import MobileAccessories from "../components/Home/MobileAccessories";
import i18n from "../components/common/components/LangConfig";
import { useProducts } from "../context/ProductsContext";
import {
  ACCESSORY_CATEGORIES,
  ACCESSORY_GROUP_NAME,
  isAccessoryType,
} from "../data/products";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import ViewAll from "../components/common/components/ViewAll";
import WhiteButton from "../components/common/components/WhiteButton";

const Category = () => {
  const { products, categories: CATEGORIES } = useProducts();
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(CATEGORIES[0]);

  const mainCategories = CATEGORIES.filter(
    (c) => c && c !== "Phụ kiện" && !ACCESSORY_CATEGORIES.includes(c)
  );

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    setAnchorEl(null);
  };

  // Filter ITEMS based on the selected category
  const filteredItems = products.filter((item) =>
    selectedCategory === ACCESSORY_GROUP_NAME || selectedCategory === "Phụ kiện"
      ? isAccessoryType(item.type)
      : item.type === selectedCategory
  );

  return (
    <div className="container mx-auto mt-40 flex flex-col gap-5 px-4">
      <Typography variant="h3" align="center" gutterBottom>
        {selectedCategory}
      </Typography>
      <div className="flex justify-center mb-2">
        <Button
          style={{
            backgroundColor: "rgba(219, 68, 68, 1)",
            color: "white",
            fontWeight: "bold",
            padding: "10px 20px",
            borderRadius: "5px",
            textTransform: "capitalize",
            boxShadow: "0 2px 4px rgba(0, 0, 0, .2)",
          }}
          variant="contained"
          startIcon={<ArrowDropDownIcon />}
          onClick={handleMenuOpen}
        >
          Chọn danh mục
        </Button>

        <Menu
          id="category-menu"
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          className="mt-1"
        >
          {mainCategories.map((category) => (
            <MenuItem
              key={category}
              onClick={() => handleCategorySelect(category)}
            >
              <span className="text-base font-medium">{category}</span>
            </MenuItem>
          ))}
          <Divider />
          <MenuItem onClick={() => handleCategorySelect(ACCESSORY_GROUP_NAME)}>
            <span className="text-base font-semibold text-red-600">
              {ACCESSORY_GROUP_NAME} (Tất cả)
            </span>
          </MenuItem>
          {ACCESSORY_CATEGORIES.map((category) => (
            <MenuItem
              key={category}
              onClick={() => handleCategorySelect(category)}
            >
              <span className="text-sm pl-3 text-gray-700">• {category}</span>
            </MenuItem>
          ))}
        </Menu>
      </div>

      <div className="max-w-screen-lg mx-auto w-full">
        <MobileAccessories
          activeCategory={selectedCategory}
          onSelect={handleCategorySelect}
        />
      </div>
      <div className="relative mx-2 my-10 flex flex-row gap-2 md:gap-12 transition-transform duration-300 transform ">
        <Grid container spacing={3} justifyContent="center" alignItems="center">
          {filteredItems.map((item, index) => (
            <Grid item key={item.id}>
              <FlashSaleItem
                item={item}
                index={index}
                totalItems={filteredItems.length}
                stars={item.stars}
                rates={item.rates}
              />
            </Grid>
          ))}
        </Grid>
      </div>
      <div className="mt-6 flex justify-center gap-5 md:gap-20 items-center md:mx-12 ">
        <Link to="..">
          <WhiteButton name={i18n.t("whiteButtons.backToHomePage")} />
        </Link>
        <ViewAll name={i18n.t("redButtons.viewAllProducts")} />
      </div>
    </div>
  );
};

export default Category;
