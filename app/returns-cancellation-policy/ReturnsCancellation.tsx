"use client";

import "./ReturnsCancellation.css";

export default function ReturnsCancellation() {
  return (
    <section className="returnSection">

      <div className="returnWrapper">

        {/* HEADER */}
        <div className="returnHeader">

          <h1>Returns & Refund Policy</h1>

          <p>
            At Ethniq, we want you to shop with confidence. If you are not
            completely satisfied with your purchase, this Returns & Refund
            Policy explains the conditions under which you may request a
            return, refund, or cancellation. Ethniq is operated by{" "}
            <strong>TFZAJ Limited</strong>, a company registered in England &
            Wales (Company No. <strong>13591841</strong>).
          </p>

        </div>

        {/* CONTENT */}
        <div className="returnBox">

          <div className="returnContent">

            <div className="policyCard">

              <h2>Order Cancellation</h2>

              <p>
                Orders may be cancelled before they have been dispatched.
                Once an order has been shipped, cancellation requests can no
                longer be accepted. If you no longer require the item after
                dispatch, you may request a return in accordance with this
                policy.
              </p>

              <p>
                We reserve the right to cancel any order due to product
                availability, pricing errors, payment issues, suspected fraud,
                or other legitimate business reasons.
              </p>

            </div>

            <div className="policyCard">

              <h2>Return Eligibility</h2>

              <p>
                To be eligible for a return, products must:
              </p>

              <ul>
                <li>Be returned within the applicable return period.</li>

                <li>Be unused, unworn, unwashed, and in their original condition.</li>

                <li>Include all original tags, labels, and packaging.</li>

                <li>Be accompanied by proof of purchase or order confirmation.</li>
              </ul>

            </div>

            <div className="policyCard">

              <h2>Items Not Eligible for Return</h2>

              <ul>
                <li>Personalised or customised products.</li>

                <li>Items altered after purchase.</li>

                <li>Gift cards, where applicable.</li>

                <li>Products returned without their original tags or packaging.</li>

                <li>Items showing signs of wear, damage, or misuse.</li>
              </ul>

            </div>

            <div className="policyCard">

              <h2>Damaged, Faulty or Incorrect Items</h2>

              <p>
                If you receive a damaged, defective, or incorrect item, please
                contact our customer support team within <strong>48 hours</strong>
                {" "}of delivery. Please include your order number together with
                photographs showing the issue so that we can resolve the matter
                as quickly as possible.
              </p>

            </div>

            <div className="policyCard">

              <h2>Refunds</h2>

              <p>
                Once your returned item has been received and inspected, we
                will notify you of the outcome. If your return is approved,
                your refund will be issued to the original payment method used
                for the purchase.
              </p>

              <p>
                Depending on your payment provider or financial institution,
                refunds may take several business days to appear in your
                account.
              </p>

            </div>

            <div className="policyCard">

              <h2>Exchanges</h2>

              <p>
                Where available, exchanges may be offered for an alternative
                size or colour. Exchange requests are subject to stock
                availability and approval after inspection of the returned
                product.
              </p>

            </div>

            <div className="policyCard">

              <h2>Return Shipping</h2>

              <p>
                Return shipping instructions will be provided once your return
                request has been approved. Depending on the reason for the
                return, customers may be responsible for return shipping costs
                unless the item is faulty, damaged, or supplied incorrectly.
              </p>

            </div>

            <div className="policyCard">

              <h2>Refused Returns</h2>

              <p>
                We reserve the right to refuse returns that do not meet the
                eligibility requirements outlined in this policy or where there
                is evidence of misuse, excessive returns, or fraudulent
                activity.
              </p>

            </div>

            <div className="policyCard">

              <h2>Policy Updates</h2>

              <p>
                We may update this Returns & Refund Policy from time to time.
                Any changes will become effective immediately upon publication
                on this page.
              </p>

            </div>

            <div className="policyCard">

              <h2>Contact Us</h2>

              <p>
                If you have any questions regarding returns, refunds,
                cancellations, or exchanges, please contact us at{" "}
                <strong>support@ethniq.co.uk</strong>.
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