/**
 * Import of the dealer's listings from a data file in this folder.
 *
 *   npx tsx scripts/import-listings.ts <media-folder> [data-file.json]
 *
 * Uses whatever database and image store the server's env points at, so on the live server the
 * photos go to Cloudinary. Skips a listing whose title already exists. Videos go to the store the env
 * selects (Cloudinary when it is the image provider). To change one later, edit the listing in the admin panel.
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

async function uploadVideo(dir: string, file: string, title: string) {
  const store = getVideoStore();
  if (!store) throw new Error('Video upload is not set up: set the Cloudinary or Bunny keys');
  const path = join(dir, file);
  return store.upload(createReadStream(path), (await stat(path)).size, title);
}

export async function importListings(photoDir: string, dataFile = 'initial-listings.json') {
  const entries = JSON.parse(
    await readFile(new URL(`./${dataFile}`, import.meta.url), 'utf8'),
  ) as Entry[];
  const photos = (await readdir(photoDir)).filter((f) => IMAGE.test(f)).sort();
  for (const e of entries) {
    const existing = await Property.findOne({ title: e.property.title });
    // An existing listing is left alone, except that a dead Bunny video is replaced by a fresh upload.
    if (existing) {
      if (e.video && existing.videoUrl?.includes('mediadelivery.net')) {
        existing.videoUrl = await uploadVideo(photoDir, e.video, e.property.title);
        await existing.save();
        console.info(`video replaced: ${e.property.title}`);
      } else console.info(`skip (exists): ${e.property.title}`);
      continue;
    }
    const videoUrl = e.video ? await uploadVideo(photoDir, e.video, e.property.title) : undefined;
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
