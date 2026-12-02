import { useState, type FormEvent } from 'react';
import { Trash2 } from 'lucide-react';
import { adminService } from '../../services/adminService';
import type { Collection } from '../../types/database';
import { slugify } from '../../utils/format';

interface AdminCollectionsSectionProps {
  collections: Collection[];
  onRefresh: () => Promise<void>;
}

export function AdminCollectionsSection({
  collections,
  onRefresh,
}: AdminCollectionsSectionProps) {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [heroImageUrl, setHeroImageUrl] = useState('');
  const [isFeatured, setIsFeatured] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await adminService.createCollection({
        name: name.trim(),
        slug: slug.trim() || slugify(name),
        description: description.trim(),
        hero_image_url: heroImageUrl.trim(),
        is_active: true,
        is_featured: isFeatured,
        display_order: collections.length + 1,
      });
      setName('');
      setSlug('');
      setDescription('');
      setHeroImageUrl('');
      await onRefresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to create collection.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-editorial text-2xl text-[#2C1E18]">Collections</h2>
        <p className="text-xs text-[#847066]">
          Curate seasonal edits and feature them on the Aavira homepage.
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
            Collection Name *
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
        <div className="sm:col-span-2">
          <label className="block text-[11px] tracking-[0.16em] text-[#5E4B42] uppercase">
            Hero Image URL (optional)
          </label>
          <input
            type="url"
            value={heroImageUrl}
            onChange={(e) => setHeroImageUrl(e.target.value)}
            className="mt-1.5 w-full border border-[#E4DACB] px-3 py-2 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-[11px] tracking-[0.16em] text-[#5E4B42] uppercase">
            Description
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1.5 w-full border border-[#E4DACB] px-3 py-2 text-sm"
          />
        </div>
        <div className="flex items-center justify-between sm:col-span-2">
          <label className="flex items-center gap-2 text-xs text-[#2C1E18]">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
            />
            Feature on homepage
          </label>
          <button
            type="submit"
            disabled={saving}
            className="border border-[#2C1E18] bg-[#2C1E18] px-6 py-2.5 text-xs tracking-[0.18em] text-[#FAF7F2] uppercase hover:bg-[#5E4B42] disabled:opacity-50"
          >
            {saving ? 'Creating...' : 'Create Collection'}
          </button>
        </div>
      </form>

      <div className="divide-y divide-[#E4DACB] border border-[#E4DACB] bg-[#FAF7F2]">
        {collections.map((col) => (
          <div
            key={col.id}
            className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
          >
            <div>
              <p className="font-medium text-[#2C1E18]">
                {col.name}{' '}
                <span className="text-xs font-normal text-[#847066]">
                  /{col.slug}
                </span>
              </p>
              {col.description && (
                <p className="mt-0.5 text-xs text-[#5E4B42]">{col.description}</p>
              )}
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  void adminService
                    .updateCollection(col.id, { is_featured: !col.is_featured })
                    .then(() => onRefresh())
                }
                className={`border px-3 py-1 text-[10px] tracking-[0.14em] uppercase ${
                  col.is_featured
                    ? 'border-[#965B5D] bg-[#965B5D] text-[#FAF7F2]'
                    : 'border-[#E4DACB] text-[#847066]'
                }`}
              >
                {col.is_featured ? 'Featured' : 'Standard'}
              </button>
              <button
                type="button"
                onClick={() =>
                  void adminService
                    .updateCollection(col.id, { is_active: !col.is_active })
                    .then(() => onRefresh())
                }
                className={`border px-3 py-1 text-[10px] tracking-[0.14em] uppercase ${
                  col.is_active
                    ? 'border-[#2C1E18] bg-[#2C1E18] text-[#FAF7F2]'
                    : 'border-[#E4DACB] text-[#847066]'
                }`}
              >
                {col.is_active ? 'Active' : 'Inactive'}
              </button>
              <button
                type="button"
                aria-label={`Delete ${col.name}`}
                onClick={() =>
                  void adminService.deleteCollection(col.id).then(() => onRefresh())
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
