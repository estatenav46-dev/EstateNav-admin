// Resizes photos on Cloudinary instead of through Vercel's /_next/image, which answers
// "402 Payment Required" (broken photos) once the account's monthly image allowance is used up.
// Widths are rounded up to a few steps so Cloudinary makes and caches few copies of each photo.
const WIDTHS = [160, 320, 640, 960, 1280, 1920, 2560];
const UPLOADED = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(v\d+\/.+)$/;

export default function imageLoader({ src, width }) {
  const match = UPLOADED.exec(src);
  // Files in /public, SVGs and photos on other hosts are served as they are.
  if (!match || /\.svg(\?|$)/i.test(src)) return src;
  const w = WIDTHS.find((step) => step >= width) ?? WIDTHS[WIDTHS.length - 1];
  return `${match[1]}f_auto,q_auto,c_limit,w_${w}/${match[2]}`;
}
