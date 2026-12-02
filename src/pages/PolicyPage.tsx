import { Link, useParams } from 'react-router-dom';
import { POLICIES } from '../data/policies';

export function PolicyPage() {
  const { policySlug } = useParams<{ policySlug: string }>();
  const policy = policySlug ? POLICIES[policySlug] : undefined;

  if (!policy) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-editorial text-3xl text-[#2C1E18]">Policy Not Found</h1>
        <Link
          to="/"
          className="mt-6 inline-block border border-[#2C1E18] px-6 py-3 text-xs tracking-[0.18em] text-[#2C1E18] uppercase"
        >
          Return Home
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <div className="border-b border-[#E4DACB] pb-6">
        <p className="text-xs tracking-[0.22em] text-[#965B5D] uppercase">
          Client Care &amp; Governance
        </p>
        <h1 className="mt-2 font-editorial text-4xl font-normal text-[#2C1E18]">
          {policy.title}
        </h1>
        <p className="mt-2 text-xs text-[#847066]">{policy.lastUpdated}</p>
      </div>

      <div className="mt-6 border border-[#C9AD88] bg-[#F3EDE3] p-4 text-xs text-[#2C1E18]">
        Editable Placeholder Content: Review and replace with counsel-approved store
        terms before any commercial launch.
      </div>

      <div className="mt-10 space-y-8">
        {policy.sections.map((section) => (
          <div key={section.heading}>
            <h2 className="font-editorial text-2xl text-[#2C1E18]">
              {section.heading}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5E4B42]">
              {section.body}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
