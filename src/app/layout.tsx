import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/context/ThemeContext';
import { AuthProvider } from '@/context/AuthContext';
import { LanguageProvider } from '@/context/LanguageContext';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: 'NaijaPlant AI — Nigerian Medicinal Plant Identification',
  description: 'AI-powered identification of 15 Nigerian medicinal plants with detailed botanical and traditional medicine information.',
  keywords: ['Nigerian medicinal plants', 'plant identification', 'AI', 'herbal medicine', 'Nigeria'],
  openGraph: {
    title: 'NaijaPlant AI',
    description: 'Identify Nigerian medicinal plants with AI',
    type: 'website'
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <ThemeProvider>
          <AuthProvider>
            <LanguageProvider>
              {children}
              <Toaster
                position="top-right"
                toastOptions={{
                  style: {
                    background: 'rgba(5, 46, 22, 0.9)',
                    color: '#86efac',
                    border: '1px solid rgba(74, 222, 128, 0.2)',
                    backdropFilter: 'blur(16px)',
                    borderRadius: '12px'
                  },
                  success: { iconTheme: { primary: '#4ade80', secondary: '#052e16' } },
                  error: { iconTheme: { primary: '#f87171', secondary: '#052e16' } }
                }}
              />
            </LanguageProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
