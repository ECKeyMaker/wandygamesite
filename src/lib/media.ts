/**
 * Build-time helpers for files in /public.
 *
 * - `asset()` adds a content fingerprint (`?v=…`) so when you replace a file (same name),
 *   browsers and Cloudflare fetch the new one instead of a cached old copy.
 * - `videoSources()` lists only the formats that actually exist, MP4 first:
 *   H.264 MP4 plays everywhere (incl. iPhone), so it is the safest first choice.
 *   A leftover .webm can therefore never shadow a newer .mp4.
 *   The MP4's exact codecs are read from the file and put in its `type`
 *   (e.g. `video/mp4; codecs="avc1.64001f, mp4a.40.2"`). A browser that can show H.264
 *   but can't decode AAC audio (e.g. VS Code's built-in browser) then skips to the
 *   .webm (VP9 + Opus) instead of playing silently.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const PUBLIC_DIR = join(process.cwd(), 'public');
const cache = new Map<string, string | null>();

/** Versioned URL for a file in /public (e.g. "/videos/hero.mp4"), or null if it doesn't exist. */
export function asset(path: string): string | null {
  if (cache.has(path)) return cache.get(path)!;
  const file = join(PUBLIC_DIR, path);
  let url: string | null = null;
  if (existsSync(file)) {
    const hash = createHash('md5').update(readFileSync(file)).digest('hex').slice(0, 10);
    url = `${path}?v=${hash}`;
  }
  cache.set(path, url);
  return url;
}

export type VideoSource = { src: string; type: string };

/** Sources for "<base>.mp4" / "<base>.webm", whichever exist, MP4 first. */
export function videoSources(base: string): VideoSource[] {
  const out: VideoSource[] = [];
  const mp4 = asset(`${base}.mp4`);
  if (mp4) {
    const codecs = mp4Codecs(`${base}.mp4`);
    out.push({ src: mp4, type: codecs ? `video/mp4; codecs="${codecs}"` : 'video/mp4' });
  }
  const webm = asset(`${base}.webm`);
  if (webm) out.push({ src: webm, type: 'video/webm' });
  return out;
}

/**
 * RFC 6381 codec string for an MP4 in /public, read from its `moov` header,
 * e.g. "avc1.64001f, mp4a.40.2" (H.264 High + AAC-LC) or "avc1.64001f" (no audio).
 * Returns null if the file can't be parsed (the source is then listed as plain "video/mp4").
 */
function mp4Codecs(path: string): string | null {
  try {
    const b = readFileSync(join(PUBLIC_DIR, path));
    // Walk top-level boxes to find `moov` (only search there, never in the media data).
    let pos = 0;
    let moov: Buffer | null = null;
    while (pos + 8 <= b.length) {
      let size = b.readUInt32BE(pos);
      const type = b.toString('latin1', pos + 4, pos + 8);
      if (size === 1) size = Number(b.readBigUInt64BE(pos + 8));
      else if (size === 0) size = b.length - pos;
      if (size < 8) break;
      if (type === 'moov') {
        moov = b.subarray(pos, pos + size);
        break;
      }
      pos += size;
    }
    if (!moov) return null;

    const codecs: string[] = [];
    const avcC = moov.indexOf('avcC', 0, 'latin1');
    if (avcC !== -1) {
      const hex = (n: number) => moov![avcC + n].toString(16).padStart(2, '0');
      codecs.push(`avc1.${hex(5)}${hex(6)}${hex(7)}`); // profile, compatibility, level
    } else if (moov.indexOf('hvcC', 0, 'latin1') !== -1) {
      return null; // HEVC strings are complex; fall back to plain "video/mp4"
    }
    if (moov.indexOf('mp4a', 0, 'latin1') !== -1) codecs.push('mp4a.40.2'); // AAC-LC
    return codecs.length ? codecs.join(', ') : null;
  } catch {
    return null;
  }
}

/** Versioned poster image "<base>.jpg", or undefined if there isn't one. */
export function poster(base: string): string | undefined {
  return asset(`${base}.jpg`) ?? undefined;
}

/**
 * Pixel size of a JPEG in /public (read from its header), or null if missing/unreadable.
 * Used to size the trailer's phone frame to the video's exact shape (the poster is a frame of the video).
 */
export function jpegSize(path: string): { width: number; height: number } | null {
  const file = join(PUBLIC_DIR, path);
  if (!existsSync(file)) return null;
  const b = readFileSync(file);
  if (b[0] !== 0xff || b[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < b.length) {
    if (b[i] !== 0xff) return null;
    const marker = b[i + 1];
    const len = b.readUInt16BE(i + 2);
    // SOF0–SOF15 (except DHT/JPG/DAC markers) hold the image size
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) };
    }
    i += 2 + len;
  }
  return null;
}
