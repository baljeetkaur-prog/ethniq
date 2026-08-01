    "use client";

    import { useEffect, useRef, useState } from "react";
    import gsap from "gsap";
    import "./CustomerReviews.css";

    const reviews = [
    { feedback: "Absolutely stunning collection! The quality and design exceeded my expectations.", name: "Simran Kaur" },
    { feedback: "Perfect bridal wear. Got so many compliments on my wedding day!", name: "Amanpreet Singh" },
    { feedback: "Elegant, premium and exactly like luxury designer brands.", name: "Navjot Kaur" },
    { feedback: "Beautiful craftsmanship and very comfortable ethnic wear.", name: "Harpreet Singh" },
    { feedback: "Loved the fusion collection. Modern yet traditional feel.", name: "Jasleen Kaur" },
    ];

    export default function CustomerReviews() {
    const trackRef = useRef<HTMLDivElement>(null);
    const cardRef = useRef<HTMLDivElement>(null);
    const [index, setIndex] = useState(0);
    const [visibleCards, setVisibleCards] = useState(4);

    const slide = (dir: "next" | "prev") => {
        if (!trackRef.current || !cardRef.current) return;

        const cardWidth = cardRef.current.offsetWidth;
        const gap = 20;

     const maxIndex = reviews.length - visibleCards;

        const nextIndex =
        dir === "next"
            ? index >= maxIndex ? 0 : index + 1
            : index <= 0 ? maxIndex : index - 1;

        gsap.to(trackRef.current, {
        x: -(nextIndex * (cardWidth + gap)),
        duration: 0.8,
        ease: "power3.inOut",
        });

        setIndex(nextIndex);
    };
    useEffect(() => {
    const interval = setInterval(() => {
        setIndex((prev) => {
        const visibleCards = 4;
        const maxIndex = reviews.length - visibleCards;

        const next =
            prev >= maxIndex ? 0 : prev + 1;

        if (trackRef.current && cardRef.current) {
            const cardWidth = cardRef.current.offsetWidth;
            const gap = 20;

            gsap.to(trackRef.current, {
            x: -(next * (cardWidth + gap)),
            duration: 0.8,
            ease: "power3.inOut",
            });
        }

        return next;
        });
    }, 3000);

    return () => clearInterval(interval);
    }, []);
    useEffect(() => {
  const updateCards = () => {
    if (window.innerWidth <= 480) {
      setVisibleCards(1); // 📱 mobile
    } else if (window.innerWidth <= 768) {
      setVisibleCards(2); // 📱 tablet
    } else {
      setVisibleCards(4); // 💻 desktop
    }
  };
  
  updateCards();
  window.addEventListener("resize", updateCards);

  return () => window.removeEventListener("resize", updateCards);
}, []);

    return (
        <section className="reviewSection">
        <div className="reviewWrapper">

            <h2 className="reviewTitle">Customer Reviews</h2>

            <div className="reviewCarousel">

            <button className="arrow left" onClick={() => slide("prev")}>‹</button>

            <div className="reviewViewport">
                <div className="reviewTrack" ref={trackRef}>

                {reviews.map((item, i) => (
                    <div
                    className="reviewCard"
                    key={i}
                    ref={i === 0 ? cardRef : null}
                    >

                    <div className="quoteTop">“</div>

                    <div className="stars">★★★★★</div>

                    <p className="feedback">{item.feedback}</p>

                    <div className="name">_{item.name}</div>


                    </div>
                ))}

                </div>
            </div>

            <button className="arrow right" onClick={() => slide("next")}>›</button>

            </div>

        </div>
        </section>
    );
    }