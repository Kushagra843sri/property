/**
 * Import of the dealer's listings from a data file in this folder.
 *
 *   npx tsx scripts/import-listings.ts <media-folder> [data-file.json]
 *
 * Uses whatever database and image store the server's env points at, so on the live server the
 * photos go to Cloudinary. Skips a listing whose title already exists. The Bunny video links in the
 * data are imported as they are; to change one later, edit the listing in the admin panel.
 */
import { createReadStream } from 'node:fs';
import { readFile, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { MAX_IMAGES_PER_PROPERTY } from '../src/config/constants.js';
import { getVideoStore } from '../src/providers/videoStore.js';
import { Property } from '../src/models/property.js';
import { addImages } from '../src/modules/admin/propertiesService.js';
import { makeSlug } from '../src/modules/properties/service.js';

interface Entry {
  property: Record<string, unknown> & { title: string };
  photosDir?: boolean;
  /** Sub-folder of the media folder holding this listing's photos (capped at the per-listing image limit). */
  photos?: string;
  /** Video file in the media folder; uploaded to the video host and its player link saved on the listing. */
  video?: string;
}

const IMAGE = /\.(jpe?g|png|webp)$/i;

export async function importListings(photoDir: string, dataFile = 'initial-listings.json') {
  const entries = JSON.parse(
    await readFile(new URL(`./${dataFile}`, import.meta.url), 'utf8'),
  ) as Entry[];
  const photos = (await readdir(photoDir)).filter((f) => IMAGE.test(f)).sort();
  for (const e of entries) {
    if (await Property.exists({ title: e.property.title })) {
      console.info(`skip (exists): ${e.property.title}`);
      continue;
    }
    let videoUrl: string | undefined;
    if (e.video) {
      const store = getVideoStore();
      if (!store)
        throw new Error('Video upload is not set up: set BUNNY_API_KEY and BUNNY_LIBRARY_ID');
      const path = join(photoDir, e.video);
      videoUrl = await store.upload(
        createReadStream(path),
        (await stat(path)).size,
        e.property.title,
      );
    }
    // Straight to the model, not createProperty: that one demands a BHK, and two listings have none yet.
    const created = await Property.create({
      ...e.property,
      slug: makeSlug(e.property.title),
      videoUrl,
    });
    if (e.photos) {
      const dir = join(photoDir, e.photos);
      const names = (await readdir(dir)).filter((f) => IMAGE.test(f)).sort();
      const files = await Promise.all(
        names.slice(0, MAX_IMAGES_PER_PROPERTY).map(async (name) => ({
          originalname: name,
          buffer: await readFile(join(dir, name)),
        })),
      );
      await addImages(String(created._id), files);
    }
    if (e.photosDir && photos.length) {
      const files = await Promise.all(
        photos.map(async (name) => ({
          originalname: name,
          buffer: await readFile(join(photoDir, name)),
        })),
      );
      await addImages(String(created._id), files);
    }
    console.info(`created: ${e.property.title}`);
  }
}

if (process.argv[1]?.endsWith('import-listings.ts')) {
  const dir = process.argv[2];
  if (!dir)
    throw new Error('Usage: tsx scripts/import-listings.ts <media-folder> [data-file.json]');
  const { connectDb } = await import('../src/config/db.js');
  await connectDb();
  await importListings(dir, process.argv[3]);
  process.exit(0);
}
