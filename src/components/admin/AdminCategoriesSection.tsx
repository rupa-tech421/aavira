import { useState, type FormEvent } from 'react';
import { Trash2 } from 'lucide-react';
import { adminService } from '../../services/adminService';
import type { Category } from '../../types/database';
import { slugify } from '../../utils/format';

interface AdminCategoriesSectionProps {
  categories: Category[];
  onRefresh: () => Promise<void>;
}

export function AdminCategoriesSection({
  categories,
  onRefresh,
}: AdminCategoriesSectionProps) {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [displayOrder, setDisplayOrder] = useState('0');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await adminService.createCategory({
        name: name.trim(),
        slug: slug.trim() || slugify(name),
        description: description.trim(),
        image_url: imageUrl.trim(),
        is_active: true,
        display_order: Number(displayOrder) || 0,
      });
      setName('');
      setSlug('');
      setDescription('');
      setImageUrl('');
      setDisplayOrder('0');
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create category.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-editorial text-2xl text-[#2C1E18]">Categories</h2>
        <p className="text-xs text-[#847066]">
          Create and manage garment categories displayed across navigation and storefront.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="border border-[#965B5D]/40 bg-[#965B5D]/10 px-4 py-3 text-xs text-[#965B5D]"
        >
          {error}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="grid grid-cols-1 gap-4 border border-[#E4DACB] bg-[#FAF7F2] p-6 sm:grid-cols-2"
      >
        <div>
          <label className="block text-[11px] tracking-[0.16em] text-[#5E4B42] uppercase">
            Category Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setSlug(slugify(e.target.value));
            }}
            className="mt-1.5 w-full border border-[#E4DACB] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-[11px] tracking-[0.16em] text-[#5E4B42] uppercase">
            Slug *
          </label>
          <input
            type="text"
            required
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="mt-1.5 w-full border border-[#E4DACB] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-[11px] tracking-[0.16em] text-[#5E4B42] uppercase">
            Image URL (optional)
          </label>
          <input
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            className="mt-1.5 w-full border border-[#E4DACB] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-[11px] tracking-[0.16em] text-[#5E4B42] uppercase">
            Display Order
          </label>
          <input
            type="number"
            value={displayOrder}
            onChange={(e) => setDisplayOrder(e.target.value)}
            className="mt-1.5 w-full border border-[#E4DACB] px-3 py-2 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-[11px] tracking-[0.16em] text-[#5E4B42] uppercase">
            Description
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1.5 w-full border border-[#E4DACB] px-3 py-2 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="border border-[#2C1E18] bg-[#2C1E18] px-6 py-2.5 text-xs tracking-[0.18em] text-[#FAF7F2] uppercase hover:bg-[#5E4B42] disabled:opacity-50"
          >
            {saving ? 'Creating...' : 'Create Category'}
          </button>
        </div>
      </form>

      <div className="divide-y divide-[#E4DACB] border border-[#E4DACB] bg-[#FAF7F2]">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
          >
            <div>
              <p className="font-medium text-[#2C1E18]">
                {cat.name}{' '}
                <span className="text-xs font-normal text-[#847066]">
                  /{cat.slug}
                </span>
              </p>
              {cat.description && (
                <p className="mt-0.5 text-xs text-[#5E4B42]">{cat.description}</p>
              )}
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  void adminService
                    .updateCategory(cat.id, { is_active: !cat.is_active })
                    .then(() => onRefresh())
                }
                className={`border px-3 py-1 text-[10px] tracking-[0.14em] uppercase ${
                  cat.is_active
                    ? 'border-[#2C1E18] bg-[#2C1E18] text-[#FAF7F2]'
                    : 'border-[#E4DACB] text-[#847066]'
                }`}
              >
                {cat.is_active ? 'Active' : 'Inactive'}
              </button>
              <button
                type="button"
                aria-label={`Delete ${cat.name}`}
                onClick={() =>
                  void adminService.deleteCategory(cat.id).then(() => onRefresh())
                }
                className="text-[#847066] hover:text-[#965B5D]"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
