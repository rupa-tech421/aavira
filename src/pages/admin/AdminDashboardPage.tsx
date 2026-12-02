import { useCallback, useEffect, useState } from 'react';
import {
  FolderTree,
  Layers,
  LayoutDashboard,
  Mail,
  Package,
  ShoppingCart,
  Users,
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import type {
  Category,
  Collection,
  ContactMessage,
  Product,
} from '../../types/database';
import { AdminProductsSection } from '../../components/admin/AdminProductsSection';
import { AdminCategoriesSection } from '../../components/admin/AdminCategoriesSection';
import { AdminCollectionsSection } from '../../components/admin/AdminCollectionsSection';
import { AdminMessagesSection } from '../../components/admin/AdminMessagesSection';

type AdminTab =
  | 'overview'
  | 'products'
  | 'categories'
  | 'collections'
  | 'orders'
  | 'customers'
  | 'messages';

const NAV_ITEMS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'categories', label: 'Categories', icon: FolderTree },
  { id: 'collections', label: 'Collections', icon: Layers },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'messages', label: 'Contact Messages', icon: Mail },
];

export function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [stats, setStats] = useState({
    totalProducts: 0,
    publishedProducts: 0,
    activeCategories: 0,
    totalCollections: 0,
    unreadMessages: 0,
    totalMessages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setError(null);
    try {
      const [overview, prods, cats, cols, msgs] = await Promise.all([
        adminService.getOverviewStats(),
        adminService.listAllProducts(),
        adminService.listAllCategories(),
        adminService.listAllCollections(),
        adminService.listContactMessages(),
      ]);
      setStats(overview);
      setProducts(prods);
      setCategories(cats);
      setCollections(cols);
      setMessages(msgs);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load administrator data.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-[#E4DACB] pb-6">
        <p className="text-xs tracking-[0.24em] text-[#965B5D] uppercase">
          Protected Atelier Console
        </p>
        <h1 className="mt-2 font-editorial text-4xl font-normal text-[#2C1E18]">
          Aavira Admin Dashboard
        </h1>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 border border-[#965B5D]/40 bg-[#965B5D]/10 px-4 py-3 text-xs text-[#965B5D]"
        >
          {error}
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav
            aria-label="Admin navigation"
            className="flex flex-col border border-[#E4DACB] bg-[#FAF7F2]"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-3 border-b border-[#E4DACB] px-5 py-3.5 text-left text-xs tracking-[0.14em] uppercase transition-colors last:border-b-0 ${
                    isActive
                      ? 'bg-[#2C1E18] text-[#FAF7F2]'
                      : 'text-[#5E4B42] hover:bg-[#F3EDE3] hover:text-[#2C1E18]'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.id === 'messages' && stats.unreadMessages > 0 && (
                    <span className="ml-auto bg-[#965B5D] px-1.5 py-0.5 text-[10px] text-[#FAF7F2]">
                      {stats.unreadMessages}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        <div className="lg:col-span-9">
          {loading ? (
            <div className="border border-[#E4DACB] bg-[#FAF7F2] p-12 text-center text-xs tracking-[0.18em] text-[#847066] uppercase">
              Loading administrator workspace...
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <div className="space-y-8">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="border border-[#E4DACB] bg-[#FAF7F2] p-5">
                      <p className="text-[11px] tracking-[0.16em] text-[#847066] uppercase">
                        Products
                      </p>
                      <p className="mt-2 font-editorial text-3xl text-[#2C1E18]">
                        {stats.totalProducts}
                      </p>
                      <p className="mt-1 text-xs text-[#5E4B42]">
                        {stats.publishedProducts} published
                      </p>
                    </div>
                    <div className="border border-[#E4DACB] bg-[#FAF7F2] p-5">
                      <p className="text-[11px] tracking-[0.16em] text-[#847066] uppercase">
                        Active Categories
                      </p>
                      <p className="mt-2 font-editorial text-3xl text-[#2C1E18]">
                        {stats.activeCategories}
                      </p>
                    </div>
                    <div className="border border-[#E4DACB] bg-[#FAF7F2] p-5">
                      <p className="text-[11px] tracking-[0.16em] text-[#847066] uppercase">
                        Collections
                      </p>
                      <p className="mt-2 font-editorial text-3xl text-[#2C1E18]">
                        {stats.totalCollections}
                      </p>
                    </div>
                    <div className="border border-[#E4DACB] bg-[#FAF7F2] p-5">
                      <p className="text-[11px] tracking-[0.16em] text-[#847066] uppercase">
                        Contact Inquiries
                      </p>
                      <p className="mt-2 font-editorial text-3xl text-[#2C1E18]">
                        {stats.totalMessages}
                      </p>
                      <p className="mt-1 text-xs text-[#965B5D]">
                        {stats.unreadMessages} unread
                      </p>
                    </div>
                  </div>

                  <div className="border border-[#E4DACB] bg-[#F3EDE3]/70 p-6 text-sm text-[#5E4B42]">
                    All catalog writes, image uploads, and inquiry reads run directly
                    through Supabase and are gated by PostgreSQL Row Level Security
                    policies checking <code className="bg-[#FAF7F2] px-1">public.is_admin()</code>.
                  </div>
                </div>
              )}

              {activeTab === 'products' && (
                <AdminProductsSection
                  products={products}
                  categories={categories}
                  collections={collections}
                  onRefresh={loadAll}
                />
              )}

              {activeTab === 'categories' && (
                <AdminCategoriesSection
                  categories={categories}
                  onRefresh={loadAll}
                />
              )}

              {activeTab === 'collections' && (
                <AdminCollectionsSection
                  collections={collections}
                  onRefresh={loadAll}
                />
              )}

              {activeTab === 'orders' && (
                <div className="border border-[#E4DACB] bg-[#FAF7F2] p-10 text-center">
                  <p className="text-xs tracking-[0.2em] text-[#965B5D] uppercase">
                    Milestone 2+
                  </p>
                  <h2 className="mt-2 font-editorial text-3xl text-[#2C1E18]">
                    Orders Management Coming Soon
                  </h2>
                  <p className="mx-auto mt-3 max-w-md text-sm text-[#5E4B42]">
                    Order placement and payment gateway workflows are intentionally
                    deferred to future development phases.
                  </p>
                </div>
              )}

              {activeTab === 'customers' && (
                <div className="border border-[#E4DACB] bg-[#FAF7F2] p-10 text-center">
                  <p className="text-xs tracking-[0.2em] text-[#965B5D] uppercase">
                    Milestone 2+
                  </p>
                  <h2 className="mt-2 font-editorial text-3xl text-[#2C1E18]">
                    Customer Directory Coming Soon
                  </h2>
                  <p className="mx-auto mt-3 max-w-md text-sm text-[#5E4B42]">
                    CRM insights and customer order histories will arrive alongside
                    checkout and automation milestones.
                  </p>
                </div>
              )}

              {activeTab === 'messages' && (
                <AdminMessagesSection
                  messages={messages}
                  onRefresh={loadAll}
                />
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
