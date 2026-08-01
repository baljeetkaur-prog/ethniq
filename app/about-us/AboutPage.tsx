"use client";

import "./AboutPage.css";

export default function AboutPage() {
  return (
    <section className="aboutSection">

      <div className="aboutWrapper">

        {/* HERO */}
        <div className="aboutHero">

          <h1>About Ethniq</h1>

          <p>
            Ethniq is a modern women's fashion destination offering a carefully
            curated collection of Western wear and Indian ethnic styles designed
            for every occasion. We believe fashion should empower women to express
            their individuality with confidence, comfort, and elegance.
          </p>

          <p>
            From timeless ethnic outfits inspired by rich cultural traditions to
            contemporary Western fashion influenced by global trends, our
            collections are created to suit the diverse lifestyles of today's
            women.
          </p>

          <p>
            Every piece is selected with a focus on premium quality, thoughtful
            craftsmanship, and versatile designs that effortlessly transition
            from everyday wear to special occasions.
          </p>

        </div>

        {/* PRODUCT RANGE */}
        <div className="aboutBlock">

          <h2>Our Collections</h2>

          <p>
            Ethniq brings together an extensive range of women's fashion,
            combining contemporary Western clothing with elegant ethnic wear in
            one destination.
          </p>

          <p>
            Our collections include dresses, co-ord sets, tops, shirts, denim,
            skirts, jumpsuits, knitwear, outerwear, as well as sarees, suits,
            kurtas, lehengas, festive wear, dupattas, and fusion styles for
            celebrations and everyday elegance.
          </p>

          <p>
            We continuously update our collections to reflect changing fashion
            trends while maintaining exceptional quality, flattering silhouettes,
            and comfortable fabrics that women love to wear.
          </p>

        </div>

        {/* OUR PROMISE */}
        <div className="aboutBlock">

          <h2>Our Promise</h2>

          <p>
            Customer satisfaction is at the heart of everything we do. We are
            committed to providing a seamless online shopping experience with
            carefully selected products, secure payments, reliable delivery, and
            responsive customer support.
          </p>

          <p>
            Whether you're refreshing your everyday wardrobe or searching for the
            perfect outfit for a special occasion, Ethniq is dedicated to helping
            you discover fashion that reflects your unique style.
          </p>

        </div>

        {/* COMPANY */}
        <div className="aboutBlock">

          <h2>Our Company</h2>

          <p>
            Ethniq is operated by <strong>TFZAJ Limited</strong>, a company
            registered in England and Wales (Company No. <strong>13591841</strong>).
            We are committed to maintaining transparency, reliability, and
            excellent customer service across every aspect of our business.
          </p>

        </div>

        {/* CONNECT */}
        <div className="aboutBlock">

          <h2>Connect With Us</h2>

          <p>
            Stay connected with Ethniq for our latest arrivals, seasonal
            collections, exclusive offers, and fashion inspiration.
          </p>

          <p>
            Whether you're looking for contemporary Western styles or timeless
            ethnic fashion, we're here to help you find pieces you'll love.
          </p>

          <p>
            If you have any questions about our products, orders, or services,
            our customer support team is always happy to assist.
          </p>

          <p className="contactText">
            Email: support@ethniq.co.uk
          </p>

        </div>

      </div>

    </section>
  );
}