import { supabase } from '../lib/supabase';

export const AAVIRA_BUCKET = 'aavira-images';
const IMAGE_EXT_REGEX = /\.(jpe?g|png|webp|avif)$/i;

export interface StorageMediaAsset {
  name: string;
  path: string;
  publicUrl: string;
  folderKey: string;
  normalizedBase: string;
}

function normalizeKey(value: string): string {
  return value
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function isImageFileName(name: string): boolean {
  return IMAGE_EXT_REGEX.test(name) && !name.startsWith('.');
}

function scoreCandidate(asset: StorageMediaAsset, targetName: string, targetSlug: string): number {
  const normName = normalizeKey(targetName);
  const normSlug = normalizeKey(targetSlug);
  const singularSlug = normSlug.endsWith('s') ? normSlug.slice(0, -1) : normSlug;
  const folderNorm = normalizeKey(asset.folderKey);
  const fileNorm = asset.normalizedBase;

  let score = 0;

  // Exact match on subfolder name (e.g. categories/sarees/img1.jpg)
  if (folderNorm && (folderNorm === normSlug || folderNorm === normName)) {
    score += 100;
  }

  // Exact match on file base name (e.g. categories/sarees.jpg)
  if (fileNorm === normSlug || fileNorm === normName) {
    score += 90;
  } else if (
    singularSlug.length >= 3 &&
    (fileNorm === singularSlug || folderNorm === singularSlug)
  ) {
    score += 75;
  } else if (
    (normSlug.length >= 3 && fileNorm.includes(normSlug)) ||
    (normName.length >= 3 && fileNorm.includes(normName))
  ) {
    score += 60;
  } else if (
    singularSlug.length >= 3 &&
    fileNorm.includes(singularSlug)
  ) {
    score += 45;
  } else {
    // Token overlap (e.g. "kurta-sets" vs "kurta_ivory.jpg", "co-ord-sets" vs "coord.jpg")
    const compactFile = fileNorm.replace(/-/g, '');
    const compactSlug = normSlug.replace(/-/g, '');
    if (compactSlug.length >= 3 && compactFile.includes(compactSlug)) {
      score += 55;
    } else {
      const tokens = normSlug.split('-').filter((t) => t.length >= 3);
      const matchedTokens = tokens.filter((t) => fileNorm.includes(t));
      if (matchedTokens.length > 0) {
        score += matchedTokens.length * 20;
      }
    }
  }

  // Prefer primary/cover/hero/1 image when multiple exist for the same category/collection
  if (score > 0 && /(primary|main|cover|hero|01|^1$)/i.test(fileNorm)) {
    score += 5;
  }

  return score;
}

async function listFolderAssets(rootFolder: 'categories' | 'collections'): Promise<StorageMediaAsset[]> {
  if (!supabase) return [];

  const { data: entries, error } = await supabase.storage
    .from(AAVIRA_BUCKET)
    .list(rootFolder, {
      limit: 100,
      sortBy: { column: 'name', order: 'asc' },
    });

  if (error || !entries) return [];

  const assets: StorageMediaAsset[] = [];

  for (const entry of entries) {
    if (!entry.name || entry.name === '.emptyFolderPlaceholder') continue;

    // File directly under categories/ or collections/
    if (entry.id && isImageFileName(entry.name)) {
      const path = `${rootFolder}/${entry.name}`;
      const { data } = supabase.storage.from(AAVIRA_BUCKET).getPublicUrl(path);
      assets.push({
        name: entry.name,
        path,
        publicUrl: data.publicUrl,
        folderKey: '',
        normalizedBase: normalizeKey(entry.name),
      });
      continue;
    }

    // Subfolder (e.g., categories/sarees/...)
    if (!entry.id) {
      const subPrefix = `${rootFolder}/${entry.name}`;
      const { data: subEntries } = await supabase.storage
        .from(AAVIRA_BUCKET)
        .list(subPrefix, {
          limit: 50,
          sortBy: { column: 'name', order: 'asc' },
        });

      for (const sub of subEntries ?? []) {
        if (!sub.name || !isImageFileName(sub.name)) continue;
        const path = `${subPrefix}/${sub.name}`;
        const { data } = supabase.storage.from(AAVIRA_BUCKET).getPublicUrl(path);
        assets.push({
          name: sub.name,
          path,
          publicUrl: data.publicUrl,
          folderKey: entry.name,
          normalizedBase: normalizeKey(sub.name),
        });
      }
    }
  }

  return assets;
}

export const storageMediaService = {
  async listCategoryAssets(): Promise<StorageMediaAsset[]> {
    return listFolderAssets('categories');
  },

  async listCollectionAssets(): Promise<StorageMediaAsset[]> {
    return listFolderAssets('collections');
  },

  pickPrimaryAsset(
    assets: StorageMediaAsset[],
    name: string,
    slug: string
  ): StorageMediaAsset | null {
    let best: StorageMediaAsset | null = null;
    let bestScore = 0;

    for (const asset of assets) {
      const score = scoreCandidate(asset, name, slug);
      if (score > bestScore) {
        bestScore = score;
        best = asset;
      }
    }

    return best;
  },
};
