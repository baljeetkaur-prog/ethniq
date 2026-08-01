import Carousel from "./components/Carousel";
import CategoryProducts from "./components/CategoryProducts";
import CtaImage from "./components/CtaImage";
import CustomerReviews from "./components/CustomerReviews";
import FeaturedCategory from "./components/FeaturedCategory";
import FooterInfo from "./components/Footerinfo";
import NewArrivals from "./components/NewArrivals";
import TopCategories from "./components/TopCategories";

export default function Home() {
  return (
    <main>
<Carousel/>
<TopCategories/>
<NewArrivals/>
<CtaImage/>
<CategoryProducts/>
<FeaturedCategory/>
<CustomerReviews/>
<FooterInfo/>
    </main>
  );
}