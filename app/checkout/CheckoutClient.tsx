"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";

import {
  FaLock,
  FaCreditCard,
  FaMapMarkerAlt,
  FaCheckCircle,
} from "react-icons/fa";

import "./CheckoutClient.css";

export default function CheckoutClient() {

  const [cart, setCart] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const { status } = useSession();

  const isGuest =
    status !== "authenticated";

  const searchParams =
    useSearchParams();

  const isBuyNow =
    searchParams.get("buyNow") ===
    "true";

  // =========================
  // FORM
  // =========================

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  // =========================
  // STEP
  // =========================

  const [step, setStep] = useState<
    "cart" | "address" | "payment"
  >("cart");

  // =========================
  // PAYMENT
  // =========================

  // =========================
  // ADDRESS
  // =========================

  const [addresses, setAddresses] =
    useState<any[]>([]);

  const [
    selectedAddress,
    setSelectedAddress,
  ] = useState<string | null>(null);

  // =========================
  // NORMALIZE ITEM
  // =========================

  const normalizeItem = (item: any) => {

    const isPopulated =
      typeof item.productId === "object" &&
      item.productId !== null;

    const product = isPopulated
      ? item.productId
      : item;

    return {

      productId:
        item.productId,

      rawProductId:
        isPopulated
          ? item.productId._id
          : item.productId,

      name:
        product.name ||
        item.name,

      discountedPrice:
        product.discountedPrice ||
        item.discountedPrice ||
        item.price ||
        0,

      originalPrice:
        product.originalPrice ||
        item.originalPrice ||
        product.discountedPrice ||
        item.discountedPrice ||
        item.price ||
        0,

      imageUrl:
        product.primaryImage?.url ||
        product.imageUrl ||
        item.imageUrl ||
        item.image ||
        "/placeholder.png",

      quantity:
        item.quantity || 1,

      size:
        item.size,

      variant:
        item.variant,
    };
  };

  // =========================
  // FETCH ADDRESSES
  // =========================

  useEffect(() => {

    if (step !== "address") return;

    if (isGuest) return;

    const fetchAddresses =
      async () => {

        try {

          const res =
            await fetch(
              "/api/user/address"
            );

          const data =
            await res.json();

          if (data?.addresses) {

            setAddresses(
              data.addresses
            );

            const defaultAddr =
              data.addresses.find(
                (a: any) =>
                  a.isDefault
              );

            if (defaultAddr) {

              setSelectedAddress(
                defaultAddr._id
              );

            } else if (
              data.addresses.length > 0
            ) {

              setSelectedAddress(
                data.addresses[0]._id
              );

            } else {

              setSelectedAddress(
                null
              );
            }
          }

        } catch (err) {

          console.error(
            "Failed to fetch addresses",
            err
          );
        }
      };

    fetchAddresses();

  }, [step, isGuest]);

  // =========================
  // LOAD CART / BUY NOW
  // =========================

  useEffect(() => {

    const loadCart =
      async () => {

        try {

          // BUY NOW
          if (isBuyNow) {

            const buyNowStr =
              sessionStorage.getItem(
                "buyNowItem"
              );

            if (buyNowStr) {

              const parsed =
                JSON.parse(
                  buyNowStr
                );

              setCart([
                normalizeItem(
                  parsed
                ),
              ]);
            }
          }

          // AUTH CART
          else if (
            status ===
            "authenticated"
          ) {

            const res =
              await fetch(
                "/api/cart"
              );

            const data =
              await res.json();

            setCart(
              Array.isArray(
                data.items
              )
                ? data.items.map(
                    normalizeItem
                  )
                : []
            );
          }

          // GUEST CART
          else {

            const guestCart =
              JSON.parse(
                localStorage.getItem(
                  "cart"
                ) || "[]"
              );

            setCart(
              guestCart.map(
                normalizeItem
              )
            );
          }

        } catch (err) {

          console.error(
            "Failed to load cart",
            err
          );

          setCart([]);

        } finally {

          setLoading(false);
        }
      };

    loadCart();

  }, [status, isBuyNow]);

  // =========================
  // TOTAL
  // =========================

  const total = cart.reduce(
    (acc, item) =>
      acc +
      (item.discountedPrice ||
        item.originalPrice ||
        0) *
        (item.quantity || 1),
    0
  );
  // =========================
// VALIDATIONS
// =========================

const validateForm = () => {

  // NAME
  const nameRegex = /^[A-Za-z\s]+$/;

  if (!nameRegex.test(form.name.trim())) {
    alert("Please enter a valid name");
    return false;
  }


  // PHONE
  const phoneRegex = /^[0-9]{10,15}$/;

  if (!phoneRegex.test(form.phone)) {
    alert("Please enter a valid phone number");
    return false;
  }


  // EMAIL
  const emailRegex =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(form.email)) {
    alert("Please enter a valid email address");
    return false;
  }


  // ADDRESS
  if (form.address.trim().length < 10) {
    alert("Please enter a complete address");
    return false;
  }


  // CITY
  if (!nameRegex.test(form.city.trim())) {
    alert("Please enter a valid city");
    return false;
  }


  // STATE
  if (!nameRegex.test(form.state.trim())) {
    alert("Please enter a valid state");
    return false;
  }


  // PINCODE
  const pincodeRegex = /^[0-9]{4,8}$/;

  if (!pincodeRegex.test(form.pincode)) {
    alert("Please enter a valid pincode");
    return false;
  }


  return true;
};


const placeOrder = async () => {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  // Guest validation
  if (
    isGuest &&
    (!form.name ||
      !form.phone ||
      !form.address ||
      !form.city ||
      !form.state ||
      !form.pincode)
  ) {
    alert("Please fill all shipping details");
    return;
  }

  // Logged-in user address validation
  if (!isGuest && !selectedAddress) {
    alert("Please select address");
    return;
  }

  setLoading(true);

  try {
    let shippingAddress: any;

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
      const addr = addresses.find((a: any) => a._id === selectedAddress);
      shippingAddress = {
        fullName: addr?.fullName,
        phone: addr?.mobileNumber,
        address: addr?.addressLine,
        city: addr?.city,
        state: addr?.state,
        pincode: addr?.pincode,
      };
    }

    // Create Stripe Checkout Session only (no order created yet)
    const stripeRes = await fetch("/api/stripe/create-checkout-session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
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
        customerEmail: isGuest ? form.email : undefined,
      }),
    });

    const stripeData = await stripeRes.json();

    if (!stripeData.url) {
      alert(stripeData.error || "Unable to start payment.");
      return;
    }

    // Clear buy-now item (safe to clear before redirect)
    if (isBuyNow) {
      sessionStorage.removeItem("buyNowItem");
    }

    // Do NOT clear the real cart here for guests either —
    // the webhook will clear the authenticated cart after payment.
    // Guest cart can stay until they return or you clear it on success page.

    window.location.href = stripeData.url;
  } catch (err) {
    console.error(err);
    alert("Something went wrong");
  } finally {
    setLoading(false);
  }
};

  // =========================
  // LOADING
  // =========================

  if (loading) {

    return (
      <div className="checkout-loading">
        Loading Checkout...
      </div>
    );
  }

  // =========================
  // UI
  // =========================

  return (
    <div className="checkout-container">

      {/* HEADER */}

      <div className="checkout-header">

        <div>

          <p className="checkout-mini">
            Secure Checkout
          </p>

          <h1 className="checkout-title">

            {isBuyNow
              ? "Quick Buy"
              : "Checkout"}

          </h1>

        </div>

        <div className="secure-badge">
          <FaLock />
          100% Secure
        </div>

      </div>

      {/* STEPS */}

    <div className="checkout-steps">

  {!isBuyNow && (
    <>
      <div
        className={`step ${
          step === "cart"
            ? "active"
            : ""
        }`}
      >
        Cart
      </div>

      <div className="step-line"></div>
    </>
  )}

  <div
    className={`step ${
      step === "address"
        ? "active"
        : ""
    }`}
  >
    Address
  </div>

  <div className="step-line"></div>

  <div
    className={`step ${
      step === "payment"
        ? "active"
        : ""
    }`}
  >
    Payment
  </div>

</div>

      {/* EMPTY */}

      {cart.length === 0 ? (

        <div className="empty-cart">
          Cart is empty
        </div>

      ) : (

        <div className="checkout-layout">

          {/* LEFT */}

          <div className="checkout-left">

            {/* CART STEP */}

            {step === "cart" && (

              <div className="checkout-card">

                <h2>
                  Order Summary
                </h2>

                <div className="cart-items">

                  {cart.map(
                    (
                      item,
                      i
                    ) => (

                      <div
                        key={i}
                        className="checkout-item"
                      >

                        <img
                          src={
                            item.imageUrl ||
                            "/placeholder.png"
                          }
                          alt={
                            item.name
                          }
                          className="checkout-image"
                        />

                        <div className="checkout-details">

                          <h3>
                            {
                              item.name
                            }
                          </h3>

                          <div className="variant-row">

                            <span>
                              Size:
                              {" "}
                              {
                                item.size
                              }
                            </span>

                            <span>
                              Qty:
                              {" "}
                              {
                                item.quantity || 1
                              }
                            </span>

                          </div>

                          <div className="price-row">

                            €
                            {
                              item.discountedPrice ||
                              item.originalPrice
                            }

                          </div>

                        </div>

                      </div>
                    )
                  )}

                </div>

               <div className="single-btn-wrap">
  <button
    className="primary-btn continue-btn"
    onClick={() =>
      setStep("address")
    }
  >
    Continue
  </button>
</div>

              </div>
            )}

            {/* ADDRESS STEP */}

            {step === "address" && (

              <div className="checkout-card">

                <h2>
                  <FaMapMarkerAlt />
                  {" "}
                  {isGuest
                    ? "Shipping Details"
                    : "Select Delivery Address"}
                </h2>

                {isGuest ? (

                  <div className="guest-form">

                    <input
                      placeholder="Full Name"
                      value={form.name}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          name:
                            e.target.value,
                        })
                      }
                    />

                    <input
                      placeholder="Phone Number"
                      value={form.phone}
                 onChange={(e)=>{

const value =
e.target.value.replace(/\D/g,"");

setForm({
...form,
phone:value
});

}}
                    />

                   <input
type="email"
placeholder="Email Address"
value={form.email}
onChange={(e)=>
setForm({
...form,
email:e.target.value.trim()
})
}
/>

                    <textarea
                      placeholder="Full Address"
                      value={form.address}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          address:
                            e.target.value,
                        })
                      }
                    />

                    <div className="grid-3">

                      <input
                        placeholder="City"
                        value={form.city}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            city:
                              e.target.value,
                          })
                        }
                      />

                      <input
                        placeholder="State"
                        value={form.state}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            state:
                              e.target.value,
                          })
                        }
                      />

                      <input
                        placeholder="Pincode"
                        value={
                          form.pincode
                        }
                        onChange={(e)=>{

const value =
e.target.value.replace(/\D/g,"");

setForm({
...form,
pincode:value
});

}}
                      />

                    </div>

                  </div>

                ) : (

                  <div className="address-list">

                    {addresses.map(
                      (
                        addr: any
                      ) => (

                        <label
                          key={
                            addr._id
                          }
                          className={`address-card ${
                            selectedAddress ===
                            addr._id
                              ? "selected"
                              : ""
                          }`}
                        >

                          <div className="address-top">

                            <input
                              type="radio"
                              checked={
                                selectedAddress ===
                                addr._id
                              }
                              onChange={() =>
                                setSelectedAddress(
                                  addr._id
                                )
                              }
                            />

                            <strong>
                              {
                                addr.fullName
                              }
                            </strong>

                            {addr.isDefault && (

                              <span className="default-badge">
                                DEFAULT
                              </span>
                            )}

                          </div>

                          <p>
                            {
                              addr.addressLine
                            }
                          </p>

                          <p>

                            {
                              addr.city
                            }
                            ,
                            {" "}
                            {
                              addr.state
                            }

                            {" "}
                            -
                            {" "}

                            {
                              addr.pincode
                            }

                          </p>

                          <p>
                            {
                              addr.mobileNumber
                            }
                          </p>

                        </label>
                      )
                    )}

                  </div>
                )}

                <div className="button-row">

                  <button
                    className="secondary-btn"
                    onClick={() =>
                      setStep(
                        "cart"
                      )
                    }
                  >
                    Back
                  </button>

                  <button
                    className="primary-btn"
                    onClick={() => {

                      if (
                        !isGuest &&
                        !selectedAddress
                      ) {

                        alert(
                          "Please select address"
                        );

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

                        alert(
                          "Please fill all shipping details"
                        );

                        return;
                      }

                   if (isGuest) {

  const valid =
    validateForm();

  if (!valid) return;

}


setStep("payment");
                    }}
                  >
                    Continue
                  </button>

                </div>

              </div>
            )}

            {/* PAYMENT STEP */}

            {step === "payment" && (

              <div className="checkout-card">

                <h2>
                  <FaCreditCard />
                  {" "}
                  Payment Method
                </h2>

              <div className="payment-option selected">
  <FaCreditCard />

  <div>
    <strong>Stripe Secure Checkout</strong>
    <p>
      You will be redirected to Stripe to complete your payment securely.
    </p>
  </div>
</div>

                <div className="secure-note">

                  <FaLock />

                  Your payment information is securely encrypted.

                </div>

                <div className="button-row">

                  <button
                    className="secondary-btn"
                    onClick={() =>
                      setStep(
                        "address"
                      )
                    }
                  >
                    Back
                  </button>

                  <button
                    className="primary-btn"
                    onClick={
                      placeOrder
                    }
                  >

                    {loading
                      ? "Processing..."
                      : "Place Order"}

                  </button>

                </div>

              </div>
            )}

          </div>

          {/* RIGHT */}

          <div className="checkout-right">

            <div className="summary-card">

              <h3>
                Price Details
              </h3>

              <div className="summary-row">

                <span>
                  Subtotal
                </span>

                <span>
                  €{total}
                </span>

              </div>

              <div className="summary-row">

                <span>
                  Shipping
                </span>

                <span className="green">
                  FREE
                </span>

              </div>

              <div className="summary-row">

                <span>
                  Taxes
                </span>

                <span>
                  Included
                </span>

              </div>

              <div className="summary-total">

                <span>
                  Total
                </span>

                <span>
                  €{total}
                </span>

              </div>

              <div className="summary-save">

                <FaCheckCircle />

                Secure premium checkout

              </div>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}