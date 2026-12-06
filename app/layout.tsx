import './globals.css';
import type { Metadata } from 'next';
import { Toaster } from '@/components/ui/toaster';
import { SiteThemeProvider } from '@/features/website/components/site-theme-provider';
import { fetchSiteSettings } from '@/features/website/site-settings';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await fetchSiteSettings();
  const images = settings.seo.openGraphImage ? [settings.seo.openGraphImage] : undefined;

  return {
    title: settings.seo.siteTitle,
    description: settings.seo.metaDescription,
    openGraph: {
      title: settings.seo.siteTitle,
      description: settings.seo.metaDescription,
      images,
    },
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Every font the admin can pick in Site Customization, so any choice renders. */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Inter:wght@400;500;600;700&family=Lora:wght@500;600;700&family=Montserrat:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&family=Source+Sans+3:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="font-sans" suppressHydrationWarning>
        <SiteThemeProvider>{children}</SiteThemeProvider>
        <Toaster />
      </body>
    </html>
  );
}
