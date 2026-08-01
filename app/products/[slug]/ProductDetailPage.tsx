"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { FaStar, FaShoppingCart, FaBolt } from "react-icons/fa";
import "./ProductDetail.css";
import { FaCheckCircle, FaTruck, FaUndo } from "react-icons/fa";
import { useCart } from "@/context/CartContext";
import Link from "next/link";
import toast from "react-hot-toast";
import { FaShareAlt } from "react-icons/fa";
export default function ProductDetail({
  initialProduct,
}: any) {
  
const [product] = useState(initialProduct);

const [selectedVariant, setSelectedVariant] =
  useState(initialProduct?.variants?.[0]);

const [selectedSize, setSelectedSize] =
  useState<string | null>(null);
  const [openSection, setOpenSection] = useState("details");
  const [similarProducts, setSimilarProducts] = useState<any[]>([]);
  const [alsoLikedProducts, setAlsoLikedProducts] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const isVariantOutOfStock = (variant: any) => {
  return variant?.sizes?.every(
    (s: any) => s.stock <= 0
  );
};


const isProductOutOfStock = () => {
  return product?.variants?.every((v: any) =>
    v.sizes?.every((s: any) => s.stock <= 0)
  );
};
const handleShare = async () => {
  const productUrl = window.location.href;

  try {
    if (navigator.share) {
      await navigator.share({
        title: product.name,
        text: `Check out ${product.name}`,
        url: productUrl,
      });
    } else {
      await navigator.clipboard.writeText(productUrl);
      toast.success("Product link copied");
    }
  } catch (error) {
    console.log("Share cancelled");
  }
};


const selectedSizeStock = selectedVariant?.sizes?.find(
  (s: any) => s.size === selectedSize
)?.stock || 0;
  const { refreshCart } = useCart();
  const images =
  selectedVariant?.images?.length
    ? selectedVariant.images
    : selectedVariant?.image
    ? [selectedVariant.image]
    : [product.primaryImage];
    useEffect(() => {

  // Auto select first available size
  if (selectedVariant?.sizes?.length) {

    const availableSize =
      selectedVariant.sizes.find(
        (s: any) => s.stock > 0
      );

    // only one size
    if (
      selectedVariant.sizes.length === 1 &&
      availableSize
    ) {
      setSelectedSize(availableSize.size);
    } else {
      setSelectedSize(null);
    }
  }

}, [selectedVariant]);
useEffect(() => {
  const fetchSimilarProducts = async () => {
    try {
      const res = await fetch(
        `/api/products/similar/${product.slug || product._id}`
      );

      const data = await res.json();

      if (data.success) {
        setSimilarProducts(data.data);
      }
    } catch (error) {
      console.error(error);
    }
  };

  fetchSimilarProducts();
}, [product]);
useEffect(() => {

  const fetchAlsoLikedProducts = async () => {

    try {

      const res = await fetch(
        `/api/products/also-liked/${product.slug || product._id}`
      );

      const data = await res.json();

      if (data.success) {
        setAlsoLikedProducts(data.data);
      }

    } catch (error) {
      console.error(error);
    }
  };

  fetchAlsoLikedProducts();

}, [product]);


const addToCart = async () => {
 if(isProductOutOfStock()){
 toast.error("Product is out of stock");
 return;
}

if(!selectedSize){
 toast.error("Please select a size");
 return;
}


const selectedSizeData =
selectedVariant?.sizes?.find(
(s:any)=>s.size===selectedSize
);


if(!selectedSizeData || selectedSizeData.stock<=0){
 toast.error("Selected size is out of stock");
 return;
}

const newItem = {
  productId: product._id,
  name: product.name,

  imageUrl:
    selectedVariant?.images?.[0]?.url ||
    product.primaryImage?.url,

  originalPrice: product.originalPrice,
  discountedPrice:
    product.discountedPrice || product.originalPrice,

  quantity: 1,

  size: selectedSize,
  variant: {
    color: selectedVariant?.color,
  },
};

  try {
    const sessionRes = await fetch("/api/auth/session");
    const session = await sessionRes.json();

    if (session?.user?.id) {
      // Logged-in user
const res = await fetch("/api/cart", {
  method: "POST",
  headers: { 
    "Content-Type": "application/json" 
  },
  body: JSON.stringify(newItem),
});

const data = await res.json();

if (!res.ok) {
  toast.error(data.message);
  return;
}

refreshCart(); // ADD THIS

toast.success("Added to cart");
    } else {
      // Guest user
const cart = JSON.parse(
  localStorage.getItem("cart") || "[]"
);

// find same product + size + color
const existingIndex = cart.findIndex(
  (item: any) =>
    item.productId === newItem.productId &&
    item.size === newItem.size &&
    item.variant?.color === newItem.variant?.color
);

if (existingIndex > -1) {

  const currentQty = cart[existingIndex].quantity;

  if (currentQty + 1 > selectedSizeData.stock) {
    toast.error(
      `Only ${selectedSizeData.stock} item${
        selectedSizeData.stock === 1 ? "" : "s"
      } available for this size.`
    );
    return;
  }

  cart[existingIndex].quantity += 1;

} else {

  cart.push(newItem);

}

localStorage.setItem(
  "cart",
  JSON.stringify(cart)
);

refreshCart();

toast.success("Added to cart");
    }
  } catch (err) {
    console.error(err);
   toast.error("Something went wrong. Please try again.");
  }
};

const buyNow = async () => {
  if(isProductOutOfStock()){
 toast.error("Product is out of stock");
 return;
}


if(selectedSize){

const sizeStock =
selectedVariant?.sizes?.find(
(s:any)=>s.size===selectedSize
)?.stock || 0;


if(sizeStock<=0){
 toast.error("Selected size is out of stock");
 return;
}

}
const availableSizes =
  selectedVariant?.sizes?.filter(
    (s: any) => s.stock > 0
  ) || [];

if (
  availableSizes.length > 1 &&
  !selectedSize
) {
 toast.error("Please select a size");
  return;
}

const newItem = {
  productId: product._id,
  name: product.name,

  imageUrl:
    selectedVariant?.images?.[0]?.url ||
    product.primaryImage?.url,

  originalPrice: product.originalPrice,
  discountedPrice:
    product.discountedPrice || product.originalPrice,

  quantity: 1,

  size: selectedSize,
  variant: {
    color: selectedVariant?.color,
  },
};

  // Save single item for Buy Now
  sessionStorage.setItem("buyNowItem", JSON.stringify(newItem));
  window.location.href = "/checkout?buyNow=true";
};



  const discount = product.discountedPrice
    ? Math.round(
        ((product.originalPrice - product.discountedPrice) /
          product.originalPrice) *
          100
      )
    : 0;
   // Add this state (already there, just making sure)
const [activeImageIndex, setActiveImageIndex] = useState(0);

// Corrected Mouse Handlers
const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>, index: number) => {
  const container = e.currentTarget;
  const lens = document.getElementById(`lens-${index}`);
  
  if (!lens || !images[index]) return;

  const { left, top, width, height } = container.getBoundingClientRect();
  
  let x = e.clientX - left;
  let y = e.clientY - top;

  const lensSize = 180;

  // Keep lens inside bounds
  x = Math.max(lensSize / 2, Math.min(x, width - lensSize / 2));
  y = Math.max(lensSize / 2, Math.min(y, height - lensSize / 2));

  lens.style.left = `${x - lensSize / 2}px`;
  lens.style.top = `${y - lensSize / 2}px`;

  const zoom = 2.3; // You can adjust this

  const bgX = -(x * zoom - lensSize / 2);
  const bgY = -(y * zoom - lensSize / 2);

  lens.style.backgroundImage = `url(${images[index]?.url || images[index]})`;
  lens.style.backgroundSize = `${width * zoom}px ${height * zoom}px`;
  lens.style.backgroundPosition = `${bgX}px ${bgY}px`;
  lens.style.display = 'block';
};

const handleMouseLeave = () => {
  document.querySelectorAll('.magnifier-lens').forEach((lens) => {
    (lens as HTMLElement).style.display = 'none';
  });
};
useEffect(() => {
  const fetchReviews = async () => {
    try {
      const res = await fetch(
        `/api/reviews?productId=${product._id}`
      );

      const data = await res.json();

      if (data.success) {
        setReviews(data.reviews);
      }
    } catch (err) {
      console.error(err);
    }
  };

  fetchReviews();
}, [product._id]);

  return (
    <div className="proddetailpgWrapper">

      {/* BREADCRUMB */}
   <div className="proddetailpgBreadcrumb">
  <span>Home</span> /{" "}
  <span>{product.category?.name || "Category"}</span> /{" "}
  <span className="active">{product.name}</span>
</div>

      <div className="proddetailpgMain">

 {/* LEFT IMAGES */}
<div className="proddetailpgLeft">
  <div className={`proddetailpgImageGrid ${images.length === 1 ? "singleImage" : "multiImage"}`}>
    {images.map((img: any, i: number) => (
      <div 
        key={i} 
        className="proddetailpgImgBox magnifier-container"
        onMouseMove={(e) => handleMouseMove(e, i)}
        onMouseLeave={handleMouseLeave}
      >
        <Image
          src={img?.url || img}
          alt="product"
          fill
          className="proddetailpgImg"
          priority={i === 0}
        />

        {/* Magnifier Lens */}
        <div className="magnifier-lens" id={`lens-${i}`}></div>
      </div>
    ))}
  </div>
</div>

        {/* RIGHT DETAILS */}
        <div className="proddetailpgRight">

         <div className="productTitleRow">

  <h1 className="proddetailpgTitle">
    {product.name}
  </h1>

  <button
    className="shareBtn"
    onClick={handleShare}
    aria-label="Share product"
  >
    <FaShareAlt />
  </button>

</div>

 <div className="proddetailpgRating">
  {[1,2,3,4,5].map((star) => (
    <FaStar
      key={star}
      color={
        star <= Math.round(product.averageRating || 0)
          ? "#f5a623"
          : "#ddd"
      }
    />
  ))}

  <span className="ratingText">
    ({product.averageRating || 0})
  </span>
</div>

          <div className="proddetailpgDivider" />

          {/* PRICE */}
          <div className="proddetailpgPriceRow">
            <span className="proddetailpgPrice">
              €{product.discountedPrice || product.originalPrice}
            </span>

            {product.discountedPrice && (
              <>
                <span className="proddetailpgOriginal">
                  €{product.originalPrice}
                </span>

                <span className="proddetailpgDiscount">
                  ({discount}% OFF)
                </span>
              </>
            )}
          </div>

         <p className="proddetailpgTax">
  inclusive of all taxes
</p>


{isProductOutOfStock() && (
  <div className="outOfStockBanner">
    Out of Stock
  </div>
)}

          {/* COLORS */}
         {/* COLORS */}
{product.variants?.length > 1 && (
  <div className="proddetailpgBlock">

    <h4 className="variant-heading">
      More Colors
    </h4>

    <div className="proddetailpgColors">

      {product.variants?.map((v: any) => {

      const allOutOfStock =
v.sizes?.every(
(s:any)=>s.stock <= 0
);

        return (
          <span
            key={v.color}
            className={`proddetailpgColor ${
              selectedVariant?.color === v.color
                ? "active"
                : ""
            } ${
              allOutOfStock
                ? "disabledColor"
                : ""
            }`}
            style={{
              background: v.colorCode,
              opacity: allOutOfStock ? 0.4 : 1,
              cursor: allOutOfStock
                ? "not-allowed"
                : "pointer",
            }}
            onClick={() => {
              if (!allOutOfStock) {
                setSelectedVariant(v);
              }
            }}
          />
        );
      })}

    </div>

  </div>
)}

{/* SIZES */}
<div className="proddetailpgBlock">

  <h4 className="variant-heading">
    Select Size
  </h4>

  <div className="proddetailpgSizes">

   {selectedVariant?.sizes?.map((s:any)=>(

     <span
key={s.size}
onClick={()=>{
  if(s.stock > 0){
    setSelectedSize(s.size);
  }
}}
className={`
proddetailpgSize
${s.stock <= 0 ? "disabled" : ""}
${selectedSize === s.size ? "active" : ""}
`}
>
{s.size}

</span>

    ))}

  </div>


</div>

          {/* BUTTONS */}
         {/* BUTTONS */}
<div className="proddetailpgBtns">

<button
className="proddetailpgCart"
onClick={addToCart}
disabled={isProductOutOfStock()}
>
  <FaShoppingCart /> Add to Cart
</button>


<button
className="proddetailpgBuy"
onClick={buyNow}
disabled={isProductOutOfStock()}
>
  <FaBolt /> Buy Now
</button>

</div>

          {/* INFO */}
        <div className="proddetailpgInfo">
  <p><FaCheckCircle /> 100% Original Products</p>
  <p><FaTruck /> Pay on delivery might be available</p>
  <p><FaUndo /> Easy 7 days returns and exchanges</p>
</div>

      <div className="proddetailpgAccordion">

  {/* PRODUCT DETAILS */}
  <div className="accordionItem">
    <div
      className="accordionHeader"
      onClick={() =>
        setOpenSection(openSection === "details" ? "" : "details")
      }
    >
      <span>Product Details</span>
      <span>{openSection === "details" ? "-" : "+"}</span>
    </div>

  <div className={`accordionContent ${openSection === "details" ? "open" : ""}`}>
  <p>{product.description}</p>

  {product.specifications && (
    <div className="specGrid">
      {product.specifications.split("\n").map((line: string, i: number) => {
        const [label, value] = line.split(":");

        return (
          <div key={i} className="specItem">
            <span className="specLabel">{label}</span>
            <span className="specValue">{value}</span>
          </div>
        );
      })}
    </div>
  )}
</div>
  </div>

  {/* SPECIFICATIONS */}
<div className="accordionItem">
  <div
    className="accordionHeader"
    onClick={() =>
      setOpenSection(openSection === "specs" ? "" : "specs")
    }
  >
    <span>Specifications</span>
    <span>{openSection === "specs" ? "-" : "+"}</span>
  </div>

  <div className={`accordionContent ${openSection === "specs" ? "open" : ""}`}>
    <div className="specGrid">

      <div className="specItem">
        <span className="specLabel">Fabric</span>
        <span className="specValue">{product.fabric}</span>
      </div>

      <div className="specItem">
        <span className="specLabel">Sleeve</span>
        <span className="specValue">{product.sleeveType}</span>
      </div>

      <div className="specItem">
        <span className="specLabel">Neckline</span>
        <span className="specValue">{product.neckline}</span>
      </div>

      <div className="specItem">
        <span className="specLabel">Fit</span>
        <span className="specValue">{product.fitType}</span>
      </div>

    </div>
  </div>
</div>
<div className="accordionItem">

  <div
    className="accordionHeader"
    onClick={() =>
      setOpenSection(
        openSection === "reviews" ? "" : "reviews"
      )
    }
  >
    <span>
      Customer Reviews ({reviews.length})
    </span>

    <span>
      {openSection === "reviews" ? "-" : "+"}
    </span>
  </div>

  <div
    className={`accordionContent ${
      openSection === "reviews" ? "open" : ""
    }`}
  >
    {reviews.length === 0 ? (

      <p>No reviews yet.</p>

    ) : (

      reviews.map((review: any) => (
        <div
          key={review._id}
          className="prodreviewCard"
        >

          <div className="reviewHeader">

            <div>

<h4 className="reviewUser">
  {review.user
    ? review.user.firstName || review.user.lastName
      ? `${review.user.firstName} ${review.user.lastName}`.trim()
      : review.user.email.split("@")[0]
    : "Anonymous"}
</h4>

              <span className="reviewDate">
                {new Date(
                  review.createdAt
                ).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>

            </div>

            <div className="reviewStars">
              {[1, 2, 3, 4, 5].map((star) => (
                <FaStar
                  key={star}
                  color={
                    star <= review.rating
                      ? "#fcb301"
                      : "#ddd"
                  }
                />
              ))}
            </div>

          </div>

          {review.comment && (
            <p className="reviewComment">
              {review.comment}
            </p>
          )}

        </div>
      ))

    )}
  </div>

</div>


</div>
{/* CUSTOMER REVIEWS */}

        </div>
      </div>

  {/* SIMILAR PRODUCTS */}
{/* SIMILAR PRODUCTS */}
{similarProducts.length > 0 && (
  <div className="proddetailpgSection">
    <h2 className="similar-heading">SIMILAR PRODUCTS</h2>
    <div className="productsGrid">   {/* ← Changed to productsGrid */}
      {similarProducts.map((item: any) => {
        const hoverImg =
          item.variants?.[0]?.images?.[1]?.url ||
          item.variants?.[0]?.images?.[0]?.url ||
          item.primaryImage?.url;

        const discount =
          item.discountedPrice && item.originalPrice
            ? Math.round(
                ((item.originalPrice - item.discountedPrice) /
                  item.originalPrice) *
                  100
              )
            : 0;

        return (
          <Link
            href={`/products/${item.slug}`}
            className="productCard"          // ← Unified class
            key={item._id}
          >
            <div className="productImageBox">
              <Image
                src={item.primaryImage?.url}
                alt={item.name}
                fill
                className="productImage defaultImg"
              />
              <Image
                src={hoverImg}
                alt={item.name}
                fill
                className="productImage hoverImg"
              />

              {/* Rating Badge */}
              <div className="ratingBadge">
                <span className="star">★</span>
                <span>
                  {item.averageRating?.toFixed?.(1) || "4.5"}
                </span>
              </div>
            </div>

            <h3 className="productName">{item.name}</h3>

            <div className="priceBox">
              <span className="discountPrice">
                €{item.discountedPrice || item.originalPrice}
              </span>

              {item.discountedPrice && item.originalPrice && (
                <>
                  <span className="originalPrice">
                    €{item.originalPrice}
                  </span>
                  <span className="discountPercent">
                    {discount}% OFF
                  </span>
                </>
              )}
            </div>
          </Link>
        );
      })}
    </div>
  </div>
)}

{/* CUSTOMERS ALSO LIKED */}
{alsoLikedProducts.length > 0 && (
  <div className="proddetailpgSection">
    <h2 className="liked-heading">CUSTOMERS ALSO LIKED</h2>
    <div className="productsGrid">   {/* ← Changed to productsGrid */}
      {alsoLikedProducts.map((item: any) => {
        const hoverImg =
          item.variants?.[0]?.images?.[1]?.url ||
          item.variants?.[0]?.images?.[0]?.url ||
          item.primaryImage?.url;

        const discount =
          item.discountedPrice && item.originalPrice
            ? Math.round(
                ((item.originalPrice - item.discountedPrice) /
                  item.originalPrice) *
                  100
              )
            : 0;

        return (
          <Link
            href={`/products/${item.slug}`}
            className="productCard"          // ← Unified class
            key={item._id}
          >
            <div className="productImageBox">
              <Image
                src={item.primaryImage?.url}
                alt={item.name}
                fill
                className="productImage defaultImg"
              />
              <Image
                src={hoverImg}
                alt={item.name}
                fill
                className="productImage hoverImg"
              />

              <div className="ratingBadge">
                <span className="star">★</span>
                <span>
                  {item.averageRating?.toFixed?.(1) || "4.5"}
                </span>
              </div>
            </div>

            <h3 className="productName">{item.name}</h3>

            <div className="priceBox">
              <span className="discountPrice">
                €{item.discountedPrice || item.originalPrice}
              </span>

              {item.discountedPrice && item.originalPrice && (
                <>
                  <span className="originalPrice">
                    €{item.originalPrice}
                  </span>
                  <span className="discountPercent">
                    {discount}% OFF
                  </span>
                </>
              )}
            </div>
          </Link>
        );
      })}
    </div>
  </div>
)}

    </div>
  );
}