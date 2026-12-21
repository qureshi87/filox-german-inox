import Header from "@/components/Header";
import LandingExperience from "@/components/LandingExperience";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <div className="site-shell">
      <Header />
      <main>
        <LandingExperience />
      </main>
      <Footer />
    </div>
  );
}
