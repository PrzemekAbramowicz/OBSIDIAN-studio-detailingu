export const site = {
  name: 'OBSIDIAN Detailing Studio',
  title: 'OBSIDIAN Detailing Studio — detailing samochodowy w Warszawie',
  description:
    'OBSIDIAN Detailing Studio. Korekta lakieru, powłoki ceramiczne, folia PPF i detailing wnętrza. Projekt demonstracyjny fikcyjnego studia w Warszawie.',
  socialDescription: 'Perfekcja. W każdym detalu. Projekt demonstracyjny studia detailingu premium.',
  tagline: 'Perfekcja. W każdym detalu.',
  socialImageAlt: 'Czarne Porsche w studiu OBSIDIAN',
  lang: 'pl',
  locale: 'pl_PL',
};

export const navigation = [
  { href: '#studio', label: 'O nas' },
  { href: '#uslugi', label: 'Usługi' },
  { href: '#realizacje', label: 'Realizacje' },
  { href: '#proces', label: 'Proces' },
  { href: '#faq', label: 'FAQ' },
  { href: '#kontakt', label: 'Kontakt' },
];

export function publicAsset(path: string) {
  return `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path}`;
}
