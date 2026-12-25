/**
 * Responsive sources for article cover images.
 *
 * The posts in Supabase point at full-size originals: up to 2 MB of PNG for a
 * card that is 380 px wide. The stored URL is left alone (it is still what
 * og:image and the admin use); this only picks a smaller file to display.
 *
 *   Supabase Storage  the image transformation endpoint, resized on request
 *   LOCAL_COVERS      18 older covers on an external CDN that cannot resize;
 *                     WebP copies live in public/blog/covers/
 *   anything else     the original URL, unchanged
 */
const STORAGE_OBJECT = "/storage/v1/object/public/";
const STORAGE_RENDER = "/storage/v1/render/image/public/";
const WIDTHS = [480, 720, 1200];
const LOCAL_WIDTHS = [720, 1200];

const LOCAL_COVERS = new Set([
  "hf_20260708_002029_0b36d50f-2742-4501-ad72-985a5fa56b49",
  "hf_20260708_061355_f6bab65f-2ada-44cc-b99c-726af55bfd82",
  "hf_20260709_224415_cf6f6b56-30e6-4d65-9a83-abb54e07bc09",
  "hf_20260710_000736_9ac0db13-c195-4cbe-9506-3ef063348459",
  "hf_20260710_050536_cc1c9132-1a49-423e-87b2-29b498ebf08b",
  "hf_20260710_100744_d8ae6639-2d66-43fa-a57b-715c97fa4c22",
  "hf_20260710_150644_644d7743-0dd2-40b9-a980-e5ddb8915946",
  "hf_20260710_200704_6cedb7d8-4907-4901-8885-b717defaddf7",
  "hf_20260711_000601_e35f9e7c-8089-4cc0-9b65-b1bdba37ca94",
  "hf_20260711_061434_5b213584-4f13-4094-a236-d47efe7303c0",
  "hf_20260711_100612_6b092e0b-68fd-4d82-80a7-fbad5e3e2d27",
  "hf_20260711_120340_4ee5ab64-a8bc-4259-9f49-7f040e45f220",
  "hf_20260711_184933_3140fc79-6e4a-4e6f-9ae6-0e4a7272d792",
  "hf_20260711_200531_1c7fc4f6-7a1f-4471-b4ef-a9e84462935a",
  "hf_20260712_000606_e12017b3-b3b5-40e8-9c44-1aba65b771b6",
  "hf_20260716_101057_27da4dc4-eec4-4c20-b2c6-83d65285ac10",
  "hf_20260716_150844_465b68cf-2c48-4ff0-a093-e5bb8b87ebe6",
  "hf_20260716_200601_ed3ce906-2902-451d-9e1f-09b3995830a8",
]);

export function coverImage(url: string): { src: string; srcSet?: string } {
  const file = url.slice(url.lastIndexOf("/") + 1).replace(/\.png$/, "");
  if (LOCAL_COVERS.has(file)) {
    const at = (w: number) => `/blog/covers/${file}-${w}.webp`;
    return { src: at(720), srcSet: LOCAL_WIDTHS.map((w) => `${at(w)} ${w}w`).join(", ") };
  }
  if (url.includes(`.supabase.co${STORAGE_OBJECT}`)) {
    const base = url.replace(STORAGE_OBJECT, STORAGE_RENDER);
    const at = (w: number) => `${base}?width=${w}&quality=70`;
    return { src: at(720), srcSet: WIDTHS.map((w) => `${at(w)} ${w}w`).join(", ") };
  }
  return { src: url };
}
