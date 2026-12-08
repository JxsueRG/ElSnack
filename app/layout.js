const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: 'El Snack de Doña Chuy | Desayunos y Snacks',
  description: 'Desayunos, comidas, bebidas y snacks con sabor casero. Pide en mesa o para llevar en El Snack de Doña Chuy.',
  icons: { icon: '/images/logo.png' },
  openGraph: {
    title: 'El Snack de Doña Chuy',
    description: 'Sabor casero, buen ambiente y los mejores desayunos y snacks.',
    images: ['/images/logo.png'],
    locale: 'es_MX',
    type: 'website',
  },
};

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#3F6B4A' };

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=Poppins:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
