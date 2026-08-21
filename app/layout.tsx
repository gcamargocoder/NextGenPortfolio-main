import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { ThemeProvider } from '@/components/theme-provider';
import { Navbar } from '@/components/navbar';
import { MobileBottomNav } from '@/components/mobile-bottom-nav';
import { ParticlesBackground } from '@/components/particles-background';
import { Footer } from '@/components/footer';
import { getPersonalInfo } from '@/lib/config';
import { Toaster } from '@/components/ui/toaster';
import { LoadingAnimation } from '@/components/loading-animation';
import { ScrollIndicator } from '@/components/scroll-indicator';
import { assetPath } from '@/lib/asset-path';

const inter = Inter({ subsets: ['latin'] });

const personalInfo = getPersonalInfo();

export const metadata: Metadata = {
  title: personalInfo.brand,
  description: personalInfo.bio,
  icons: {
    icon: assetPath("/images/favicon.png"),
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className={inter.className} suppressHydrationWarning>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          forcedTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <LoadingAnimation />
          <ParticlesBackground />
          <Navbar />
          <ScrollIndicator />
          <main className="min-h-screen pb-24 md:pb-0">{children}</main>
          <Footer />
          <MobileBottomNav />
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}