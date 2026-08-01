"use client";

import { useEffect, useState } from "react";

import ChangePasswordModal from "./ChangePasswordModal";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import {
  FaUser,
  FaBoxOpen,
  FaShoppingCart,
  FaMapMarkerAlt,
} from "react-icons/fa";

import LogoutButton from "./LogoutButton";
import CartMergeHandler from "./CartMergeHandler";

import "./AccountPage.css";

type Props = {
  session: any;
};

export default function AccountPage({
  session,
}: Props) {

  const [openPasswordModal,
    setOpenPasswordModal] = useState(false);
const [editingProfile, setEditingProfile] = useState(false);
const [editingContact, setEditingContact] = useState(false);
const [activeTab, setActiveTab] = useState("profile");
const [user, setUser] = useState(session.user);
    const router = useRouter();
const [firstName, setFirstName] = useState(
  session.user?.firstName || ""
);

const [lastName, setLastName] = useState(
  session.user?.lastName || ""
);

const [mobileNumber, setMobileNumber] = useState(
  session.user?.mobileNumber || ""
);
// Validation helpers
const isValidMobile = (value: string) => {
  // Accepts 10–15 digits, optional + at the start
  return /^\+?[0-9]{10,15}$/.test(value.trim());
};

const isValidPincode = (value: string) => {
  // 4–10 alphanumeric characters (covers IN, US, GB, etc.)
  return /^[A-Za-z0-9\s\-]{4,10}$/.test(value.trim());
};

const isValidEmail = (value: string) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
};

  // Generate user name
  const email = session.user?.email || "";

  const userName =
    email.split("@")[0]
      ?.replace(/[0-9]/g, "")
      ?.replace(".", " ")
      ?.replace("_", " ")
      ?.replace(/\b\w/g, (char: string) =>
        char.toUpperCase()
      ) || "User";

  const avatarLetter =
    userName.charAt(0).toUpperCase();
    const [addresses, setAddresses] = useState(
  session.user?.addresses || []
);

const [showAddressForm, setShowAddressForm] =
  useState(false);

const [addressForm, setAddressForm] =
  useState({
    fullName: "",
    mobileNumber: "",
    pincode: "",
    addressLine: "",
    city: "",
    state: "",
    landmark: "",
    addressType: "Home",
  });
  useEffect(() => {

  const fetchAddresses = async () => {

    const res = await fetch("/api/user/address");

    const data = await res.json();

    if (data?.addresses) {
      setAddresses(data.addresses);
    }

  };

  fetchAddresses();

}, []);

  return (
    <div className="account-page">

      <div className="account-container">

        {/* LEFT SIDEBAR */}

        <div className="account-sidebar">

          <div className="account-user">

            <div className="account-avatar-wrapper">
              <div className="account-avatar">
                {avatarLetter}
              </div>
            </div>

            <div className="account-user-details">

       <h2 className="account-user-name">
  {user?.firstName || user?.lastName
    ? `${user?.firstName || ""} ${user?.lastName || ""}`.trim()
    : userName}
</h2>

<p className="account-user-email">
  {user?.email}
</p>

            </div>
          </div>

          {/* MENU */}

          <div className="account-menu">

            <button
  className={`account-menu-item ${
    activeTab === "profile" ? "active" : ""
  }`}
  onClick={() => setActiveTab("profile")}
>
              <FaUser className="account-menu-icon" />
              <span>My Profile</span>
            </button>

           {/* My Orders */}
<button 
  className="account-menu-item"
  onClick={() => router.push("/account/orders")}
>
  <FaBoxOpen className="account-menu-icon" />
  <span>My Orders</span>
</button>

{/* My Cart */}
<button 
  className="account-menu-item"
  onClick={() => router.push("/cart")}
>
  <FaShoppingCart className="account-menu-icon" />
  <span>My Cart</span>
</button>

         <button
  className={`account-menu-item ${
    activeTab === "addresses" ? "active" : ""
  }`}
  onClick={() => setActiveTab("addresses")}
>
  <FaMapMarkerAlt className="account-menu-icon" />
  <span>My Addresses</span>
</button>

          </div>

          {/* LOGOUT */}

          <div className="account-logout">
            <LogoutButton />
          </div>

        </div>

        {/* RIGHT CONTENT */}

        <div className="account-content">

          <div className="account-content-header">

            <h1 className="account-content-title">
      {activeTab === "profile"
        ? "My Profile"
        : "My Addresses"}
    </h1>


          </div>
            {activeTab === "profile" && (
    <>


       <div className="account-section">

  <div className="account-section-top">

    <h3 className="account-section-heading">
      BASIC INFORMATION
    </h3>

    <button
      className="account-edit-btn"
    onClick={() => setEditingProfile(!editingProfile)}
    >
      {editingProfile ? "Cancel" : "Edit"}
    </button>

  </div>

  <div className="account-profile-grid">

    <div className="account-profile-item">
      <label>Email:</label>
      <p>{session.user?.email}</p>
    </div>

    <div className="account-profile-item">
      <label>First Name:</label>

      {editingProfile ? (
        <input
          value={firstName}
          onChange={(e) =>
            setFirstName(e.target.value)
          }
        />
      ) : (
        <p>{firstName || "Not Added"}</p>
      )}
    </div>

    <div className="account-profile-item">
      <label>Last Name:</label>

      {editingProfile ? (
        <input
          value={lastName}
          onChange={(e) =>
            setLastName(e.target.value)
          }
        />
      ) : (
        <p>{lastName || "Not Added"}</p>
      )}
    </div>

  </div>

  {editingProfile && (
    <button
      className="account-edit-btn"
onClick={async () => {
  try {
    const res = await fetch("/api/user/update-profile", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        firstName,
        lastName,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Failed to update profile");
    }

    if (data?.user) {
      setUser(data.user);
    }

    toast.success("Profile updated successfully");

    setEditingProfile(false);

  } catch (err: any) {
    toast.error(err.message || "Something went wrong");
  }
}}
    >
      Save Changes
    </button>
  )}

</div>

          {/* CONTACT */}

<div className="account-section">

  <div className="account-section-top">
    <h3 className="account-section-heading">
      CONTACT INFORMATION
    </h3>
  </div>

  <div className="account-profile-grid">

    {/* MOBILE */}
    <div className="account-profile-item">

      <div className="account-label-row">
        <label>Mobile Number:</label>

        <button
          className="account-inline-btn"
          onClick={() => setEditingContact(!editingContact)}
        >
          {editingContact ? "Cancel" : "Edit"}
        </button>
      </div>

      {editingContact ? (
        <input
          value={mobileNumber}
          onChange={(e) => setMobileNumber(e.target.value)}
        />
      ) : (
        <p>{mobileNumber || "Not Added"}</p>
      )}

    </div>

    {/* PASSWORD */}
{session.user?.hasPassword && (
<div className="account-profile-item">

  <div className="account-label-row">
    <label>Password:</label>

    <button
      className="account-inline-btn"
      onClick={() => setOpenPasswordModal(true)}
    >
      {session.user?.hasPassword
        ? "Change Password"
        : "Add Password"}
    </button>

  </div>

  <p>
    {session.user?.hasPassword
      ? "******"
      : "Not Set"}
  </p>

</div>
)}

  </div>

  {/* SAVE BUTTON (IMPORTANT) */}
  {editingContact && (
    <button
      className="account-edit-btn"
onClick={async () => {
  if (!mobileNumber.trim()) {
    toast.error("Mobile number is required");
    return;
  }

  if (!isValidMobile(mobileNumber)) {
    toast.error("Please enter a valid mobile number (10–15 digits)");
    return;
  }

  try {
    const res = await fetch("/api/user/update-profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mobileNumber: mobileNumber.trim() }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Failed to update contact");
    }

    if (data?.user) {
      setUser(data.user);
      setMobileNumber(data.user.mobileNumber || "");
    }

    toast.success("Contact information updated");
    setEditingContact(false);
  } catch (err: any) {
    toast.error(err.message || "Something went wrong");
  }
}}
    >
      Save Contact
    </button>
  )}

</div>

   <CartMergeHandler />

        </>
      )}

   {activeTab === "addresses" && (
  <div className="account-section">

    {/* EMPTY STATE */}
    {addresses.length === 0 &&
      !showAddressForm && (

      <div className="empty-address-box">

        <FaMapMarkerAlt
          className="empty-address-icon"
        />

        <h3>No Address Added Yet</h3>

        <p>
          Click “Add Address” button below
          to add your delivery address
        </p>

        <button
          className="primary-address-btn"
          onClick={() =>
            setShowAddressForm(true)
          }
        >
          Add Address
        </button>

      </div>
    )}

    {/* ADDRESS LIST */}
   {addresses.length > 0 &&
 !showAddressForm && (

      <>

        <div className="address-list">

          {addresses.map(
            (addr: any, i: number) => (

              <div
                key={i}
                className="address-card"
              >

                <div className="address-card-top">

                  <label className="default-address">

            <input
  type="radio"
  name="defaultAddress"
  checked={addr.isDefault}
 onChange={async () => {
  try {
    const res = await fetch("/api/user/address/default", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        index: i,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Failed to update default address");
    }

    if (data?.addresses) {
      setAddresses(data.addresses);
    }

    toast.success("Default address updated");

  } catch (err: any) {
    toast.error(err.message || "Something went wrong");
  }
}}
/>

                    <span>
                      Default Address
                    </span>

                  </label>

                </div>

                <h4>{addr.fullName}</h4>

                <p>{addr.addressLine}</p>

                <p>
                  {addr.city}, {addr.state}
                </p>

                <p>{addr.pincode}</p>

                <p>{addr.mobileNumber}</p>

                <span className="address-type">
                  {addr.addressType}
                </span>

              </div>

            )
          )}

        </div>

        {!showAddressForm && (
          <button
            className="primary-address-btn"
            onClick={() =>
              setShowAddressForm(true)
            }
          >
            Add Another Address
          </button>
        )}

      </>

    )}

    {/* ADDRESS FORM */}
 {/* ADDRESS FORM */}
{showAddressForm && (

  <div className="address-form">

    <div className="address-form-row">

      <div className="address-form-group">
        <label>Full Name</label>

        <input
          placeholder="Enter full name"
          value={addressForm.fullName}
          onChange={(e) =>
            setAddressForm({
              ...addressForm,
              fullName: e.target.value,
            })
          }
        />
      </div>

      <div className="address-form-group">
        <label>Mobile Number</label>

        <input
          placeholder="Enter mobile number"
          value={addressForm.mobileNumber}
          onChange={(e) =>
            setAddressForm({
              ...addressForm,
              mobileNumber: e.target.value,
            })
          }
        />
      </div>

    </div>

    <div className="address-form-row">

      <div className="address-form-group address-full-width">
        <label>Address</label>

        <textarea
          placeholder="House no, area, street..."
          value={addressForm.addressLine}
          onChange={(e) =>
            setAddressForm({
              ...addressForm,
              addressLine: e.target.value,
            })
          }
        />
      </div>

      <div className="address-form-group">
        <label>Pincode</label>

        <input
          placeholder="Enter pincode"
          value={addressForm.pincode}
          onChange={(e) =>
            setAddressForm({
              ...addressForm,
              pincode: e.target.value,
            })
          }
        />
      </div>

    </div>

    <div className="address-form-row">

      <div className="address-form-group">
        <label>City</label>

        <input
          placeholder="Enter city"
          value={addressForm.city}
          onChange={(e) =>
            setAddressForm({
              ...addressForm,
              city: e.target.value,
            })
          }
        />
      </div>

      <div className="address-form-group">
        <label>State</label>

        <input
          placeholder="Enter state"
          value={addressForm.state}
          onChange={(e) =>
            setAddressForm({
              ...addressForm,
              state: e.target.value,
            })
          }
        />
      </div>

    </div>

    <div className="address-form-row">

      <div className="address-form-group">
        <label>Landmark</label>

        <input
          placeholder="Nearby landmark"
          value={addressForm.landmark}
          onChange={(e) =>
            setAddressForm({
              ...addressForm,
              landmark: e.target.value,
            })
          }
        />
      </div>

      <div className="address-form-group">
        <label>Address Type</label>

        <select
          value={addressForm.addressType}
          onChange={(e) =>
            setAddressForm({
              ...addressForm,
              addressType: e.target.value,
            })
          }
        >
          <option>Home</option>
          <option>Work</option>
        </select>
      </div>

    </div>

    <div className="address-form-actions">

      <button
        className="primary-address-btn"
onClick={async () => {
  // Required fields
  if (!addressForm.fullName.trim()) {
    toast.error("Full name is required");
    return;
  }
  if (!addressForm.mobileNumber.trim()) {
    toast.error("Mobile number is required");
    return;
  }
  if (!isValidMobile(addressForm.mobileNumber)) {
    toast.error("Please enter a valid mobile number (10–15 digits)");
    return;
  }
  if (!addressForm.addressLine.trim()) {
    toast.error("Address is required");
    return;
  }
  if (!addressForm.pincode.trim()) {
    toast.error("Pincode is required");
    return;
  }
  if (!isValidPincode(addressForm.pincode)) {
    toast.error("Please enter a valid pincode");
    return;
  }
  if (!addressForm.city.trim()) {
    toast.error("City is required");
    return;
  }
  if (!addressForm.state.trim()) {
    toast.error("State is required");
    return;
  }

  try {
    const res = await fetch("/api/user/address", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...addressForm,
        fullName: addressForm.fullName.trim(),
        mobileNumber: addressForm.mobileNumber.trim(),
        pincode: addressForm.pincode.trim(),
        addressLine: addressForm.addressLine.trim(),
        city: addressForm.city.trim(),
        state: addressForm.state.trim(),
        landmark: addressForm.landmark.trim(),
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Unable to save address");
    }

    if (data?.addresses) {
      setAddresses(data.addresses);
    }

    toast.success("Address added successfully");
    setShowAddressForm(false);

    setAddressForm({
      fullName: "",
      mobileNumber: "",
      pincode: "",
      addressLine: "",
      city: "",
      state: "",
      landmark: "",
      addressType: "Home",
    });
  } catch (err: any) {
    toast.error(err.message || "Something went wrong");
  }
}}
      >
        Save Address
      </button>

      <button
        className="cancel-address-btn"
        onClick={() =>
          setShowAddressForm(false)
        }
      >
        Cancel
      </button>

    </div>

  </div>

)}

  </div>
)}

    </div> {/* account-content */}

      </div> {/* account-container */}

      <ChangePasswordModal
        open={openPasswordModal}
        onClose={() =>
          setOpenPasswordModal(false)
        }
      />

    </div> 
  );
}