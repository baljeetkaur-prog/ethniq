import Image from "next/image";
import Link from "next/link";
import "./CtaImage.css";

const CtaImage = () => {
  return (
    <Link href="/category/western-wear" className="cta-image-wrapper">
      <Image
        src="/imgs/cta_img1.png"
        alt="CTA Banner"
        width={1920}
        height={700}
        className="cta-image"
      />
    </Link>
  );
};

export default CtaImage;