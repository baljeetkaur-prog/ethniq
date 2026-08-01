"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import "./CartPage.css";
import { FaTag, FaShoppingBag } from "react-icons/fa";   
import { useCart } from "@/context/CartContext";
import { loadStripe } from "@stripe/stripe-js";
import toast from "react-hot-toast";
import CartSkeleton from "./CartSkeleton";

export default function CartPage() {
  const [cart, setCart] = useState<any[]>([]);
 const [cartLoading, setCartLoading] = useState(true);
const [paymentLoading, setPaymentLoading] = useState(false);
  const { refreshCart } = useCart();
  const { status } = useSession();
  const isGuest = status !== "authenticated";
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  const [hasOutOfStockItems, setHasOutOfStockItems] = useState(false);

const [appliedPromo, setAppliedPromo] = useState<any>(null);
const [addresses, setAddresses] = useState<any[]>([]);
const [selectedAddress, setSelectedAddress] = useState<string | null>(null);
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

const normalizeItem = (item: any) => {
  const isPopulated = typeof item.productId === "object" && item.productId !== null;

  const product = isPopulated ? item.productId : item;
  

  return {
    // Keep original for API calls (DELETE, etc.)
    productId: item.productId,           // string or object
    rawProductId: isPopulated ? item.productId._id : item.productId,

    name: product.name || item.name,
    discountedPrice: product.discountedPrice || item.price || 0,
    originalPrice: product.originalPrice || item.originalPrice || product.discountedPrice || item.price || 0,

    imageUrl: product.primaryImage?.url || product.imageUrl || "/placeholder.png",

    quantity: item.quantity || 1,
    size: item.size,
    variant: item.variant,
  };
};
const updateQty = async (
  index: number,
  newQty: number
) => {
if (newQty < 1) return;

const item = cart[index];
if (!item) return;

if (newQty > item.availableStock) {
  toast.error(
    `Only ${item.availableStock} item${
      item.availableStock === 1 ? "" : "s"
    } available in stock.`
  );
  return;
}

if (newQty > 10) {
  toast.error("Maximum quantity is 10.");
  return;
}

  const updated = [...cart];

  updated[index] = {
    ...updated[index],
    quantity: newQty,
  };

  setCart(updated);
  if (updated.length === 0) {
  setDiscount(0);
  setAppliedPromo(null);
  localStorage.removeItem("appliedPromo");
}

try {
  if (status === "authenticated") {
    const res = await fetch("/api/cart", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        productId: item.rawProductId,
        size: item.size,
        variant: item.variant,
        quantity: newQty,
      }),
    });

    const data = await res.json();

    // Backend rejected quantity
    if (!res.ok) {
      toast.error(data.message || "Unable to update quantity.");

      // restore old cart quantity
      setCart(cart);

      return;
    }

  } else {
    localStorage.setItem(
      "cart",
      JSON.stringify(updated)
    );
  }

  refreshCart();

} catch (err) {
  console.error(err);
  toast.error("Something went wrong.");
}
};
const checkCartStock = async (items:any[]) => {

  try {

    const res = await fetch("/api/cart/check-stock",{
      method:"POST",
      headers:{
        "Content-Type":"application/json"
      },
      body:JSON.stringify({
        items: items.map(item=>({
          productId:item.rawProductId,
          size:item.size,
          variant:item.variant
        }))
      })
    });


    const data = await res.json();

    console.log("STOCK RESPONSE:", data);


    const outStock = data.items.some(
      (item:any)=> item.outOfStock === true
    );


    setHasOutOfStockItems(outStock);


  setCart(prev =>
  prev.map((item, index) => ({
    ...item,
    outOfStock: data.items[index]?.outOfStock || false,
    availableStock: data.items[index]?.availableStock || 0,
  }))
);


  } catch(err){
    console.log(err);
  }

};

 useEffect(() => {
  // Don’t touch the cart while next-auth is still resolving the session
  if (status === "loading") return;

  const loadCart = async () => {
    setCartLoading(true);
    try {
      const res = await fetch("/api/cart");
      const data = await res.json();

      if (status === "authenticated" && Array.isArray(data.items)) {
        const normalized = data.items.map(normalizeItem);
        setCart(normalized);
        checkCartStock(normalized);
      } else {
        const guest = JSON.parse(localStorage.getItem("cart") || "[]");
        const normalized = guest.map(normalizeItem);
        setCart(normalized);
        checkCartStock(normalized);
      }
    } catch {
      const guest = JSON.parse(localStorage.getItem("cart") || "[]");
      setCart(guest.map(normalizeItem));
    } finally {
      setCartLoading(false);
    }
  };

  loadCart();

  // Re-load when the page is restored from bfcache (browser Back after Stripe)
  const onPageShow = (e: PageTransitionEvent) => {
    if (e.persisted) {
      loadCart();
    }
  };
  window.addEventListener("pageshow", onPageShow);
  return () => window.removeEventListener("pageshow", onPageShow);
}, [status]);

const removeItem = async (index: number) => {
  const item = cart[index];
  if (!item) return;

  const updated = cart.filter(
    (_, i) => i !== index
  );

  setCart(updated);
  // inside removeItem, after setCart(updated)
if (updated.length === 0) {
  setDiscount(0);
  setAppliedPromo(null);
  localStorage.removeItem("appliedPromo");
}

  try {
    if (status === "authenticated") {
      await fetch("/api/cart", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          productId: item.rawProductId,
          size: item.size,
          variant: item.variant,
        }),
      });
    } else {
      localStorage.setItem(
        "cart",
        JSON.stringify(updated)
      );
    }

    refreshCart();
  } catch (err) {
    console.error(err);
  }
};
const applyCoupon = async () => {
  if (!coupon.trim()) {
    toast.error("Please enter a promo code.");
    return;
  }

  try {
    const res = await fetch("/api/promo/apply", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        code: coupon,
        subtotal,
      }),
    });

    const data = await res.json();

 if (!data.success) {
  toast.error(data.message);

  setDiscount(0);
  setAppliedPromo(null);
  setCoupon("");

  localStorage.removeItem("appliedPromo");

  return;
}

   setDiscount(data.discount);
setAppliedPromo(data.promo);
setCoupon("");

localStorage.setItem(
  "appliedPromo",
  JSON.stringify({
    promo: data.promo,
    discount: data.discount,
  })
);

toast.success("Promo code applied successfully!");
  } catch (err) {
    console.error(err);
    toast.error("Unable to apply promo code.");
  }
};
const placeOrder = async () => {
  if(hasOutOfStockItems){
 toast.error(
 "Some products are sold out. Please update your cart."
 );
 return;
}
  if (cart.length === 0) {
    toast.error("Your cart is empty.");
    return;
  }

  if (
    isGuest &&
    (!form.name ||
      !form.phone ||
      !form.address ||
      !form.city ||
      !form.state ||
      !form.pincode)
  ) {
    toast.error("Please fill in all shipping details.");
    return;
  }

  if (!isGuest && !selectedAddress) {
    toast.error("Please select a delivery address.");
    return;
  }

 setPaymentLoading(true);
  const loadingToast = toast.loading("Preparing payment...");

  try {
    let shippingAddress: any;
    let customerEmail = isGuest ? form.email : undefined;

    // Prepare shipping address
    if (isGuest) {
      shippingAddress = {
        fullName: form.name,
        phone: form.phone,
        address: form.address,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
      };
    } else {
      const selectedAddrObj = addresses.find(
        (a: any) => a._id === selectedAddress
      );
      shippingAddress = {
        fullName: selectedAddrObj.fullName,
        phone: selectedAddrObj.mobileNumber,
        address: selectedAddrObj.addressLine,
        city: selectedAddrObj.city,
        state: selectedAddrObj.state,
        pincode: selectedAddrObj.pincode,
      };
    }

    // Create Stripe Checkout Session only (no order created yet)
    const stripeRes = await fetch("/api/stripe/create-checkout-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: cart.map((item: any) => ({
          productId: item.rawProductId,
          quantity: item.quantity || 1,
          size: item.size,
          variant: item.variant,
        })),
        shippingAddress,
        guest: isGuest
          ? { name: form.name, phone: form.phone, email: form.email }
          : undefined,
        promoCode: appliedPromo ? appliedPromo.code : undefined,
        customerEmail,
      }),
    });

    const { url, error } = await stripeRes.json();

    if (error || !url) {
      throw new Error(error || "Unable to initialize payment");
    }

    toast.success("Redirecting to secure payment...", {
      id: loadingToast,
    });

    // Redirect to Stripe Checkout
    window.location.href = url;
  } catch (err: any) {
    console.error(err);
    toast.error(err.message || "Something went wrong. Please try again.");
  } finally {
    setPaymentLoading(false);
  }
};
  const totalItems = cart.reduce((acc, item) => acc + (item.quantity || 1), 0);

const safeNumber = (val: any) => (isNaN(val) ? 0 : val);

const subtotal = cart.reduce(
  (acc, item) =>
    acc + safeNumber(item.discountedPrice) * (item.quantity || 1),
  0
);

const itemTotal = cart.reduce(
  (acc, item) =>
    acc + safeNumber(item.originalPrice) * (item.quantity || 1),
  0
);

const productSavings = Math.max(itemTotal - subtotal, 0);
const totalSavings = productSavings + discount;   // product discount + promo
const orderTotal = Math.max(0, subtotal - discount);
  const [step, setStep] = useState<"cart" | "address" | "payment">("cart");
    const [form, setForm] = useState({
  name: "",
  phone: "",
  email: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
});
useEffect(() => {
  const saved = localStorage.getItem("appliedPromo");

  if (saved) {
    const parsed = JSON.parse(saved);

    setAppliedPromo(parsed.promo);
    setDiscount(parsed.discount);
  }
}, []);
// Re-validate promo whenever cart subtotal changes
useEffect(() => {
  if (!appliedPromo?.code) return;

  // Cart empty → clear promo
  if (cart.length === 0) {
    setDiscount(0);
    setAppliedPromo(null);
    localStorage.removeItem("appliedPromo");
    return;
  }

  const revalidate = async () => {
    try {
      const res = await fetch("/api/promo/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: appliedPromo.code,
          subtotal, // current cart subtotal
        }),
      });

      const data = await res.json();

      if (!data.success) {
        // Promo no longer valid for this cart
        setDiscount(0);
        setAppliedPromo(null);
        localStorage.removeItem("appliedPromo");
        toast.error(data.message || "Promo code is no longer valid for this cart.");
        return;
      }

      // Still valid → update discount for current subtotal
      setDiscount(data.discount);
      setAppliedPromo(data.promo);
      localStorage.setItem(
        "appliedPromo",
        JSON.stringify({
          promo: data.promo,
          discount: data.discount,
        })
      );
    } catch (err) {
      console.error("Promo revalidation failed:", err);
    }
  };

  revalidate();
}, [subtotal, cart.length]); // runs when cart total or items change
// ==================== useEffect for Addresses ====================
useEffect(() => {

  if (step !== "address") return;

  if (isGuest) return;

  const fetchAddresses = async () => {
    const res = await fetch("/api/user/address");
    const data = await res.json();

    if (data?.addresses) {
      setAddresses(data.addresses);

      // Auto-select default address by _id
      const defaultAddr = data.addresses.find((a: any) => a.isDefault === true);
      
      if (defaultAddr) {
        setSelectedAddress(defaultAddr._id);
      } else if (data.addresses.length > 0) {
        setSelectedAddress(data.addresses[0]._id);
      } else {
        setSelectedAddress(null);
      }
    }
  };

  fetchAddresses();
}, [step]);
if (cartLoading) {
  return <CartSkeleton />;
}
  

// ← NEW: Empty Cart State
if (cart.length === 0) {
  return (
    <div className="empty-cart-container">
      <div className="empty-cart">
        <img 
          src="/imgs/empty-cart.jpeg" 
          alt="Empty Cart" 
          className="empty-cart-image"
        />
        <h2>Your cart is empty</h2>
        <p>Looks like you haven’t added any products yet.</p>

        <Link href="/products" className="continue-shopping-btn">
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}

  

  return (
    <div className="cart-container">

      {/* STEP INDICATOR */}
<div className="cart-steps">
  <span className={`step ${step === "cart" ? "active" : ""}`}>Cart</span>
  <span className="dash" />

  <span className={`step ${step === "address" ? "active" : ""}`}>Address</span>
  <span className="dash" />

  <span className={`step ${step === "payment" ? "active" : ""}`}>Payment</span>
</div>

     {step === "cart" && (
  <div className="cart-layout">

        {/* LEFT */}
        <div className="cart-left">
         <h2>
  My Cart <span>| {totalItems} Items</span>
</h2>

          {cart.length === 0 ? (
            <p>Your cart is empty</p>
          ) : (
            cart.map((item, i) => (
             <div key={i} className="cart-item">

  {/* IMAGE */}
<img
  src={item.imageUrl}
  alt={item.name}
  className="cart-image"
/>

  {/* DETAILS */}
  <div className="cart-details">

    {/* NAME */}
<h3 className="product-name">
  {item.name}

  {item.outOfStock && (
    <span className="sold-out">
      Sold Out
    </span>
  )}
</h3>
    {/* COLOR + SIZE */}
    <div className="variant-row">
      <span>Color: {item.variant?.color}</span>
      <span>|</span>
      <span>Size: {item.size}</span>
    </div>

    {/* QTY */}
<div className="qty-row">
  <span>Qty:</span>

  <div className="qty-box">

 <button
className="qty-btn"
disabled={
  item.outOfStock ||
  item.quantity <= 1
}
onClick={() =>
 updateQty(i, (item.quantity || 1)-1)
}
>
      −
    </button>

    <span className="qty-value">
      {item.quantity || 1}
    </span>

    <button
      className="qty-btn"
  disabled={
  item.outOfStock ||
  item.quantity >= item.availableStock
}
      onClick={() =>
        updateQty(i, (item.quantity || 1) + 1)
      }
    >
      +
    </button>

  </div>
</div>

    {/* PRICE */}
 {/* PRICE */}
<div className="price-block">

  <div className="price-main">
    €{item.discountedPrice}
  </div>

  <div className="price-old">
    €{item.originalPrice}
  </div>

  {item.originalPrice > item.discountedPrice && (
    <div className="discount-badge">
      {Math.round(
        ((item.originalPrice - item.discountedPrice) /
          item.originalPrice) *
          100
      )}% OFF
    </div>
  )}

</div>

  </div>

  {/* REMOVE ICON */}
  <button
    className="cart-remove-icon"
    onClick={() => removeItem(i)}
  >
    ✕
  </button>

</div>
            ))
          )}
        </div>

        {/* RIGHT */}
        <div className="cart-right">

    <div className="coupon-box">

  <p className="coupon-text">
    Already have a coupon?
  </p>

  <div className="coupon-input">
  <input
    value={coupon}
    onChange={(e) => setCoupon(e.target.value)}
    placeholder="Enter promo code"
  />

  <button onClick={applyCoupon}>
    Apply
  </button>
</div>

{appliedPromo && (
  <div className="promo-success">
    <span>{appliedPromo.code} applied successfully</span>
  </div>
)}

</div>

       <div className="price-box">
  <h3>Price Details</h3>

  {/* ITEM TOTAL */}
  <div className="price-row">
    <span>Item Total</span>
    <span>€{itemTotal}</span>
  </div>

  {/* SAVINGS */}
  <div className="price-row green">
    <span>Your Savings</span>
  <span>-€{productSavings}</span>
  </div>

  {/* SUBTOTAL */}
  <div className="price-row">
    <span>Subtotal</span>
    <span>€{subtotal}</span>
  </div>
  {discount > 0 && (
  <div className="price-row green">
    <span>Promo Discount</span>
    <span>-€{discount}</span>
  </div>
)}

  {/* PLATFORM FEE */}
  <div className="price-row">
    <span>Platform Fee</span>
    <span style={{ color: "#22c55e", fontWeight: 500 }}>
      FREE
    </span>
  </div>

  <hr />

  {/* ORDER TOTAL */}
  <div className="price-total">
    <span>Order Total</span>
    <span>€{orderTotal}</span>
  </div>

<div className="saving-badge">
  <FaTag className="saving-icon" />
 You’re saving €{totalSavings.toFixed(2)} on this order
</div>
  {/* BUTTON */}
<button
className="checkout-btn"
disabled={hasOutOfStockItems}
onClick={() => {

 if(hasOutOfStockItems){
   toast.error("Please remove sold out products before checkout.");
   return;
 }

 setStep("address");

}}
>
{
 hasOutOfStockItems
 ? "Remove Sold Out Items"
 : "Proceed to Buy"
}
</button>
</div>
        </div>

        </div>
)}
{step === "address" && (
  <div className="cart-layout">

    {/* LEFT SIDE → ADDRESS SELECT */}
    <div className="cart-left">

      <h2>
        {isGuest
          ? "Enter Delivery Address"
          : "Select Delivery Address"}
      </h2>

      {isGuest ? (

      <div className="guest-address-form">

  {/* Row 1 */}
  <input
    type="text"
    placeholder="Full Name"
    value={form.name}
    onChange={(e) =>
      setForm({
        ...form,
        name: e.target.value,
      })
    }
  />

  <input
    type="email"
    placeholder="Email Address"
    value={form.email}
    onChange={(e) =>
      setForm({
        ...form,
        email: e.target.value,
      })
    }
  />

  {/* Row 2 */}
  <input
    type="text"
    placeholder="Phone Number"
    value={form.phone}
    onChange={(e) =>
      setForm({
        ...form,
        phone: e.target.value,
      })
    }
    style={{ gridColumn: "span 2" }}
  />

  {/* Row 3 */}
  <textarea
    placeholder="Full Address"
    value={form.address}
    onChange={(e) =>
      setForm({
        ...form,
        address: e.target.value,
      })
    }
  />

  {/* Row 4 */}
  <div className="three-col">

    <input
      type="text"
      placeholder="City"
      value={form.city}
      onChange={(e) =>
        setForm({
          ...form,
          city: e.target.value,
        })
      }
    />

    <input
      type="text"
      placeholder="State"
      value={form.state}
      onChange={(e) =>
        setForm({
          ...form,
          state: e.target.value,
        })
      }
    />

    <input
      type="text"
      placeholder="Pincode"
      value={form.pincode}
      onChange={(e) =>
        setForm({
          ...form,
          pincode: e.target.value,
        })
      }
    />

  </div>

</div>

      ) : addresses.length === 0 ? (

        <p>No addresses found. Please add from profile.</p>

      ) : (
        <div className="address-list">
          {addresses.map((addr: any) => (
            <label
              key={addr._id}
              className={`address-card ${selectedAddress === addr._id ? "selected" : ""}`}
            >
              <div className="address-card-top">
                <input
                  type="radio"
                  name="selectedAddress"
                  checked={selectedAddress === addr._id}
                  onChange={async () => {
                    const newSelectedId = addr._id;

                    // 1. Immediate UI Update (Optimistic)
                    setSelectedAddress(newSelectedId);
                    setAddresses((prev) =>
                      prev.map((a) => ({
                        ...a,
                        isDefault: a._id === newSelectedId,
                      }))
                    );

                    // 2. Update backend
                    try {
                      const res = await fetch("/api/user/address/default", {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ addressId: newSelectedId }),
                      });

                      const data = await res.json();

                      // Optional: Sync with latest server data
                      if (data?.addresses) {
                        setAddresses(data.addresses);
                      }
                    } catch (error) {
                      console.error("Failed to update default address:", error);
                    }
                  }}
                />

                {addr.isDefault && <span className="default-badge">DEFAULT</span>}
              </div>

              <h4>{addr.fullName}</h4>
              <p>{addr.addressLine}</p>
              <p>
                {addr.city}, {addr.state} - {addr.pincode}
              </p>
              <p>{addr.mobileNumber}</p>
              <span className="address-type">{addr.addressType}</span>
            </label>
          ))}
        </div>
      )}
    </div>

    {/* RIGHT SIDE → ORDER SUMMARY */}
    <div className="cart-right">
      <div className="price-box">
        <h3>Order Summary</h3>

        <div className="price-row">
          <span>Item Total</span>
          <span>€{itemTotal}</span>
        </div>

        <div className="price-row green">
          <span>Savings</span>
        <span>-€{productSavings}</span>
        </div>

        <div className="price-row">
          <span>Subtotal</span>
          <span>€{subtotal}</span>
        </div>

        <div className="price-row">
          <span>Platform Fee</span>
          <span style={{ color: "#22c55e", fontWeight: 500 }}>FREE</span>
        </div>

        <hr />

        <div className="price-total">
          <span>Total</span>
          <span>€{orderTotal}</span>
        </div>

        <div className="saving-badge">
          <FaTag className="saving-icon" />
        You’re saving €{totalSavings.toFixed(2)}
        </div>

        <button
          className="checkout-btn"
    onClick={() => {

  if (!isGuest && selectedAddress === null) {
   toast.error("Please select a delivery address.");
    return;
  }

  if (
    isGuest &&
    (
      !form.name ||
      !form.phone ||
      !form.address ||
      !form.city ||
      !form.state ||
      !form.pincode
    )
  ) {
   toast.error("Please complete all address fields.");
    return;
  }

  setStep("payment");
}}
        >
          Continue to Payment
        </button>

        <button
          onClick={() => setStep("cart")}
          style={{
            marginTop: "10px",
            background: "transparent",
            border: "1px solid #ccc",
            padding: "10px",
            width: "100%",
            cursor: "pointer",
          }}
        >
          Back
        </button>
      </div>
    </div>
  </div>
)}
{step === "payment" && (
  <div className="cart-layout">

    {/* LEFT SIDE */}
    <div className="cart-left">
      <h2>Payment</h2>

      <div className="payment-box">

        <div className="payment-option selected">
          <input
            type="radio"
            checked
            readOnly
          />

          <div>
            <strong>Secure Payment with Stripe</strong>

            <p>
              You'll be redirected to Stripe's secure checkout to complete
              your payment using Credit/Debit Cards, Apple Pay, Google Pay,
              and other supported payment methods.
            </p>
          </div>
        </div>

      </div>

      <div className="secure-note">
        🔒 All payments are securely processed by Stripe. Your payment
        information is never stored on our servers.
      </div>
    </div>

    {/* RIGHT SIDE */}
    <div className="cart-right">
      <div className="price-box">
        <h3>Order Summary</h3>

        <div className="price-row">
          <span>Item Total</span>
          <span>€{itemTotal}</span>
        </div>

        <div className="price-row green">
          <span>Savings</span>
         <span>-€{productSavings}</span>
        </div>

        <div className="price-row">
          <span>Subtotal</span>
          <span>€{subtotal}</span>
        </div>

        <div className="price-row">
          <span>Platform Fee</span>
          <span style={{ color: "#22c55e", fontWeight: 500 }}>
            FREE
          </span>
        </div>

        <hr />

        <div className="price-total">
          <span>Total</span>
          <span>€{orderTotal}</span>
        </div>

        <div className="saving-badge">
          <FaTag className="saving-icon" />
         You’re saving €{totalSavings.toFixed(2)}
        </div>

      <button
    className="checkout-btn"
    onClick={placeOrder}
    disabled={paymentLoading}
>
    {paymentLoading ? "Processing..." : "Proceed to Secure Payment"}
</button>

        <button
          onClick={() => setStep("address")}
          className="back-btn"
        >
          Back
        </button>
      </div>
    </div>

  </div>
)}
    </div>
    
  );
}