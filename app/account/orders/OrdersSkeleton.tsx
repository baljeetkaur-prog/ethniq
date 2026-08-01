export default function OrdersSkeleton() {
  return (
    <section className="orders-page">
      {/* Header */}
      <div className="orders-header">
        <div className="skeleton skeleton-title"></div>
        <div className="skeleton skeleton-subtitle"></div>
      </div>

      {/* Filters */}
      <div className="orders-filters">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="skeleton skeleton-filter"></div>
        ))}
      </div>

      {/* Order Cards */}
      {[1, 2, 3].map((card) => (
        <div key={card} className="order-card">

          <div className="order-left">

            <div className="skeleton skeleton-image"></div>

            <div style={{ flex: 1 }}>
              <div className="skeleton skeleton-line long"></div>
              <div className="skeleton skeleton-line medium"></div>
              <div className="skeleton skeleton-badge"></div>
              <div className="skeleton skeleton-line short"></div>
            </div>

          </div>

          <div className="order-right">

            <div className="skeleton skeleton-price"></div>

            {[1, 2].map((i) => (
              <div
                key={i}
                className="skeleton skeleton-line"
                style={{ marginTop: "12px" }}
              ></div>
            ))}

            <div className="skeleton skeleton-btn"></div>

          </div>

        </div>
      ))}
    </section>
  );
}