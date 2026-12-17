// Colours sampled from thegoodvibechoir.com (logo, buttons and sunburst background).
export const colors = {
  brand: '#9D3244',
  brandDark: '#7A2534',
  brandSoft: '#F8EAE7',
  background: '#FAFAF9',
  card: 'rgba(251, 248, 241, 0.94)',
  cardSolid: '#FBF8F1',
  text: '#2B2224',
  textMuted: '#6A5F61',
  border: 'rgba(157, 50, 68, 0.12)',
  // Sunburst stripe colours
  coral: '#F59178',
  mustard: '#F8D38A',
  slate: '#75929D',
  mint: '#A9E2DD',
  whatsapp: '#25D366',
  warning: '#8A5A00',
  warningSoft: '#FFF4D6',
};

// Chunky serif for headings and a clean sans for body text, as on the website.
export const fonts = {
  heading: 'Fraunces_700Bold',
  body: 'DMSans_400Regular',
  bodyMedium: 'DMSans_500Medium',
  bodyBold: 'DMSans_700Bold',
};

export const radius = { sm: 10, md: 16, lg: 24, pill: 999 };
export const space = (n: number) => n * 4;
