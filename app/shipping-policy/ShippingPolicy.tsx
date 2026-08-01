"use client";

import "./ShippingPolicy.css";

export default function ShippingPolicy() {
  return (
    <section className="shippingPolicySection">

      <div className="shippingPolicyWrapper">

        {/* HEADER */}
        <div className="shippingPolicyHeader">

          <h1>Shipping & Delivery Policy</h1>

          <p>
            At Ethniq, we are committed to delivering your order safely and as
            quickly as possible. This Shipping & Delivery Policy explains how we
            process, dispatch, and deliver orders placed through our website.
            Ethniq is operated by <strong>TFZAJ Limited</strong>, a company
            registered in England & Wales (Company No. <strong>13591841</strong>).
          </p>

        </div>

        {/* CONTENT */}
        <div className="shippingPolicyBox">

          <div className="shippingPolicyContent">

            <div className="policyCard">

              <h2>Order Processing</h2>

              <p>
                Orders are typically processed within 1–3 business days after
                payment has been successfully received. During peak shopping
                periods, promotional events, or public holidays, processing
                times may be slightly longer.
              </p>

              <p>
                Once your order has been dispatched, you will receive a shipping
                confirmation email containing your tracking information where
                available.
              </p>

            </div>

            <div className="policyCard">

              <h2>Delivery Times</h2>

              <p>
                Estimated delivery times vary depending on the destination and
                shipping method selected during checkout.
              </p>

              <ul>
                <li>Standard delivery usually takes between 3–7 business days.</li>

                <li>Delivery times may vary for remote or rural locations.</li>

                <li>International deliveries may take longer depending on customs clearance and local courier services.</li>
              </ul>

              <p>
                Please note that delivery estimates are not guaranteed and may
                be affected by circumstances beyond our control.
              </p>

            </div>

            <div className="policyCard">

              <h2>Shipping Charges</h2>

              <p>
                Shipping charges, where applicable, are calculated during
                checkout before payment is completed. From time to time, we may
                offer free shipping promotions on eligible orders.
              </p>

            </div>

            <div className="policyCard">

              <h2>Order Tracking</h2>

              <p>
                Where tracking is available, you will receive tracking details
                by email once your order has been dispatched, allowing you to
                monitor your shipment throughout the delivery process.
              </p>

            </div>

            <div className="policyCard">

              <h2>Delivery Delays</h2>

              <p>
                Although we work with trusted delivery partners, delays may
                occasionally occur due to severe weather, customs inspections,
                courier disruptions, public holidays, or other unforeseen
                circumstances beyond our control.
              </p>

            </div>

            <div className="policyCard">

              <h2>Delivery Address</h2>

              <p>
                Customers are responsible for providing accurate and complete
                delivery information when placing an order. We cannot be held
                responsible for delays or failed deliveries resulting from
                incorrect or incomplete address details.
              </p>

            </div>

            <div className="policyCard">

              <h2>International Shipping</h2>

              <p>
                We may offer international shipping to selected destinations.
                Customers are responsible for any customs duties, import taxes,
                or additional charges imposed by the destination country.
              </p>

            </div>

            <div className="policyCard">

              <h2>Damaged or Missing Items</h2>

              <p>
                If your order arrives damaged or if any items are missing,
                please contact our customer support team within 48 hours of
                receiving your delivery. Please include your order number and,
                where possible, photographs of the package and affected items.
              </p>

            </div>

            <div className="policyCard">

              <h2>Contact Us</h2>

              <p>
                If you have any questions regarding shipping or delivery,
                please contact us at <strong>support@ethniq.co.uk</strong>.
              </p>

              <p>
                <strong>Ethniq</strong> is operated by{" "}
                <strong>TFZAJ Limited</strong>, Company No.
                <strong> 13591841</strong>, registered in England & Wales.
              </p>

            </div>

          </div>

        </div>

      </div>

    </section>
  );
}