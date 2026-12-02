import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Are Aavira garments ready-to-ship or made-to-order?',
    answer:
      'In our boutique model, signature silhouettes are crafted in small batches and finished to order to preserve handloom integrity and reduce textile waste. Dispatch timelines vary by embroidery complexity.',
  },
  {
    question: 'How do I select the right size for sarees, kurtas, and lehengas?',
    answer:
      'Each garment page displays available sizes (XS through XL, or Free Size for unstitched/draped sarees). Detailed body measurement charts will accompany every production release.',
  },
  {
    question: 'How should I care for handwoven organza, Chanderi, and tissue silk?',
    answer:
      'We recommend specialist dry cleaning only, storing silhouettes wrapped in breathable unbleached muslin away from direct sunlight and moisture.',
  },
  {
    question: 'Are the products shown on this storefront available for commercial purchase?',
    answer:
      'This environment is an active technical demonstration of the Aavira platform. Sample products and pricing are shown for demonstration only and checkout is currently disabled.',
  },
  {
    question: 'Can I inquire about bespoke colourways or bridal trousseau styling?',
    answer:
      'Yes. Reach out through our Contact Us concierge form with your preferred silhouette and timeline, and our inquiry log will record your request.',
  },
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="text-center">
        <p className="text-xs tracking-[0.24em] text-[#965B5D] uppercase">
          Client Concierge
        </p>
        <h2 className="mt-2 font-editorial text-3xl font-normal text-[#2C1E18] sm:text-4xl">
          Frequently Asked Questions
        </h2>
      </div>

      <div className="mt-10 divide-y divide-[#E4DACB] border-y border-[#E4DACB]">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.question}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="flex w-full items-center justify-between gap-4 py-5 text-left"
              >
                <span className="font-editorial text-xl text-[#2C1E18]">
                  {item.question}
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#847066] transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {isOpen && (
                <p className="pb-6 pr-8 text-sm leading-relaxed text-[#5E4B42]">
                  {item.answer}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
