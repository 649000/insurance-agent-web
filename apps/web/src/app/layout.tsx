import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { AppShell } from '@/components/app-shell';
import { AuthProvider } from '@/features/auth/hooks/auth-context';
import { ProfileProvider } from '@/features/profile/hooks/profile-context';
import './globals.css';

const inter = localFont({
  src: './fonts/inter-var.woff2',
  weight: '400 700',
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = localFont({
  src: './fonts/jetbrains-mono-var.woff2',
  weight: '400 500',
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Artificial Insurance Agent',
  description:
    'Know what you are covered for. A calm, cited insurance policy digest for individuals and families in Singapore.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-surface text-text antialiased">
        <AuthProvider>
          <ProfileProvider>
            <AppShell>{children}</AppShell>
          </ProfileProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
