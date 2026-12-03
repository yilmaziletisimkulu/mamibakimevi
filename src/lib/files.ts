import { randomBytes } from "crypto";
import path from "path";
import { getSupabaseAdmin } from "./supabase";

export const PUBLIC_UPLOAD = "photos";    // Supabase Storage bucket adı
export const PRIVATE_UPLOAD = "documents"; // Supabase Storage bucket adı

// Yükleme sınırları — Storage istismarını engellemek için.
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;  // 5 MB — profil fotoğrafı
const MAX_DOC_BYTES = 10 * 1024 * 1024;   // 10 MB — belge
const IMAGE_MIME = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const DOC_MIME = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export async function saveFile(
  file: File,
  destDir: string,
  prefix: string,
): Promise<{ storedPath: string; originalName: string; mimeType: string }> {
  // destDir'den bucket adını belirle
  const bucket = destDir === PUBLIC_UPLOAD || destDir.includes("photos")
    ? "photos"
    : "documents";

  const isImage = bucket === "photos";
  const maxBytes = isImage ? MAX_IMAGE_BYTES : MAX_DOC_BYTES;
  const mime = file.type || "application/octet-stream";
  const allowed = isImage ? IMAGE_MIME : DOC_MIME;

  if (file.size > maxBytes) {
    throw new Error(`Dosya çok büyük (maksimum ${Math.round(maxBytes / (1024 * 1024))} MB).`);
  }
  if (!allowed.includes(mime)) {
    throw new Error(`Desteklenmeyen dosya türü: ${mime}`);
  }

  const ext = path.extname(file.name || "").slice(0, 8) || "";
  const name = `${prefix}-${Date.now()}-${randomBytes(4).toString("hex")}${ext}`;

  const filePath = name;
  const buf = Buffer.from(await file.arrayBuffer());

  const supabaseAdmin = getSupabaseAdmin();
  const { error } = await supabaseAdmin.storage
    .from(bucket)
    .upload(filePath, buf, {
      contentType: file.type || "application/octet-stream",
      upsert: false,
    });

  if (error) throw new Error(`Supabase Storage upload failed: ${error.message}`);

  // Public URL oluştur (photos bucket public olacak)
  const { data } = getSupabaseAdmin().storage.from(bucket).getPublicUrl(filePath);

  return {
    storedPath: data.publicUrl,
    originalName: file.name,
    mimeType: file.type || "application/octet-stream",
  };
}

// storedPath tam bir Supabase public/signed URL olduğu için object anahtarını URL'den çıkarırız.
function extractObjectKey(url: string | null | undefined, bucket: string): string | null {
  if (!url) return null;
  for (const marker of [
    `/storage/v1/object/public/${bucket}/`,
    `/storage/v1/object/sign/${bucket}/`,
  ]) {
    const idx = url.indexOf(marker);
    if (idx !== -1) {
      return decodeURIComponent(url.slice(idx + marker.length).split("?")[0]);
    }
  }
  return null;
}

// Supabase Storage'dan verilen URL'lere karşılık gelen dosyaları siler.
export async function deleteStoredFiles(
  bucket: string,
  urls: (string | null | undefined)[],
): Promise<void> {
  const keys = urls
    .map((u) => extractObjectKey(u, bucket))
    .filter((k): k is string => !!k);
  if (keys.length === 0) return;

  const { error } = await getSupabaseAdmin().storage.from(bucket).remove(keys);
  if (error) throw new Error(`Supabase Storage delete failed: ${error.message}`);
}

export function parseList(value: string | null | undefined): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function ageFromYear(year?: number | null) {
  if (!year) return null;
  return new Date().getFullYear() - year;
}

export function sentenceCase(text: string | null | undefined): string {
  if (!text) return "";
  const trimmed = text.trim();
  if (!trimmed) return "";
  return trimmed[0].toLocaleUpperCase("tr-TR") + trimmed.slice(1);
}
