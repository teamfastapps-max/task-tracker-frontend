import type { Metadata } from 'next';
import './globals.css';
import { StoreProvider } from '@/providers/StoreProvider';
import { AppLayout } from '@/components/layout/AppLayout';

export const metadata: Metadata = {
  title: 'TaskTracker - Engineering Productivity Platform',
  description: 'Authoritative, dark-mode-first productivity platform for high-output engineering teams.',
};

const themeInitScript = `
  (function() {
    try {
      var saved = localStorage.getItem('tasktracker_theme');
      var theme = saved === 'light' ? 'light' : 'dark';
      document.documentElement.classList.remove('dark', 'light');
      document.documentElement.classList.add(theme);
    } catch (e) {}
  })();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="bg-[#080B1A] text-[#F8FAFC] antialiased transition-colors duration-200">
        <StoreProvider>
          <AppLayout>{children}</AppLayout>
        </StoreProvider>
      </body>
    </html>
  );
}
