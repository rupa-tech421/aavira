export interface PolicyDocument {
  slug: string;
  title: string;
  lastUpdated: string;
  sections: { heading: string; body: string }[];
}

export const POLICIES: Record<string, PolicyDocument> = {
  refund: {
    slug: 'refund',
    title: 'Refund & Exchange Policy',
    lastUpdated: 'Placeholder Draft · Pending Commercial Launch Review',
    sections: [
      {
        heading: '1. Demonstration Policy Notice',
        body: 'This document is an editable placeholder policy provided for Aavira’s pre-launch development milestone. Legal counsel and commercial operations should review and finalize all terms prior to accepting live customer orders.',
      },
      {
        heading: '2. Made-to-Order & Ready Silhouettes',
        body: 'Once live commerce launches, standard ready-to-ship garments in unworn condition with original tags intact will be eligible for exchange or store credit within 7 days of delivery. Custom-tailored or made-to-measure bridal pieces are typically non-refundable except in cases of transit damage or manufacturing defects.',
      },
      {
        heading: '3. Inspection & Processing',
        body: 'Approved refunds will be issued to the original payment method within 7–10 business days following quality verification at the Aavira studio.',
      },
    ],
  },
  shipping: {
    slug: 'shipping',
    title: 'Delivery & Shipping Policy',
    lastUpdated: 'Placeholder Draft · Pending Commercial Launch Review',
    sections: [
      {
        heading: '1. Demonstration Policy Notice',
        body: 'This shipping policy is placeholder text intended to illustrate storefront structure. Actual courier partners, dispatch SLAs, and international duties will be finalized prior to commercial launch.',
      },
      {
        heading: '2. Dispatch Timelines',
        body: 'Ready-to-ship pieces are planned for dispatch within 3–5 business days. Hand-embroidered and made-to-order couture silhouettes typically require 2–4 weeks of atelier crafting prior to insured courier dispatch.',
      },
      {
        heading: '3. Domestic & International Delivery',
        body: 'Complimentary insured shipping within India is planned for orders above ₹15,000. International delivery timelines and destination customs duties will be outlined transparently once checkout is enabled.',
      },
    ],
  },
  terms: {
    slug: 'terms',
    title: 'Terms & Conditions',
    lastUpdated: 'Placeholder Draft · Pending Commercial Launch Review',
    sections: [
      {
        heading: '1. Demonstration Platform Scope',
        body: 'These Terms and Conditions serve as editable placeholder copy for the Aavira demonstration platform. No binding commercial transactions or payment processing occur on this milestone build.',
      },
      {
        heading: '2. Intellectual Property & Original Design',
        body: 'All Aavira brand marks, editorial copy, product specifications, and visual layouts on this site are original demonstration materials. Unauthorized reproduction or scraping is prohibited.',
      },
      {
        heading: '3. Product Representation',
        body: 'Handwoven textiles and natural dyes exhibit subtle variations in texture and tone. Sample prices shown in INR are illustrative only.',
      },
    ],
  },
  privacy: {
    slug: 'privacy',
    title: 'Privacy Policy',
    lastUpdated: 'Placeholder Draft · Pending Commercial Launch Review',
    sections: [
      {
        heading: '1. Placeholder Privacy Notice',
        body: 'This Privacy Policy is editable draft copy prepared for review before commercial launch in accordance with applicable data protection standards.',
      },
      {
        heading: '2. Information Collected',
        body: 'When enabled with Supabase Authentication and database storage, Aavira collects only the account details you provide (name, email, optional phone), saved cart items, newsletter preferences, and direct contact inquiries.',
      },
      {
        heading: '3. Data Protection & Access Controls',
        body: 'User account data and shopping bag records are protected by PostgreSQL Row Level Security so users may access only their own records. Contact inquiries are restricted exclusively to authorized administrators.',
      },
    ],
  },
};
