import { Link } from 'react-router-dom';
import {
  EXPLORE_LINKS,
  INITIAL_CATEGORIES,
  POLICY_LINKS,
} from '../../constants/navigation';

export function Footer() {
  return (
    <footer className="border-t border-[#E4DACB] bg-[#F3EDE3] text-[#2C1E18]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div>
            <Link
              to="/"
              className="font-editorial text-2xl font-medium tracking-[0.26em] uppercase"
            >
              AAVIRA
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#5E4B42]">
              Contemporary Indian women&apos;s fashion crafted with quiet luxury,
              heirloom handloom textures, and sculptural silhouettes.
            </p>
            <p className="mt-4 text-xs tracking-[0.12em] text-[#847066] uppercase">
              Milestone 1 · Demonstration Storefront
            </p>
          </div>

          {/* Categories Column */}
          <div>
            <h3 className="text-xs font-medium tracking-[0.2em] text-[#847066] uppercase">
              Categories
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
              {INITIAL_CATEGORIES.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-[#5E4B42] transition-colors hover:text-[#965B5D]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Explore Column */}
          <div>
            <h3 className="text-xs font-medium tracking-[0.2em] text-[#847066] uppercase">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {EXPLORE_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-[#5E4B42] transition-colors hover:text-[#965B5D]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Policies Column */}
          <div>
            <h3 className="text-xs font-medium tracking-[0.2em] text-[#847066] uppercase">
              Client Care &amp; Policies
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {POLICY_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-[#5E4B42] transition-colors hover:text-[#965B5D]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-[#E4DACB] pt-8 text-xs text-[#847066] sm:flex-row">
          <p>© {new Date().getFullYear()} AAVIRA. Original Fashion House Demonstration.</p>
          <p className="tracking-[0.14em] uppercase">
            Warm Ivory · Handcrafted Silhouettes
          </p>
        </div>
      </div>
    </footer>
  );
}
