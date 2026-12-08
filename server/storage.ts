import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { env } from "./env";

/**
 * File storage behind one small interface. `local` (the default) writes to STORAGE_LOCAL_DIR and
 * the files are served by the /files/$ route; `s3` targets any S3-compatible bucket and is ready
 * for production but unused until configured.
 */
export interface StorageAdapter {
  put(key: string, body: Buffer, contentType: string): Promise<void>;
  get(key: string): Promise<{ body: Buffer; contentType: string } | null>;
  remove(key: string): Promise<void>;
}

const types: Record<string, string> = {
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".mp3": "audio/mpeg",
  ".m4a": "audio/mp4",
  ".ogg": "audio/ogg",
  ".wav": "audio/wav",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".pdf": "application/pdf",
};

/** Keys are generated here only: a UUID and a known extension, so no path tricks are possible. */
export function safeKey(key: string): string {
  if (!/^(public|private)\/[a-f0-9-]{36}(-sm)?\.[a-z0-9]{2,4}$/.test(key)) {
    throw new Error("Invalid storage key");
  }
  return key;
}

export function localAdapter(dir = env().STORAGE_LOCAL_DIR): StorageAdapter {
  const root = path.resolve(dir);
  const file = (key: string) => path.join(root, ...safeKey(key).split("/"));
  return {
    async put(key, body) {
      const target = file(key);
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, body);
    },
    async get(key) {
      const target = file(key);
      try {
        await stat(target);
      } catch {
        return null;
      }
      return {
        body: await readFile(target),
        contentType: types[path.extname(target)] ?? "application/octet-stream",
      };
    },
    async remove(key) {
      await rm(file(key), { force: true });
    },
  };
}

/** S3-compatible (AWS S3, Cloudflare R2, Backblaze B2, MinIO …), signed with aws4fetch. */
export function s3Adapter(): StorageAdapter {
  const e = env();
  if (!e.STORAGE_S3_ENDPOINT || !e.STORAGE_S3_BUCKET || !e.STORAGE_S3_ACCESS_KEY_ID) {
    throw new Error("STORAGE_DRIVER=s3 needs STORAGE_S3_ENDPOINT, _BUCKET and the access keys.");
  }
  const base = `${e.STORAGE_S3_ENDPOINT.replace(/\/$/, "")}/${e.STORAGE_S3_BUCKET}`;
  const client = import("aws4fetch").then(
    ({ AwsClient }) =>
      new AwsClient({
        accessKeyId: e.STORAGE_S3_ACCESS_KEY_ID ?? "",
        secretAccessKey: e.STORAGE_S3_SECRET_ACCESS_KEY ?? "",
        region: e.STORAGE_S3_REGION,
        service: "s3",
      }),
  );
  return {
    async put(key, body, contentType) {
      const res = await (
        await client
      ).fetch(`${base}/${safeKey(key)}`, {
        method: "PUT",
        body: new Uint8Array(body),
        headers: { "content-type": contentType },
      });
      if (!res.ok) throw new Error(`S3 upload failed: ${res.status}`);
    },
    async get(key) {
      const res = await (await client).fetch(`${base}/${safeKey(key)}`);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`S3 read failed: ${res.status}`);
      return {
        body: Buffer.from(await res.arrayBuffer()),
        contentType: res.headers.get("content-type") ?? "application/octet-stream",
      };
    },
    async remove(key) {
      await (await client).fetch(`${base}/${safeKey(key)}`, { method: "DELETE" });
    },
  };
}

let adapter: StorageAdapter | undefined;
export function storage(): StorageAdapter {
  adapter ??= env().STORAGE_DRIVER === "s3" ? s3Adapter() : localAdapter();
  return adapter;
}
export function setStorage(next: StorageAdapter) {
  adapter = next;
}

/* -------------------------------------------------------------------------- upload pipeline */

export type UploadKind = "image" | "audio" | "video" | "document";

export class UploadError extends Error {
  readonly status = 400;
}

/** Identify a file from its first bytes. The browser's declared type is never trusted. */
export function sniff(buf: Buffer): { kind: UploadKind; ext: string; mime: string } | null {
  const hex = buf.subarray(0, 16).toString("hex");
  const ascii = buf.subarray(0, 16).toString("latin1");
  if (hex.startsWith("ffd8ff")) return { kind: "image", ext: ".jpg", mime: "image/jpeg" };
  if (hex.startsWith("89504e47")) return { kind: "image", ext: ".png", mime: "image/png" };
  if (ascii.startsWith("RIFF") && ascii.slice(8, 12) === "WEBP")
    return { kind: "image", ext: ".webp", mime: "image/webp" };
  if (ascii.startsWith("GIF8")) return { kind: "image", ext: ".gif", mime: "image/gif" };
  if (ascii.slice(4, 12) === "ftypavif" || ascii.slice(4, 12) === "ftypheic")
    return { kind: "image", ext: ".avif", mime: "image/avif" };
  if (ascii.startsWith("RIFF") && ascii.slice(8, 12) === "WAVE")
    return { kind: "audio", ext: ".wav", mime: "audio/wav" };
  if (
    ascii.startsWith("ID3") ||
    hex.startsWith("fffb") ||
    hex.startsWith("fff3") ||
    hex.startsWith("fff2")
  )
    return { kind: "audio", ext: ".mp3", mime: "audio/mpeg" };
  if (ascii.startsWith("OggS")) return { kind: "audio", ext: ".ogg", mime: "audio/ogg" };
  if (ascii.slice(4, 8) === "ftyp") {
    const brand = ascii.slice(8, 12);
    if (brand.startsWith("M4A")) return { kind: "audio", ext: ".m4a", mime: "audio/mp4" };
    return { kind: "video", ext: ".mp4", mime: "video/mp4" };
  }
  if (hex.startsWith("1a45dfa3")) return { kind: "video", ext: ".webm", mime: "video/webm" };
  if (ascii.startsWith("%PDF-")) return { kind: "document", ext: ".pdf", mime: "application/pdf" };
  return null;
}

export function maxBytes(kind: UploadKind): number {
  const e = env();
  const mb = {
    image: e.STORAGE_MAX_IMAGE_MB,
    audio: e.STORAGE_MAX_AUDIO_MB,
    video: e.STORAGE_MAX_VIDEO_MB,
    document: e.STORAGE_MAX_DOC_MB,
  }[kind];
  return mb * 1024 * 1024;
}

export interface StoredFile {
  kind: UploadKind;
  key: string;
  url: string;
  urlSmall: string | null;
  mime: string;
  bytes: number;
  width: number | null;
  height: number | null;
}

/**
 * Validates, cleans and stores one upload. Images are re-encoded to WebP (1600 and 800 wide), which
 * also drops EXIF and GPS data. Private files get a URL only admins can open.
 */
export async function storeUpload(
  body: Buffer,
  opts: { allow: UploadKind[]; private?: boolean },
): Promise<StoredFile> {
  const found = sniff(body);
  if (!found || !opts.allow.includes(found.kind)) {
    throw new UploadError(
      `This kind of file is not accepted here (${opts.allow.join(", ")} only).`,
    );
  }
  if (body.length > maxBytes(found.kind)) {
    throw new UploadError(
      `That file is too large. The limit for ${found.kind} files is ${Math.round(maxBytes(found.kind) / 1048576)} MB.`,
    );
  }
  const scope = opts.private ? "private" : "public";
  const name = randomUUID();
  const urlOf = (key: string) => `/files/${key}`;

  if (found.kind === "image") {
    const sharp = (await import("sharp")).default;
    let large: Buffer;
    let small: Buffer;
    let width: number;
    let height: number;
    try {
      // rotate() applies the EXIF orientation; sharp writes no metadata unless asked to.
      const base = sharp(body, { failOn: "error", limitInputPixels: 80_000_000 }).rotate();
      const out = await base
        .clone()
        .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 80 })
        .toBuffer({ resolveWithObject: true });
      large = out.data;
      width = out.info.width;
      height = out.info.height;
      small = await base
        .clone()
        .resize({ width: 800, height: 800, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 78 })
        .toBuffer();
    } catch {
      throw new UploadError("That picture could not be read. Try a JPEG or PNG.");
    }
    const key = `${scope}/${name}.webp`;
    const keySmall = `${scope}/${name}-sm.webp`;
    await storage().put(key, large, "image/webp");
    await storage().put(keySmall, small, "image/webp");
    return {
      kind: "image",
      key,
      url: urlOf(key),
      urlSmall: urlOf(keySmall),
      mime: "image/webp",
      bytes: large.length,
      width,
      height,
    };
  }

  const ext = found.ext;
  const key = `${scope}/${name}${ext}`;
  await storage().put(key, body, found.mime);
  return {
    kind: found.kind,
    key,
    url: urlOf(key),
    urlSmall: null,
    mime: found.mime,
    bytes: body.length,
    width: null,
    height: null,
  };
}
