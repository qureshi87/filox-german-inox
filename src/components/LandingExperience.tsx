"use client";

import { useState } from "react";
import { heroSlides } from "@/data/heroSlides";
import DentalCarouselHero from "@/components/DentalCarouselHero";

export default function LandingExperience() {
  const [activeProductId, setActiveProductId] = useState(heroSlides[0].id);

  return (
    <>
      <DentalCarouselHero
        activeProductId={activeProductId}
        onProductChange={setActiveProductId}
      />
    </>
  );
}
