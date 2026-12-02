import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  ChevronDown,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import {
  INITIAL_CATEGORIES,
  INITIAL_COLLECTIONS,
  type NavLinkItem,
} from '../../constants/navigation';
import { isSupabaseConfigured } from '../../lib/supabase';
import { catalogService } from '../../services/catalogService';
import { SearchOverlay } from './SearchOverlay';

interface HeaderProps {
  cartCount?: number;
}

export function Header({ cartCount = 0 }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'collections' | 'categories' | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState<'collections' | 'categories' | null>(null);
  const [categoryLinks, setCategoryLinks] = useState<NavLinkItem[]>(INITIAL_CATEGORIES);
  const [collectionLinks, setCollectionLinks] = useState<NavLinkItem[]>(INITIAL_COLLECTIONS);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;
    Promise.all([
      catalogService.getCategories(),
      catalogService.getCollections(),
    ])
      .then(([cats, cols]) => {
        if (!active) return;
        if (cats.length > 0) {
          setCategoryLinks(
            cats.map((c) => ({ label: c.name, to: `/categories/${c.slug}` }))
          );
        }
        if (cols.length > 0) {
          setCollectionLinks(
            cols.map((c) => ({ label: c.name, to: `/collections/${c.slug}` }))
          );
        }
      })
      .catch(() => {
        // Keep initial links on transient error
      });
    return () => {
      active = false;
    };
  }, []);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-xs tracking-[0.16em] uppercase transition-colors ${
      isActive ? 'text-[#965B5D]' : 'text-[#2C1E18] hover:text-[#965B5D]'
    }`;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#E4DACB] bg-[#FAF7F2]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 -ml-2 text-[#2C1E18] transition-colors hover:text-[#965B5D]"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>

          <nav
            aria-label="Primary left navigation"
            className="hidden items-center gap-7 lg:flex"
          >
            <NavLink to="/" className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/new-arrivals" className={navLinkClass}>
              New Arrivals
            </NavLink>

            <div
              className="relative"
              onMouseEnter={() => setOpenDropdown('collections')}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <button
                type="button"
                onClick={() =>
                  setOpenDropdown(openDropdown === 'collections' ? null : 'collections')
                }
                aria-expanded={openDropdown === 'collections'}
                className="flex items-center gap-1 py-2 text-xs tracking-[0.16em] text-[#2C1E18] uppercase transition-colors hover:text-[#965B5D]"
              >
                Collections
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              {openDropdown === 'collections' && (
                <div className="absolute left-0 top-full w-56 border border-[#E4DACB] bg-[#FAF7F2] py-3 shadow-sm">
                  <Link
                    to="/shop"
                    onClick={() => setOpenDropdown(null)}
                    className="block px-5 py-2 text-xs tracking-[0.12em] text-[#965B5D] uppercase hover:bg-[#F3EDE3]"
                  >
                    All Collections
                  </Link>
                  {collectionLinks.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setOpenDropdown(null)}
                      className="block px-5 py-2 text-sm text-[#2C1E18] transition-colors hover:bg-[#F3EDE3] hover:text-[#965B5D]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div
              className="relative"
              onMouseEnter={() => setOpenDropdown('categories')}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <button
                type="button"
                onClick={() =>
                  setOpenDropdown(openDropdown === 'categories' ? null : 'categories')
                }
                aria-expanded={openDropdown === 'categories'}
                className="flex items-center gap-1 py-2 text-xs tracking-[0.16em] text-[#2C1E18] uppercase transition-colors hover:text-[#965B5D]"
              >
                Categories
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              {openDropdown === 'categories' && (
                <div className="absolute left-0 top-full grid w-[360px] grid-cols-2 border border-[#E4DACB] bg-[#FAF7F2] p-3 shadow-sm">
                  {categoryLinks.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setOpenDropdown(null)}
                      className="px-3 py-2 text-sm text-[#2C1E18] transition-colors hover:bg-[#F3EDE3] hover:text-[#965B5D]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>

          <Link
            to="/"
            className="font-editorial text-2xl font-medium tracking-[0.28em] text-[#2C1E18] uppercase sm:text-3xl"
            aria-label="AAVIRA Home"
          >
            AAVIRA
          </Link>

          <div className="flex items-center gap-6">
            <nav
              aria-label="Primary right navigation"
              className="hidden items-center gap-7 lg:flex"
            >
              <NavLink to="/about" className={navLinkClass}>
                About
              </NavLink>
              <NavLink to="/contact" className={navLinkClass}>
                Contact
              </NavLink>
            </nav>

            <div className="flex items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="p-1.5 text-[#2C1E18] transition-colors hover:text-[#965B5D]"
                aria-label="Search products"
              >
                <Search className="h-[18px] w-[18px]" strokeWidth={1.5} />
              </button>

              <Link
                to="/account"
                className="p-1.5 text-[#2C1E18] transition-colors hover:text-[#965B5D]"
                aria-label="Account"
              >
                <User className="h-[18px] w-[18px]" strokeWidth={1.5} />
              </Link>

              <Link
                to="/cart"
                className="relative p-1.5 text-[#2C1E18] transition-colors hover:text-[#965B5D]"
                aria-label={`Shopping bag with ${cartCount} items`}
              >
                <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.5} />
                <span
                  data-testid="cart-count-badge"
                  className="absolute -right-1 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#2C1E18] px-1 text-[10px] font-medium text-[#FAF7F2]"
                >
                  {cartCount}
                </span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div className="relative flex h-full w-80 max-w-[85vw] flex-col overflow-y-auto border-r border-[#E4DACB] bg-[#FAF7F2] px-6 py-6">
            <div className="mb-8 flex items-center justify-between border-b border-[#E4DACB] pb-4">
              <span className="font-editorial text-xl tracking-[0.26em] text-[#2C1E18] uppercase">
                AAVIRA
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 text-[#2C1E18]"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex flex-col space-y-4">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm tracking-[0.14em] text-[#2C1E18] uppercase"
              >
                Home
              </Link>
              <Link
                to="/new-arrivals"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm tracking-[0.14em] text-[#2C1E18] uppercase"
              >
                New Arrivals
              </Link>

              <div className="border-t border-[#E4DACB] pt-4">
                <button
                  type="button"
                  onClick={() =>
                    setMobileExpanded(
                      mobileExpanded === 'collections' ? null : 'collections'
                    )
                  }
                  aria-expanded={mobileExpanded === 'collections'}
                  className="flex w-full items-center justify-between text-sm tracking-[0.14em] text-[#2C1E18] uppercase"
                >
                  Collections
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      mobileExpanded === 'collections' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {mobileExpanded === 'collections' && (
                  <div className="mt-3 flex flex-col space-y-2.5 pl-3">
                    {collectionLinks.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setMobileMenuOpen(false)}
                        className="text-sm text-[#5E4B42] hover:text-[#965B5D]"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="border-t border-[#E4DACB] pt-4">
                <button
                  type="button"
                  onClick={() =>
                    setMobileExpanded(
                      mobileExpanded === 'categories' ? null : 'categories'
                    )
                  }
                  aria-expanded={mobileExpanded === 'categories'}
                  className="flex w-full items-center justify-between text-sm tracking-[0.14em] text-[#2C1E18] uppercase"
                >
                  Categories
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      mobileExpanded === 'categories' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {mobileExpanded === 'categories' && (
                  <div className="mt-3 grid grid-cols-2 gap-2 pl-3">
                    {categoryLinks.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setMobileMenuOpen(false)}
                        className="text-sm text-[#5E4B42] hover:text-[#965B5D]"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col space-y-4 border-t border-[#E4DACB] pt-4">
                <Link
                  to="/about"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm tracking-[0.14em] text-[#2C1E18] uppercase"
                >
                  About
                </Link>
                <Link
                  to="/contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm tracking-[0.14em] text-[#2C1E18] uppercase"
                >
                  Contact
                </Link>
                <Link
                  to="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm tracking-[0.14em] text-[#2C1E18] uppercase"
                >
                  Account
                </Link>
              </div>
            </nav>
          </div>
          <div
            className="flex-1 bg-[#2C1E18]/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
        </div>
      )}

      <SearchOverlay
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        categories={categoryLinks}
      />
    </>
  );
}
