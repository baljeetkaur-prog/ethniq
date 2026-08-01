import "./CartPage.css";

export default function CartSkeleton() {
  return (
    <div className="cart-container">
      {/* Steps */}
      <div className="cart-steps skeleton-steps">
        <div className="skeleton skeleton-step" />
        <div className="dash" />
        <div className="skeleton skeleton-step" />
        <div className="dash" />
        <div className="skeleton skeleton-step" />
      </div>

      <div className="cart-layout">
        {/* Left */}
        <div className="cart-left">
          <div className="skeleton skeleton-title" />

          {[1, 2, 3].map((item) => (
            <div key={item} className="cart-item">
              <div className="skeleton skeleton-image" />

              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                <div className="skeleton skeleton-line long" />
                <div className="skeleton skeleton-line medium" />
                <div className="skeleton skeleton-line short" />
              </div>
            </div>
          ))}
        </div>

        {/* Right */}
        <div className="cart-right">
          <div className="price-box">
            <div className="skeleton skeleton-title" />

            {[1, 2, 3, 4].map((row) => (
              <div
                key={row}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 18,
                }}
              >
                <div className="skeleton skeleton-line medium" />
                <div className="skeleton skeleton-line short" />
              </div>
            ))}

            <div className="skeleton skeleton-button" />
          </div>
        </div>
      </div>
    </div>
  );
}