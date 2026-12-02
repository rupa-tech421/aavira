import { Link } from 'react-router-dom';

const BRAND_VALUES = [
  {
    number: '01',
    title: 'Unhurried Handloom',
    description:
      'We celebrate tactile Indian textiles—Chanderi, tissue silk, tussar, and fine organza—woven with patience and breathable lightness.',
  },
  {
    number: '02',
    title: 'Restrained Opulence',
    description:
      'Instead of visual excess, our embroideries favour tonal champagne zardozi, antique gota, and muted rosewood resham.',
  },
  {
    number: '03',
    title: 'Timeless Proportion',
    description:
      'Every drape, jacket, and lehenga is cut to move effortlessly and remain relevant in your wardrobe for years.',
  },
];

export function AboutPage() {
  return (
    <div>
      {/* Hero */}
      <section className="border-b border-[#E4DACB] bg-[#F3EDE3]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-6">
            <p className="text-xs tracking-[0.26em] text-[#965B5D] uppercase">
              Brand Story
            </p>
            <h1 className="mt-3 font-editorial text-4xl font-normal leading-[1.12] text-[#2C1E18] sm:text-5xl lg:text-6xl">
              Quiet Luxury Rooted in Indian Craft
            </h1>
            <p className="mt-6 text-sm leading-relaxed text-[#5E4B42] sm:text-base">
              AAVIRA was envisioned as a contemporary women&apos;s fashion house where
              heirloom Indian textiles converse with minimalist modern tailoring. We
              create garments for women who seek warmth, poise, and understated grace.
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="aspect-[4/5] overflow-hidden border border-[#E4DACB] bg-[#EAE0D2]">
              <img
                src="https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=1200&q=80"
                alt="Aavira editorial kurta silhouette"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Philosophy */}
      <section className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6">
        <p className="text-xs tracking-[0.24em] text-[#965B5D] uppercase">
          Fashion Philosophy
        </p>
        <h2 className="mt-3 font-editorial text-3xl font-normal text-[#2C1E18] sm:text-4xl">
          Designed for Lightness, Poise, and Longevity
        </h2>
        <p className="mt-6 text-sm leading-relaxed text-[#5E4B42] sm:text-base">
          Our design language strips away unnecessary ornamentation so the quality of
          weave, the fall of a bias-cut skirt, and the precision of hand-finished seams
          take centre stage. Each palette draws from warm sandstone ivory, sun-washed
          cream, espresso wood, and dusk rose.
        </p>
      </section>

      {/* Values */}
      <section className="border-y border-[#E4DACB] bg-[#F3EDE3]/60">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {BRAND_VALUES.map((val) => (
              <div
                key={val.number}
                className="border border-[#E4DACB] bg-[#FAF7F2] p-8"
              >
                <span className="text-xs tracking-[0.22em] text-[#965B5D]">
                  {val.number}
                </span>
                <h3 className="mt-3 font-editorial text-2xl text-[#2C1E18]">
                  {val.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#5E4B42]">
                  {val.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Design Approach */}
      <section className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-6">
          <div className="aspect-[4/3] overflow-hidden border border-[#E4DACB] bg-[#EAE0D2]">
            <img
              src="https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=1200&q=80"
              alt="Aavira fluid dress and draping study"
              className="h-full w-full object-cover object-center"
            />
          </div>
        </div>
        <div className="lg:col-span-6">
          <p className="text-xs tracking-[0.24em] text-[#965B5D] uppercase">
            Design Approach
          </p>
          <h2 className="mt-3 font-editorial text-3xl font-normal text-[#2C1E18] sm:text-4xl">
            From Sketch to Hand-Finished Drape
          </h2>
          <p className="mt-5 text-sm leading-relaxed text-[#5E4B42]">
            Every capsule begins with fabric research—pairing soft mulmul linings with
            sheer organza capes, structured blouses, and fluid trousers. Our goal is a
            modern Indian wardrobe that feels effortless at destination weddings,
            cultural evenings, and intimate family milestones.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              to="/shop"
              className="border border-[#2C1E18] bg-[#2C1E18] px-7 py-3 text-xs tracking-[0.18em] text-[#FAF7F2] uppercase transition-colors hover:bg-[#5E4B42]"
            >
              Explore Silhouettes
            </Link>
            <Link
              to="/contact"
              className="border border-[#2C1E18] px-7 py-3 text-xs tracking-[0.18em] text-[#2C1E18] uppercase transition-colors hover:bg-[#EAE0D2]"
            >
              Contact Concierge
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
