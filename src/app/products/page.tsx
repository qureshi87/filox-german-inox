import type { Metadata } from "next";
import CatalogSection from "@/components/CatalogSection";
import Footer from "@/components/Footer";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: "Products | Filox German Inox",
  description:
    "Browse dental instruments and clinic essentials from Filox German Inox.",
};

export default function ProductsPage() {
  return (
    <div className="site-shell">
      <Header />
      <main>
        <CatalogSection />
      </main>
      <Footer />
    </div>
  );
}
