import { randomUUID } from 'node:crypto';
import { Readable } from 'node:stream';
import { createHash } from 'node:crypto';
import { CLOUDINARY_MAX_VIDEO_BYTES } from '../config/constants.js';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

/** Where a listing's video lives. `upload` streams the bytes through; nothing is stored here. */
export interface VideoStore {
  /** Returns the player link to save on the listing. */
  upload(body: Readable, size: number, title: string): Promise<string>;
}

const BUNNY_API = 'https://video.bunnycdn.com';
const UPLOAD_TIMEOUT_MS = 15 * 60_000;

/** Dev/test stand-in: reads and discards the bytes and returns a link of the right shape. */
class MockVideoStore implements VideoStore {
  async upload(body: Readable) {
    for await (const chunk of body) void chunk;
    return `https://iframe.mediadelivery.net/embed/123456/${randomUUID()}`;
  }
}

class BunnyStore implements VideoStore {
  constructor(
    private key: string,
    private library: string,
  ) {}

  private headers(extra: Record<string, string> = {}) {
    return { AccessKey: this.key, ...extra };
  }

  async upload(body: Readable, size: number, title: string) {
    const created = await fetch(`${BUNNY_API}/library/${this.library}/videos`, {
      method: 'POST',
      headers: this.headers({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ title }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!created.ok) throw new Error(`video provider responded ${created.status} on create`);
    const { guid } = (await created.json()) as { guid?: string };
    if (!guid) throw new Error('video provider returned no video id');

    try {
      const put = await fetch(`${BUNNY_API}/library/${this.library}/videos/${guid}`, {
        method: 'PUT',
        headers: this.headers({
          'Content-Type': 'application/octet-stream',
          'Content-Length': String(size),
        }),
        // Streamed, never buffered: the free host has little memory. `duplex` is required for a stream body.
        body: Readable.toWeb(body) as unknown as BodyInit,
        duplex: 'half',
        signal: AbortSignal.timeout(UPLOAD_TIMEOUT_MS),
      } as RequestInit & { duplex: 'half' });
      if (!put.ok) throw new Error(`video provider responded ${put.status} on upload`);
    } catch (err) {
      // Do not leave an empty video behind in the library.
      await fetch(`${BUNNY_API}/library/${this.library}/videos/${guid}`, {
        method: 'DELETE',
        headers: this.headers(),
        signal: AbortSignal.timeout(15_000),
      }).catch((e) => logger.warn({ err: e }, 'could not remove the failed video'));
      throw err;
    }
    return `https://iframe.mediadelivery.net/embed/${this.library}/${guid}`;
  }
}

/**
 * New videos go to Cloudinary (free plan, no separate account). Returns a plain .mp4 link.
 * shortcut: the file is buffered in memory (max 100 MB, Cloudinary's own limit); move to chunked
 * upload if the API host gets too little memory for that.
 */
class CloudinaryVideoStore implements VideoStore {
  async upload(body: Readable, size: number, title: string) {
    if (size > CLOUDINARY_MAX_VIDEO_BYTES) throw new Error('video is over the 100 MB limit');
    const chunks: Buffer[] = [];
    for await (const chunk of body) chunks.push(chunk as Buffer);
    const params = {
      folder: `${env.CLOUDINARY_FOLDER}/videos`,
      public_id: randomUUID(),
      timestamp: String(Math.floor(Date.now() / 1000)),
    };
    const signature = createHash('sha1')
      .update(
        Object.keys(params)
          .sort()
          .map((k) => `${k}=${params[k as keyof typeof params]}`)
          .join('&') + env.CLOUDINARY_API_SECRET,
      )
      .digest('hex');
    const form = new FormData();
    for (const [k, v] of Object.entries(params)) form.set(k, v);
    form.set('api_key', env.CLOUDINARY_API_KEY as string);
    form.set('signature', signature);
    form.set('file', new Blob(chunks as BlobPart[]), title);
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/video/upload`,
      { method: 'POST', body: form, signal: AbortSignal.timeout(UPLOAD_TIMEOUT_MS) },
    );
    if (!res.ok) throw new Error(`video provider responded ${res.status}`);
    const { secure_url } = (await res.json()) as { secure_url?: string };
    if (!secure_url) throw new Error('video provider returned no url');
    return secure_url.replace(/\.\w+$/, '.mp4'); // Cloudinary converts on delivery
  }
}

let override: VideoStore | undefined;
/** Test seam, same pattern as the image store. */
export const setVideoStore = (s: VideoStore | undefined) => {
  override = s;
};

/** The store to use, or undefined when video upload is not set up (production without a key). */
export function getVideoStore(): VideoStore | undefined {
  if (override) return override;
  if (env.IMAGE_PROVIDER === 'cloudinary') return new CloudinaryVideoStore();
  if (env.BUNNY_API_KEY && env.BUNNY_LIBRARY_ID)
    return new BunnyStore(env.BUNNY_API_KEY, env.BUNNY_LIBRARY_ID);
  return env.NODE_ENV === 'production' ? undefined : new MockVideoStore();
}
