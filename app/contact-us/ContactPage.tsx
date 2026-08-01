"use client";

import "./ContactPage.css";

export default function ContactPage() {
  return (
    <section className="contactSection">

      <div className="contactWrapper">

        {/* HEADER */}
       <div className="contactHeader">

  <h1>Contact Us</h1>

  <p>
    We're here to help. Whether you have questions about our products, your order,
    shipping, returns, or anything else, our support team is happy to assist.
  </p>

  <p>
    Simply complete the contact form below or email us directly, and we'll get
    back to you as soon as possible.
  </p>

</div>

        {/* CONTENT */}
        <div className="contactContent">

          {/* LEFT SIDE */}
          <div className="contactFormBox">

            <h2>Send Us a Message</h2>

            <form className="contactForm">

              <div className="inputRow">

                <div className="inputGroup">
                  <label>
  First Name <span className="required">*</span>
</label>
                  <input type="text" placeholder="Enter first name" />
                </div>

                <div className="inputGroup">
                  <label>Last Name <span className="required">*</span></label>
                  <input type="text" placeholder="Enter last name" />
                </div>

              </div>

              <div className="inputGroup">
                <label>Email Address <span className="required">*</span></label>
                <input type="email" placeholder="Enter email address" />
              </div>

              <div className="inputGroup">
                <label>Subject</label>
                <input type="text" placeholder="Enter subject" />
              </div>

              <div className="inputGroup">
                <label>Message <span className="required">*</span></label>
                <textarea
                  rows={6}
                  placeholder="Write your message here..."
                ></textarea>
              </div>

              <button type="submit" className="submitBtn">
                Submit
              </button>

            </form>

          </div>

      
<div className="contactInfoBox">

  <div className="infoCard">

    <h3>Quick Links</h3>

    <p>
      Track your order through our <span>Order Tracking</span> page.
    </p>

    <p>
      Learn more about our <span>Returns & Refund Policy</span>.
    </p>

    <p>
      Visit our <span>FAQs</span> for answers to commonly asked questions.
    </p>

  </div>

  <div className="infoCard">

    <h3>Customer Support</h3>

    <p>
      Email: support@ethniq.co.uk
    </p>

    <p>
      Business Enquiries: info@ethniq.co.uk
    </p>

    <p>
      Our customer support team aims to respond within 1–2 business days.
    </p>

  </div>

  <div className="infoCard">

    <h3>Company Information</h3>

    <p>
      <strong>Trading Name:</strong> Ethniq
    </p>

    <p>
      <strong>Operated by:</strong> TFZAJ Limited
    </p>

    <p>
      <strong>Company No.:</strong> 13591841
    </p>

    <p>
      Registered in England & Wales.
    </p>

  </div>

</div>

        </div>

      </div>

    </section>
  );
}