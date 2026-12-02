import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Plus, Trash2, Upload } from 'lucide-react';
import { adminService } from '../../services/adminService';
import type { Category, Collection, Product } from '../../types/database';
import { formatINR, slugify } from '../../utils/format';

interface AdminProductsSectionProps {
  products: Product[];
  categories: Category[];
  collections: Collection[];
  onRefresh: () => Promise<void>;
}

const EMPTY_FORM = {
  name: '',
  slug: '',
  description: '',
  price_inr: '',
  sale_price_inr: '',
  category_id: '',
  collection_id: '',
  sku: '',
  stock_quantity: '10',
  is_featured: false,
  is_new_arrival: true,
  is_published: false,
};

export function AdminProductsSection({
  products,
  categories,
  collections,
  onRefresh,
}: AdminProductsSectionProps) {
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [variantForm, setVariantForm] = useState({
    size: 'M',
    colour: 'Warm Ivory',
    colour_hex: '#F3EDE3',
    stock_quantity: '5',
    sku: '',
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const openNewForm = () => {
    setEditingProduct(null);
    setForm(EMPTY_FORM);
    setPendingFiles([]);
    setPreviewUrls([]);
    setError(null);
    setNotice(null);
    setFormOpen(true);
  };

  const openEditForm = (product: Product) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      slug: product.slug,
      description: product.description ?? '',
      price_inr: String(product.price_inr),
      sale_price_inr:
        product.sale_price_inr !== null ? String(product.sale_price_inr) : '',
      category_id: product.category_id ?? '',
      collection_id: product.collection_id ?? '',
      sku: product.sku,
      stock_quantity: String(product.stock_quantity),
      is_featured: product.is_featured,
      is_new_arrival: product.is_new_arrival,
      is_published: product.is_published,
    });
    setPendingFiles([]);
    setPreviewUrls([]);
    setError(null);
    setNotice(null);
    setFormOpen(true);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const chosen = Array.from(e.target.files ?? []);
    if (chosen.length === 0) return;
    try {
      chosen.forEach((f) => adminService.validateImageFile(f));
      setPendingFiles((prev) => [...prev, ...chosen]);
      setPreviewUrls((prev) => [
        ...prev,
        ...chosen.map((f) => URL.createObjectURL(f)),
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid image file.');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const priceNum = Number(form.price_inr);
    const saleNum = form.sale_price_inr.trim()
      ? Number(form.sale_price_inr)
      : null;
    const stockNum = Number(form.stock_quantity);

    if (Number.isNaN(priceNum) || priceNum < 0) {
      setError('Enter a valid INR price.');
      return;
    }
    if (saleNum !== null && (Number.isNaN(saleNum) || saleNum > priceNum)) {
      setError('Sale price must be less than or equal to original price.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        slug: (form.slug.trim() || slugify(form.name)),
        description: form.description.trim(),
        price_inr: priceNum,
        sale_price_inr: saleNum,
        category_id: form.category_id || null,
        collection_id: form.collection_id || null,
        sku: form.sku.trim(),
        stock_quantity: Math.max(0, Math.floor(stockNum || 0)),
        is_featured: form.is_featured,
        is_new_arrival: form.is_new_arrival,
        is_published: form.is_published,
      };

      let savedProduct: Product;
      if (editingProduct) {
        savedProduct = await adminService.updateProduct(editingProduct.id, payload);
      } else {
        savedProduct = await adminService.createProduct(payload);
      }

      if (pendingFiles.length > 0) {
        await adminService.uploadProductImages(
          savedProduct.id,
          pendingFiles,
          editingProduct?.images?.length ?? 0
        );
      }

      await onRefresh();
      setNotice(
        editingProduct
          ? 'Product updated successfully.'
          : 'Product created successfully.'
      );
      setPendingFiles([]);
      setPreviewUrls([]);
      setFormOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (product: Product) => {
    setError(null);
    try {
      await adminService.updateProduct(product.id, {
        is_published: !product.is_published,
      });
      await onRefresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to update publication status.'
      );
    }
  };

  const handleQuickStockChange = async (product: Product, nextStock: number) => {
    setError(null);
    try {
      await adminService.updateProduct(product.id, {
        stock_quantity: Math.max(0, nextStock),
      });
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update stock.');
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    setError(null);
    try {
      await adminService.deleteProduct(product.id);
      await onRefresh();
      if (editingProduct?.id === product.id) {
        setFormOpen(false);
        setEditingProduct(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete product.');
    }
  };

  const handleAddVariant = async () => {
    if (!editingProduct) return;
    setError(null);
    try {
      await adminService.upsertProductVariant(editingProduct.id, {
        size: variantForm.size,
        colour: variantForm.colour,
        colour_hex: variantForm.colour_hex,
        stock_quantity: Math.max(0, Number(variantForm.stock_quantity) || 0),
        sku: variantForm.sku,
      });
      await onRefresh();
      setNotice('Variant saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save variant.');
    }
  };

  const currentEditedProduct = editingProduct
    ? products.find((p) => p.id === editingProduct.id) ?? editingProduct
    : null;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-editorial text-2xl text-[#2C1E18]">Products</h2>
          <p className="text-xs text-[#847066]">
            Manage garments, INR pricing, sizes &amp; colours, stock, and Storage images.
          </p>
        </div>
        <button
          type="button"
          onClick={openNewForm}
          className="inline-flex items-center gap-2 border border-[#2C1E18] bg-[#2C1E18] px-5 py-2.5 text-xs tracking-[0.16em] text-[#FAF7F2] uppercase hover:bg-[#5E4B42]"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          New Product
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 border border-[#965B5D]/40 bg-[#965B5D]/10 px-4 py-3 text-xs text-[#965B5D]"
        >
          {error}
        </div>
      )}
      {notice && (
        <div
          role="status"
          className="mt-4 border border-[#C9AD88] bg-[#F3EDE3] px-4 py-3 text-xs text-[#2C1E18]"
        >
          {notice}
        </div>
      )}

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="mt-6 space-y-6 border border-[#E4DACB] bg-[#FAF7F2] p-6"
        >
          <div className="flex items-center justify-between border-b border-[#E4DACB] pb-3">
            <h3 className="font-editorial text-xl text-[#2C1E18]">
              {editingProduct ? `Edit: ${editingProduct.name}` : 'Create Product'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="text-xs text-[#847066] hover:text-[#2C1E18]"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] tracking-[0.16em] text-[#5E4B42] uppercase">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => {
                  const name = e.target.value;
                  setForm((f) => ({
                    ...f,
                    name,
                    slug: editingProduct ? f.slug : slugify(name),
                  }));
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
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="mt-1.5 w-full border border-[#E4DACB] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] tracking-[0.16em] text-[#5E4B42] uppercase">
                Price (INR) *
              </label>
              <input
                type="number"
                required
                min="0"
                step="1"
                value={form.price_inr}
                onChange={(e) => setForm({ ...form, price_inr: e.target.value })}
                className="mt-1.5 w-full border border-[#E4DACB] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] tracking-[0.16em] text-[#5E4B42] uppercase">
                Sale Price (INR, optional)
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={form.sale_price_inr}
                onChange={(e) =>
                  setForm({ ...form, sale_price_inr: e.target.value })
                }
                className="mt-1.5 w-full border border-[#E4DACB] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] tracking-[0.16em] text-[#5E4B42] uppercase">
                Category
              </label>
              <select
                value={form.category_id}
                onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                className="mt-1.5 w-full border border-[#E4DACB] bg-[#FAF7F2] px-3 py-2 text-sm"
              >
                <option value="">Select category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] tracking-[0.16em] text-[#5E4B42] uppercase">
                Collection
              </label>
              <select
                value={form.collection_id}
                onChange={(e) =>
                  setForm({ ...form, collection_id: e.target.value })
                }
                className="mt-1.5 w-full border border-[#E4DACB] bg-[#FAF7F2] px-3 py-2 text-sm"
              >
                <option value="">Select collection</option>
                {collections.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] tracking-[0.16em] text-[#5E4B42] uppercase">
                SKU *
              </label>
              <input
                type="text"
                required
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                className="mt-1.5 w-full border border-[#E4DACB] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] tracking-[0.16em] text-[#5E4B42] uppercase">
                Base Stock Quantity
              </label>
              <input
                type="number"
                min="0"
                value={form.stock_quantity}
                onChange={(e) =>
                  setForm({ ...form, stock_quantity: e.target.value })
                }
                className="mt-1.5 w-full border border-[#E4DACB] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] tracking-[0.16em] text-[#5E4B42] uppercase">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="mt-1.5 w-full border border-[#E4DACB] px-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-6 text-xs text-[#2C1E18]">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) =>
                  setForm({ ...form, is_published: e.target.checked })
                }
              />
              Published (visible to customers)
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) =>
                  setForm({ ...form, is_featured: e.target.checked })
                }
              />
              Featured
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.is_new_arrival}
                onChange={(e) =>
                  setForm({ ...form, is_new_arrival: e.target.checked })
                }
              />
              New Arrival
            </label>
          </div>

          {/* Image Upload & Preview */}
          <div className="border-t border-[#E4DACB] pt-5">
            <p className="text-[11px] tracking-[0.16em] text-[#5E4B42] uppercase">
              Product Images (Supabase Storage: product-images · JPEG/PNG/WebP · Max 5 MB)
            </p>
            <label className="mt-3 inline-flex cursor-pointer items-center gap-2 border border-[#2C1E18] px-4 py-2 text-xs tracking-[0.14em] uppercase hover:bg-[#F3EDE3]">
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Choose Images
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            {previewUrls.length > 0 && (
              <div className="mt-4">
                <p className="mb-2 text-[11px] text-[#847066]">
                  Queued for upload on save:
                </p>
                <div className="flex flex-wrap gap-3">
                  {previewUrls.map((url, idx) => (
                    <img
                      key={url}
                      src={url}
                      alt={`Pending upload preview ${idx + 1}`}
                      className="h-24 w-20 border border-[#E4DACB] object-cover"
                    />
                  ))}
                </div>
              </div>
            )}

            {currentEditedProduct?.images && currentEditedProduct.images.length > 0 && (
              <div className="mt-4">
                <p className="mb-2 text-[11px] text-[#847066]">
                  Uploaded images:
                </p>
                <div className="flex flex-wrap gap-3">
                  {currentEditedProduct.images.map((img) => (
                    <div key={img.id} className="relative border border-[#E4DACB]">
                      <img
                        src={img.public_url}
                        alt={img.alt_text || currentEditedProduct.name}
                        className="h-24 w-20 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          void adminService
                            .deleteProductImage(img)
                            .then(() => onRefresh())
                        }
                        aria-label="Delete image"
                        className="absolute right-1 top-1 bg-[#FAF7F2]/90 p-1 text-[#965B5D] hover:bg-[#FAF7F2]"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Variants Manager when editing */}
          {currentEditedProduct && (
            <div className="border-t border-[#E4DACB] pt-5">
              <p className="text-[11px] tracking-[0.16em] text-[#5E4B42] uppercase">
                Sizes &amp; Colours (Variants)
              </p>

              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-6">
                <input
                  type="text"
                  placeholder="Size (S, M)"
                  value={variantForm.size}
                  onChange={(e) =>
                    setVariantForm({ ...variantForm, size: e.target.value })
                  }
                  className="border border-[#E4DACB] px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  placeholder="Colour"
                  value={variantForm.colour}
                  onChange={(e) =>
                    setVariantForm({ ...variantForm, colour: e.target.value })
                  }
                  className="border border-[#E4DACB] px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  placeholder="#Hex"
                  value={variantForm.colour_hex}
                  onChange={(e) =>
                    setVariantForm({ ...variantForm, colour_hex: e.target.value })
                  }
                  className="border border-[#E4DACB] px-2.5 py-1.5 text-xs"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Stock"
                  value={variantForm.stock_quantity}
                  onChange={(e) =>
                    setVariantForm({
                      ...variantForm,
                      stock_quantity: e.target.value,
                    })
                  }
                  className="border border-[#E4DACB] px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  placeholder="Variant SKU"
                  value={variantForm.sku}
                  onChange={(e) =>
                    setVariantForm({ ...variantForm, sku: e.target.value })
                  }
                  className="border border-[#E4DACB] px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => void handleAddVariant()}
                  className="border border-[#2C1E18] px-3 py-1.5 text-xs uppercase hover:bg-[#2C1E18] hover:text-[#FAF7F2]"
                >
                  Save Variant
                </button>
              </div>

              {currentEditedProduct.variants &&
                currentEditedProduct.variants.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {currentEditedProduct.variants.map((v) => (
                      <span
                        key={v.id}
                        className="inline-flex items-center gap-2 border border-[#E4DACB] bg-[#F3EDE3] px-3 py-1 text-xs"
                      >
                        {v.size} · {v.colour} ({v.stock_quantity})
                        <button
                          type="button"
                          aria-label={`Remove variant ${v.size} ${v.colour}`}
                          onClick={() =>
                            void adminService
                              .deleteProductVariant(v.id)
                              .then(() => onRefresh())
                          }
                          className="text-[#965B5D]"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="border border-[#2C1E18] bg-[#2C1E18] px-7 py-3 text-xs tracking-[0.18em] text-[#FAF7F2] uppercase hover:bg-[#5E4B42] disabled:opacity-50"
          >
            {saving
              ? 'Saving Product...'
              : editingProduct
                ? 'Update Product'
                : 'Create Product'}
          </button>
        </form>
      )}

      {/* Products Table */}
      <div className="mt-6 overflow-x-auto border border-[#E4DACB] bg-[#FAF7F2]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E4DACB] bg-[#F3EDE3] text-[11px] tracking-[0.14em] text-[#5E4B42] uppercase">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4DACB]">
            {products.map((product) => (
              <tr key={product.id} className="hover:bg-[#F3EDE3]/40">
                <td className="px-4 py-3">
                  <p className="font-medium text-[#2C1E18]">{product.name}</p>
                  <p className="text-[11px] text-[#847066]">
                    {product.category?.name ?? 'Uncategorized'}
                  </p>
                </td>
                <td className="px-4 py-3 text-[#5E4B42]">{product.sku}</td>
                <td className="px-4 py-3 text-[#2C1E18]">
                  {formatINR(product.price_inr)}
                </td>
                <td className="px-4 py-3">
                  <input
                    type="number"
                    min="0"
                    aria-label={`Stock for ${product.name}`}
                    defaultValue={product.stock_quantity}
                    onBlur={(e) => {
                      const val = Number(e.target.value);
                      if (!Number.isNaN(val) && val !== product.stock_quantity) {
                        void handleQuickStockChange(product, val);
                      }
                    }}
                    className="w-16 border border-[#E4DACB] px-2 py-1 text-xs"
                  />
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => void handleTogglePublish(product)}
                    className={`border px-2.5 py-1 text-[10px] tracking-[0.14em] uppercase ${
                      product.is_published
                        ? 'border-[#2C1E18] bg-[#2C1E18] text-[#FAF7F2]'
                        : 'border-[#E4DACB] bg-[#F3EDE3] text-[#5E4B42]'
                    }`}
                  >
                    {product.is_published ? 'Published' : 'Draft'}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => openEditForm(product)}
                      className="text-[#2C1E18] underline underline-offset-4 hover:text-[#965B5D]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteProduct(product)}
                      aria-label={`Delete ${product.name}`}
                      className="text-[#847066] hover:text-[#965B5D]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-[#847066]">
                  No products found. Create your first product above.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
