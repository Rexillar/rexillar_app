import './globals.css';
import WidgetSyncLifecycle from '@/components/WidgetSyncLifecycle';

export const metadata = {
  title: 'Rexillar HQ — Engineering operations infrastructure',
  description: 'Coordinate issues, decisions and releases in one workspace connected to GitHub.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#101214',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" type="image/png" sizes="512x512" href="/Rexillar-R-Monogram.png?v=2" />
        <link rel="apple-touch-icon" sizes="512x512" href="/Rexillar-R-Monogram.png?v=2" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      </head>
      <body>
        <WidgetSyncLifecycle />
        {children}
      </body>
    </html>
  );
}
