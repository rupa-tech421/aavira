import { Link } from 'react-router-dom';

export function OurStorePage() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">

      <div className="mt-10 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="aspect-[4/5] overflow-hidden border border-[#E4DACB] bg-[#EAE0D2]">
            <img
              src="/images/boutique.jpeg"
              alt="Aavira boutique showcase preview"
              className="h-full w-full object-cover object-center"
            />
          </div>
        </div>

        <div className="lg:col-span-6">
          <p className="text-xs tracking-[0.24em] text-[#965B5D] uppercase">
            Flagship Concept · Demonstration
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-normal text-[#2C1E18] sm:text-5xl">
            The Aavira Atelier
          </h1>
          <p className="mt-5 text-sm leading-relaxed text-[#5E4B42]">
            Designed as an intimate salon experience featuring private bridal
            consultations, fabric swatch archives, and seasonal capsule viewings in a
            calm ivory-and-travertine interior.
          </p>

          <dl className="mt-8 space-y-5 border-t border-[#E4DACB] pt-6 text-sm">
            <div>
              <dt className="text-xs tracking-[0.18em] text-[#847066] uppercase">
                Showcase Address (Placeholder)
              </dt>
              <dd className="mt-1 text-[#2C1E18]">
                Aavira Flagship Salon (Demonstration Placeholder — Location To Be
                Announced Upon Commercial Launch)
              </dd>
            </div>
            <div>
              <dt className="text-xs tracking-[0.18em] text-[#847066] uppercase">
                Planned Appointment Hours
              </dt>
              <dd className="mt-1 text-[#2C1E18]">
                Tuesday – Sunday · 11:00 AM – 7:30 PM IST (By Appointment)
              </dd>
            </div>
          </dl>

          <div className="mt-8">
            <Link
              to="/contact"
              className="inline-block border border-[#2C1E18] bg-[#2C1E18] px-7 py-3 text-xs tracking-[0.18em] text-[#FAF7F2] uppercase transition-colors hover:bg-[#5E4B42]"
            >
              Request Consultation
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
