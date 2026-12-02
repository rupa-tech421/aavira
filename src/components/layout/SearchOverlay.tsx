import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { INITIAL_CATEGORIES, type NavLinkItem } from '../../constants/navigation';

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  categories?: NavLinkItem[];
}

export function SearchOverlay({
  isOpen,
  onClose,
  categories = INITIAL_CATEGORIES,
}: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    onClose();
    if (trimmed) {
      navigate(`/shop?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/shop');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#2C1E18]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Search Aavira catalog"
    >
      <div className="border-b border-[#E4DACB] bg-[#FAF7F2] px-4 py-8 sm:px-8">
        <div className="mx-auto max-w-4xl">
          <div className="mb-6 flex items-center justify-between">
            <span className="text-xs tracking-[0.22em] text-[#847066] uppercase">
              Search Aavira
            </span>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-[#2C1E18] transition-colors hover:text-[#965B5D]"
              aria-label="Close search"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="relative flex items-center border-b border-[#2C1E18]/30 pb-3">
            <Search className="mr-3 h-5 w-5 text-[#847066]" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search sarees, lehengas, kurta sets, silhouettes..."
              autoFocus
              className="w-full bg-transparent text-base text-[#2C1E18] placeholder:text-[#847066] focus:outline-none sm:text-lg"
            />
            <button
              type="submit"
              className="ml-4 shrink-0 border border-[#2C1E18] px-5 py-2 text-xs tracking-[0.18em] text-[#2C1E18] uppercase transition-colors hover:bg-[#2C1E18] hover:text-[#FAF7F2]"
            >
              Search
            </button>
          </form>

          <div className="mt-6">
            <p className="mb-3 text-[11px] tracking-[0.18em] text-[#847066] uppercase">
              Popular Categories
            </p>
            <div className="flex flex-wrap gap-2">
              {categories.slice(0, 6).map((cat) => (
                <button
                  key={cat.to}
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate(cat.to);
                  }}
                  className="border border-[#E4DACB] bg-[#F3EDE3]/60 px-3.5 py-1.5 text-xs tracking-wide text-[#5E4B42] transition-colors hover:border-[#2C1E18] hover:text-[#2C1E18]"
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="h-full w-full" onClick={onClose} aria-hidden="true" />
    </div>
  );
}
