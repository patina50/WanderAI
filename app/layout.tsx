import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'WanderAI - Smart Travel Planner',
  description: 'Plan trips with automated visa checks, budget tracking, and AI-curated daily itineraries',
  keywords: 'travel planner, AI travel, itinerary generator, trip planning, vacation planner',
  authors: [{ name: 'WanderAI Team' }],
  viewport: 'width=device-width, initial-scale=1, maximum-scale=5',
  themeColor: '#0ea5e9',
  manifest: '/manifest.json',
  icons: {
    icon: '/icons/icon-192x192.png',
    apple: '/icons/icon-192x192.png',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'WanderAI',
  },
  openGraph: {
    type: 'website',
    title: 'WanderAI - Smart Travel Planner',
    description: 'Plan trips with automated visa checks, budget tracking, and AI-curated daily itineraries',
    siteName: 'WanderAI',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'WanderAI - Smart Travel Planner',
    description: 'Plan trips with automated visa checks, budget tracking, and AI-curated daily itineraries',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
