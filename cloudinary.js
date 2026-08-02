/* ============================================================
   cloudinary.js — Cloudinary configuration and upload helpers
   ------------------------------------------------------------
   To enable online photo/music hosting:
     1. Create a FREE Cloudinary account at
        https://cloudinary.com (the free "Cloud" plan is enough).
     2. Copy your Cloud Name from the Dashboard.
     3. Create an UNSIGNED upload preset:
          Settings → Upload → Add upload preset
          → set "Signing Mode: Unsigned" → Save.
     4. Paste both values into CLOUDINARY_CONFIG below.
     5. Deploy the site (uploads must run over HTTPS).

   No Firebase Storage is used anymore — every uploaded photo and
   song is permanently hosted on Cloudinary and only its URL is
   stored inside the Firestore document.
   ============================================================ */

const CLOUDINARY_CONFIG = {
  cloudName: "vzsj9hyq",
  uploadPreset: "Friendship_upload",
};

/* True when real Cloudinary credentials have been pasted. */
function isCloudinaryConfigured() {
  return !!(
    CLOUDINARY_CONFIG.cloudName &&
    CLOUDINARY_CONFIG.uploadPreset &&
    !/^YOUR_/.test(CLOUDINARY_CONFIG.cloudName) &&
    !/^YOUR_/.test(CLOUDINARY_CONFIG.uploadPreset)
  );
}

/* Upload a File/Blob to Cloudinary using an unsigned upload preset.
   resourceType is "image" for photos and "auto" for audio/music.
   Returns the permanent HTTPS URL (secure_url). */
async function uploadToCloudinary(blobOrFile, resourceType = "image") {
  if (!isCloudinaryConfigured()) {
    throw new Error("CLOUDINARY_NOT_CONFIGURED");
  }
  const form = new FormData();
  form.append("file", blobOrFile);
  form.append("upload_preset", CLOUDINARY_CONFIG.uploadPreset);

  const endpoint =
    "https://api.cloudinary.com/v1_1/" +
    CLOUDINARY_CONFIG.cloudName +
    "/" +
    resourceType +
    "/upload";

  const resp = await fetch(endpoint, { method: "POST", body: form });
  if (!resp.ok) {
    const detail = await resp.text().catch(() => "");
    console.warn("Cloudinary upload error:", resp.status, detail);
    throw new Error("CLOUDINARY_UPLOAD_FAILED");
  }
  const data = await resp.json();
  if (!data || !data.secure_url) {
    throw new Error("CLOUDINARY_NO_URL");
  }
  return data.secure_url;
}

/* Pick the Cloudinary resource type from a media MIME type. */
function cloudinaryResourceType(mime) {
  if (!mime) return "auto";
  if (mime.startsWith("image/")) return "image";
  if (mime.startsWith("audio/")) return "auto"; // Cloudinary detects audio
  return "auto";
}

/* Convert a data: URL into a Blob (used for media that was saved
   locally before Cloudinary was configured). */
function dataURLToBlob(dataUrl) {
  const match = /^data:([^;,]+)?(;base64)?,(.*)$/.exec(dataUrl);
  if (!match) return null;
  const mime = match[1] || "application/octet-stream";
  const isBase64 = !!match[2];
  const payload = match[3];
  let bytes;
  if (isBase64) {
    const bin = atob(payload);
    bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  } else {
    bytes = new Uint8Array(payload.length);
    for (let i = 0; i < payload.length; i++) bytes[i] = payload.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

/* Turn any local media source (data: or blob:) into a Blob. */
async function makeBlobFromSrc(src) {
  if (/^data:/i.test(src)) {
    const blob = dataURLToBlob(src);
    if (!blob) throw new Error("CLOUDINARY_UPLOAD_FAILED");
    return blob;
  }
  const resp = await fetch(src);
  if (!resp.ok) throw new Error("CLOUDINARY_UPLOAD_FAILED");
  return resp.blob();
}

/* Upload a media reference to Cloudinary and return its URL.
   - http(s) URLs (already hosted on Cloudinary or with the site) pass through.
   - data: / blob: URLs are uploaded to Cloudinary first. */
async function uploadMediaToCloudinary(src, resourceType = "image") {
  if (typeof src === "string" && /^https?:\/\//i.test(src)) return src;
  const blob = await makeBlobFromSrc(src);
  return uploadToCloudinary(blob, resourceType);
}

