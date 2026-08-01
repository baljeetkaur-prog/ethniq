"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { useSession } from "next-auth/react";

import "./Footer.css";
import {
  FaInstagram,
  FaFacebookF,
  FaSnapchatGhost,
  FaCheckCircle,
  FaTiktok,
} from "react-icons/fa";

export default function Footer() {
  const router = useRouter();
const { data: session, status } = useSession();
const handleProtectedNavigation = (path: string) => {
  if (status === "loading") return;

  if (!session) {
    toast.error("Please login to continue");

    setTimeout(() => {
      router.push("/user/auth");
    }, 1000);

    return;
  }

  router.push(path);
};
  return (
    <footer className="footer">

      <div className="footerContainer">

        {/* COLUMN 1 */}
      <div className="footerCol">

  <h3>Top Categories</h3>

  <Link href="/category/bridal-wear" className="footerLink">
    Bridal Wear
  </Link>

  <Link href="/category/lehengas" className="footerLink">
    Lehengas
  </Link>

  <Link href="/category/sarees" className="footerLink">
    Sarees
  </Link>

  <Link href="/category/anarkali" className="footerLink">
    Anarkali
  </Link>

  <Link href="/category/dupattas" className="footerLink">
    Dupattas
  </Link>

  <Link href="/category/cultural-wear" className="footerLink">
    Cultural Wear
  </Link>

</div>

        {/* COLUMN 2 */}
        <div className="footerCol">

          <h3>Customer Service</h3>

          <Link href="/returns-cancellation-policy" className="footerLink">
            Returns & Cancellation
          </Link>

          <Link href="/faqs" className="footerLink">
            FAQs
          </Link>

          <Link href="/contact-us" className="footerLink">
            Contact Us
          </Link>

        </div>

        {/* COLUMN 3 */}
        <div className="footerCol">

          <h3>Riwaaz Brand</h3>

          <Link href="/about-us" className="footerLink">
            About Us
          </Link>


          <Link href="/contact-us" className="footerLink">
            Business Enquiry
          </Link>

        <a
  href="https://www.google.com/maps/search/?api=1&query=95+Shakespeare+Ave,+Hayes+UB4+0BG,+UK"
  target="_blank"
  rel="noopener noreferrer"
  className="footerLink"
>
  Store Locator
</a>

        </div>

        {/* COLUMN 4 */}
        <div className="footerCol">

          <h3>My Profile</h3>

          <button
  type="button"
  className="footerLink footerBtn"
  onClick={() => handleProtectedNavigation("/account")}
>
  My Account
</button>


          <Link href="/returns-cancellation-policy" className="footerLink">
            Returns & Cancellation
          </Link>

        <button
  type="button"
  className="footerLink footerBtn"
  onClick={() => handleProtectedNavigation("/cart")}
>
  My Cart
</button>

         <button
  type="button"
  className="footerLink footerBtn"
  onClick={() => handleProtectedNavigation("/account/orders")}
>
  Order History
</button>

        </div>

        {/* COLUMN 5 */}
        <div className="footerCol">

          <h3>Quick Links</h3>

          <Link href="/shipping-policy" className="footerLink">
            Shipping Policy
          </Link>

          <Link href="/privacy-policy" className="footerLink">
            Privacy Policy
          </Link>


          <Link href="/terms-and-conditions" className="footerLink">
            Terms & Conditions
          </Link>

        </div>

      </div>

      {/* SOCIAL + PAYMENTS */}
      <div className="footerBottom">

        {/* FOLLOW */}
        <div className="follow">

          <h4>Follow Us</h4>

         <div className="icons">

  <a
    href="https://www.instagram.com/ethniq.04?igsh=cjdmNmN6enJqc2d6"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Instagram"
  >
    <FaInstagram />
  </a>

  <a
    href="https://www.facebook.com/people/Ethniq-Ethniq/pfbid0tWUdb2KxJQeHgc5fm5ZdkeUfcoGr3TjJpG1n3ohNd1pqZrqaMBnF9XwYm1NMVpdXl/?mibextid=wwXIfr&rdid=K8dipiMlDWYWiB4N&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F1bwbsTk6BW%2F%3Fmibextid%3DwwXIfr"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Facebook"
  >
    <FaFacebookF />
  </a>

  <FaTiktok />

</div>

        </div>

        {/* PAYMENTS */}
        <div className="payments">

          <p className="secure">
            <FaCheckCircle /> 100% Secure Payments
          </p>

          <div className="cardImages">

            <div className="cardBox">
              <img src="/imgs/card1.png" alt="card1" />
            </div>

            <div className="cardBox">
              <img src="/imgs/card2.png" alt="card2" />
            </div>

            <div className="cardBox">
              <img src="/imgs/card3.png" alt="card3" />
            </div>

            <div className="cardBox">
              <img src="/imgs/card4.png" alt="card4" />
            </div>

            <div className="cardBox">
              <img src="/imgs/card5.png" alt="card5" />
            </div>

          </div>

        </div>

      </div>

      {/* COPYRIGHT */}
      <div className="copyright">
        © 2026 www.ethniq.com. All Rights Reserved. 
      </div>

    </footer>
  );
}