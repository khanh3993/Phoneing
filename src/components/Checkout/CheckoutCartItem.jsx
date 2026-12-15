/* eslint-disable react/prop-types */

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { formatPrice } from "../../data/format";

const CheckoutCartItem = ({ item }) => {
  const [quantity, setQuantity] = useState(item.quantity);

  useEffect(() => {
    setQuantity(item.quantity);
  }, [item.quantity]);

  return (
    <div className=" flex flex-row justify-between items-center ">
      <div className="flex items-center gap-6 ">
        <div className="flex ">
          <Link to={{ pathname: `/san-pham/${item.id}` }} key={item.id}>
            <img
              loading="lazy"
              src={item.imageSrc}
              alt={item.title}
              className="w-14 h-14  "
            />
          </Link>
        </div>
        <div>
          <p className="text-xs md:text-base md:absolute">{item.title}</p>
        </div>
      </div>
      <div className="flex items-center ">
        <p className="text-gray-500">
          {formatPrice(item.price)}
          {quantity >= 1 ? ` x ${quantity}` : ""}
        </p>
      </div>
    </div>
  );
};

export default CheckoutCartItem;
