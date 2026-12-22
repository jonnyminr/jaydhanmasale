import { LandingNavbar } from "@/components/landing/navbar";
import { HeroSection } from "@/components/landing/hero";
import { FeaturedProductsSection } from "@/components/landing/featured-products";
import { CustomBlendSection } from "@/components/landing/custom-blend-section";
import { CategoriesSection } from "@/components/landing/categories-section";
import { BrandStorySection } from "@/components/landing/brand-story";
import { WhyUsSection } from "@/components/landing/why-us";
import { TestimonialsSection } from "@/components/landing/testimonials";
import { FaqSection } from "@/components/landing/faq-section";
import { NewsletterSection } from "@/components/landing/newsletter-section";
import { Footer } from "@/components/landing/footer";

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <LandingNavbar />
      <main className="flex-1">
        <HeroSection />
        <FeaturedProductsSection />
        <CustomBlendSection />
        <CategoriesSection />
        <BrandStorySection />
        <WhyUsSection />
        <TestimonialsSection />
        <FaqSection />
        <NewsletterSection />
      </main>
      <Footer />
    </div>
  );
}
