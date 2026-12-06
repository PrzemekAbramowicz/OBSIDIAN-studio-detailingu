import { getImage } from 'astro:assets';
import ceramika from '../assets/photos/ceramika.png';
import hero from '../assets/photos/hero.webp';
import heroMobile from '../assets/photos/hero-mobile.webp';
import korekta from '../assets/photos/korekta.png';
import po from '../assets/photos/po.png';
import ppf from '../assets/photos/ppf.png';
import przed from '../assets/photos/przed.png';
import przod from '../assets/photos/przod.webp';
import studio from '../assets/photos/studio.png';
import tyl from '../assets/photos/tyl.webp';
import wnetrze from '../assets/photos/wnetrze.png';

const photos = {
  ceramika,
  hero,
  'hero-mobile': heroMobile,
  korekta,
  po,
  ppf,
  przed,
  przod,
  studio,
  tyl,
  wnetrze,
};

export type PhotoName = keyof typeof photos;

export function getPhoto(photo: PhotoName, width: number) {
  const src = photos[photo];
  const quality = photo === 'przed' ? 84 : photo === 'hero-mobile' ? 78 : 81;
  const scaledHeight = (src.height * width) / src.width;
  // Match the original resize at half-pixel boundaries.
  const height = scaledHeight % 2 === 0.5 ? Math.floor(scaledHeight) : Math.round(scaledHeight);
  return getImage({ src, width, height, format: 'webp', quality });
}

export async function getPhotoSrcSet(photo: PhotoName, widths: number[]) {
  const variants = await Promise.all(
    widths.map(async (width) => `${(await getPhoto(photo, width)).src} ${width}w`),
  );
  return variants.join(', ');
}

export function getSocialPhoto() {
  return getImage({ src: hero, width: 1200, height: 630, fit: 'cover', format: 'jpeg', quality: 87 });
}
