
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

function scoreCandidate(
  asset: StorageMediaAsset,
  targetName: string,
  targetSlug: string
): number {
  const normName = normalizeKey(targetName);
  const normSlug = normalizeKey(targetSlug);
  const singularSlug = normSlug.endsWith('s')
    ? normSlug.slice(0, -1)
    : normSlug;

  const folderNorm = normalizeKey(asset.folderKey);
  const fileNorm = asset.normalizedBase;

  const compactSlug = normSlug.replace(/-/g, '');
  const compactName = normName.replace(/-/g, '');
  const compactFolder = folderNorm.replace(/-/g, '');
  const compactFile = fileNorm.replace(/-/g, '');

  let score = 0;

  if (
    folderNorm &&
    (folderNorm === normSlug || folderNorm === normName)
  ) {
    score += 100;
  }

  if (fileNorm === normSlug || fileNorm === normName) {
    score += 90;
  } else if (
    singularSlug.length >= 3 &&
    (fileNorm === singularSlug || folderNorm === singularSlug)
  ) {
    score += 75;
  } else if (
    normSlug.length >= 3 &&
    fileNorm.includes(normSlug)
  ) {
    score += 60;
  } else if (
    normName.length >= 3 &&
    fileNorm.includes(normName)
  ) {
    score += 60;
  } else if (
    singularSlug.length >= 3 &&
    fileNorm.includes(singularSlug)
  ) {
    score += 45;
  } else if (
    compactSlug.length >= 3 &&
    compactFolder === compactSlug
  ) {
    score += 85;
  } else if (
    compactName.length >= 3 &&
    compactFolder === compactName
  ) {
    score += 85;
  } else if (
    compactSlug.length >= 3 &&
    compactFile.includes(compactSlug)
  ) {
    score += 55;
  } else {
    const tokens = normSlug.split('-').filter((t) => t.length >= 3);

    const matchedTokens = tokens.filter(
      (t) => fileNorm.includes(t) || folderNorm.includes(t)
    );

    if (matchedTokens.length > 0) {
      score += matchedTokens.length * 20;
    }
  }

  if (score > 0 && /(primary|main|cover|hero|01|^1$)/i.test(fileNorm)) {
    score += 5;
  }

  return score;
}

async function listFolderAssets(
  rootFolder: 'categories' | 'collections'
): Promise<StorageMediaAsset[]> {
  if (!supabase) return [];

  const storage = supabase.storage.from(AAVIRA_BUCKET);

  const { data: entries, error } = await storage.list(rootFolder, {
    limit: 100,
    sortBy: { column: 'name', order: 'asc' },
  });

  if (error || !entries) {
    console.error(`Failed to list ${rootFolder} images:`, error);
    return [];
  }

  const assets: StorageMediaAsset[] = [];

  for (const entry of entries) {
    if (!entry.name || entry.name === '.emptyFolderPlaceholder') {
      continue;
    }

    if (entry.id && isImageFileName(entry.name)) {
      const path = `${rootFolder}/${entry.name}`;
      const { data } = storage.getPublicUrl(path);

      assets.push({
        name: entry.name,
        path,
        publicUrl: data.publicUrl,
        folderKey: '',
        normalizedBase: normalizeKey(entry.name),
      });

      continue;
    }

    if (!entry.id) {
      const subPrefix = `${rootFolder}/${entry.name}`;

      const { data: subEntries, error: subError } = await storage.list(
        subPrefix,
        {
          limit: 50,
          sortBy: { column: 'name', order: 'asc' },
        }
      );

      if (subError) {
        console.error(`Failed to list ${subPrefix}:`, subError);
        continue;
      }

      for (const sub of subEntries ?? []) {
        if (!sub.name || !isImageFileName(sub.name)) {
          continue;
        }

        const path = `${subPrefix}/${sub.name}`;
        const { data } = storage.getPublicUrl(path);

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

  console.log(`${rootFolder} images found:`, assets.length);

  return assets;
}

export const storageMediaService = {
  async listCategoryAssets(): Promise<StorageMediaAsset[]> {
    return listFolderAssets('categories');
  },

  async listCollectionAssets(): Promise<StorageMediaAsset[]> {
    return listFolderAssets('collections');
  },

  async getCollectionGallery(
    slug: string
  ): Promise<StorageMediaAsset[]> {
    if (!supabase) return [];

    const folderMap: Record<string, string> = {
      'atelier-resort': 'atelier resort',
      'ivory-looms': 'ivorylooms',
      'rosewood-festive': 'rosewoodfestive',
      'udaipur-dusk': 'udaipurdusk',
    };

    const folder = folderMap[slug];

    if (!folder) {
      console.error('Unknown collection slug:', slug);
      return [];
    }

    const storage = supabase.storage.from(AAVIRA_BUCKET);

    const { data: entries, error } = await storage.list(
      `collections/${folder}`,
      {
        limit: 50,
        sortBy: { column: 'name', order: 'asc' },
      }
    );

    if (error || !entries) {
      console.error(`Failed to load ${folder} gallery:`, error);
      return [];
    }

    return entries
      .filter(
        (entry) =>
          entry.name &&
          entry.name !== '.emptyFolderPlaceholder' &&
          isImageFileName(entry.name)
      )
      .map((entry) => {
        const path = `collections/${folder}/${entry.name}`;
        const { data } = storage.getPublicUrl(path);

        return {
          name: entry.name,
          path,
          publicUrl: data.publicUrl,
          folderKey: folder,
          normalizedBase: normalizeKey(entry.name),
        };
      });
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
