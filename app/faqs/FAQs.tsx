"use client";

import "./FAQs.css";

export default function FAQs() {
  return (
    <section className="faqSection">

      <div className="faqWrapper">

        {/* HEADER */}
        <div className="faqHeader">

          <h1>Frequently Asked Questions</h1>

          <p>
            Find answers to the questions we receive most often about orders,
            payments, shipping, returns, and shopping with Ethniq. If you need
            further assistance, our customer support team is always happy to help.
          </p>

        </div>

        {/* CONTENT */}
        <div className="faqBox">

          <div className="faqContent">

            <div className="faqCard">

              <h2>How do I place an order?</h2>

              <p>
                Browse our collections, select your preferred size and quantity,
                add the item to your cart, and proceed to checkout. Follow the
                on-screen instructions to complete your purchase securely.
              </p>

            </div>

            <div className="faqCard">

              <h2>What payment methods do you accept?</h2>

              <p>
                We accept secure online payments using the payment methods
                displayed during checkout. Available payment options may vary
                depending on your location.
              </p>

            </div>

            <div className="faqCard">

              <h2>When will my order be shipped?</h2>

              <p>
                Orders are typically processed within 1–3 business days after
                payment has been confirmed. Once your order has been dispatched,
                you'll receive an email with your shipping confirmation and
                tracking details, where available.
              </p>

            </div>

            <div className="faqCard">

              <h2>How can I track my order?</h2>

              <p>
                Once your order has been dispatched, you'll receive a tracking
                link by email so you can monitor your shipment until delivery.
              </p>

            </div>

            <div className="faqCard">

              <h2>Can I cancel my order?</h2>

              <p>
                Yes. Orders may be cancelled before they have been dispatched.
                After dispatch, you may request a return in accordance with our
                Returns & Refund Policy.
              </p>

            </div>

            <div className="faqCard">

              <h2>Do you accept returns?</h2>

              <p>
                Yes. Eligible items may be returned within our stated return
                period provided they are unused, unworn, and returned with
                their original tags and packaging.
              </p>

            </div>

            <div className="faqCard">

              <h2>When will I receive my refund?</h2>

              <p>
                Once your returned item has been received and inspected,
                approved refunds are issued to the original payment method.
                Processing times may vary depending on your payment provider.
              </p>

            </div>

            <div className="faqCard">

              <h2>What should I do if I receive a damaged or incorrect item?</h2>

              <p>
                Please contact our customer support team within 48 hours of
                receiving your order and include your order number along with
                photographs of the item so we can assist you promptly.
              </p>

            </div>

            <div className="faqCard">

              <h2>Do you ship internationally?</h2>

              <p>
                We may offer international shipping to selected destinations.
                Shipping availability and delivery times will be shown during
                checkout where applicable.
              </p>

            </div>

            <div className="faqCard">

              <h2>How can I contact customer support?</h2>

              <p>
                If you have any questions about your order or our products,
                please email us at <strong>support@ethniq.co.uk</strong>. We'll
                be happy to assist you.
              </p>

            </div>

          </div>

        </div>

      </div>

    </section>
  );
}