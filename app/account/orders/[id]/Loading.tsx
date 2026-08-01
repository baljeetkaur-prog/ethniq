export default function Loading() {
  return (
    <section className="order-details-page">

      <div className="skeleton skeleton-back"></div>

      <div className="order-header-card">
        <div>
          <div className="skeleton skeleton-title"></div>
          <div className="skeleton skeleton-line medium"></div>
        </div>

        <div>
          <div className="skeleton skeleton-status"></div>
          <div className="skeleton skeleton-price"></div>
        </div>
      </div>

      {[1, 2].map((item) => (
        <div key={item} className="details-product-card">

          <div className="product-left">

            <div className="skeleton skeleton-image"></div>

            <div style={{ flex: 1 }}>
              <div className="skeleton skeleton-line long"></div>
              <div className="skeleton skeleton-line medium"></div>
              <div className="skeleton skeleton-line short"></div>
            </div>

          </div>

          <div className="product-actions">
            <div className="skeleton skeleton-btn"></div>
            <div className="skeleton skeleton-btn"></div>
          </div>

        </div>
      ))}

      <div className="bottom-grid">
        <div className="details-card">
          <div className="skeleton skeleton-title"></div>

          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton skeleton-line"></div>
          ))}
        </div>

        <div className="details-card">
          <div className="skeleton skeleton-title"></div>

          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="skeleton skeleton-line"></div>
          ))}
        </div>
      </div>

    </section>
  );
}