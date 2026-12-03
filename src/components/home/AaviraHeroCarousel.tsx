
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";

const slides = [
  {
    image: "/images/hero1.webp",
    eyebrow: "THE AAVIRA EDIT",
    title: "Elegance in Every Drape",
    description: "Discover timeless sarees crafted for unforgettable moments.",
    category: "Sarees",
    link: "/categories/sarees",
  },
  {
    image: "/images/hero2.jpg",
    eyebrow: "CELEBRATION COLLECTION",
    title: "A Story in Every Detail",
    description: "Explore exquisite lehengas made for your special occasions.",
    category: "Lehengas",
    link: "/categories/lehengas",
  },
  {
    image: "/images/hero3.webp",
    eyebrow: "THE ART OF ETHNIC",
    title: "Tradition, Reimagined",
    description: "Find your expression of contemporary Indian elegance.",
    category: "Ethnic Wear",
    link: "/categories/ethnic-wear",
  },
  {
    image: "/images/hero4.jpeg",
    eyebrow: "TIMELESS CLASSICS",
    title: "Draped in Grace",
    description: "Celebrate the beauty of Indian craftsmanship.",
    category: "Sarees",
    link: "/categories/sarees",
  },
  {
    image: "/images/hero6.jpeg",
    eyebrow: "THE FESTIVE EDIT",
    title: "Made for Every Celebration",
    description: "Discover silhouettes that make every occasion special.",
    category: "Lehengas",
    link: "/categories/lehengas",
  },
];

export function AaviraHeroCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);

  const nextSlide = () => {
    setActiveIndex((current) => (current + 1) % slides.length);
  };

  const previousSlide = () => {
    setActiveIndex(
      (current) => (current - 1 + slides.length) % slides.length,
    );
  };

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="relative w-full overflow-hidden bg-[#2C1E18]">
      {/* Sliding images */}
      <div
        className="flex transition-transform duration-1000 ease-in-out"
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {slides.map((slide) => (
          <div
            key={slide.image}
            className="relative aspect-[16/9] min-h-[430px] w-full flex-none sm:min-h-0"
          >
            <img
              src={slide.image}
              alt={slide.title}
              className="absolute inset-0 h-full w-full object-cover object-center"
            />

            {/* Dark overlay for readable text */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/20 to-transparent" />

            {/* Left bottom editorial text */}
            <div className="absolute inset-0 flex items-end">
              <div className="max-w-2xl px-7 pb-16 text-white sm:px-14 sm:pb-20 lg:px-20 lg:pb-24">
                <p className="text-[10px] tracking-[0.3em] text-white/90 uppercase sm:text-xs">
                  {slide.eyebrow}
                </p>

                <h1 className="mt-4 font-editorial text-3xl font-normal leading-tight sm:text-5xl lg:text-6xl">
                  {slide.title}
                </h1>

                <p className="mt-4 max-w-md text-xs leading-relaxed text-white/90 sm:text-sm">
                  {slide.description}
                </p>

                <Link
                  to={slide.link}
                  className="group mt-7 inline-flex items-center gap-3 border-b border-white pb-2 text-[11px] tracking-[0.22em] text-white uppercase transition-all duration-300 hover:gap-5"
                >
                  SHOP NOW
                  <span className="text-base transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Previous and next arrows */}
      <button
        type="button"
        onClick={previousSlide}
        aria-label="Previous slide"
        className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/60 bg-black/15 text-white backdrop-blur-sm transition hover:bg-white hover:text-[#2C1E18] sm:left-6 sm:h-11 sm:w-11"
      >
        <ChevronLeft size={21} />
      </button>

      <button
        type="button"
        onClick={nextSlide}
        aria-label="Next slide"
        className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/60 bg-black/15 text-white backdrop-blur-sm transition hover:bg-white hover:text-[#2C1E18] sm:right-6 sm:h-11 sm:w-11"
      >
        <ChevronRight size={21} />
      </button>

      {/* Slide indicators */}
      <div className="absolute bottom-5 right-7 flex items-center gap-2 sm:right-14">
        {slides.map((slide, index) => (
          <button
            key={slide.image}
            type="button"
            onClick={() => setActiveIndex(index)}
            aria-label={`Go to slide ${index + 1}`}
            className={`h-[3px] transition-all duration-300 ${
              activeIndex === index
                ? "w-9 bg-white"
                : "w-4 bg-white/50 hover:bg-white"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
