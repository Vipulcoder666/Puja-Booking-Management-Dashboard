import type { Metadata } from 'next';
import './globals.css';
import { ToastProvider } from '@/components/ui/ToastContext';
import { AuthProvider } from '@/components/ui/AuthContext';

export const metadata: Metadata = {
  title: 'Aaradhya Setu | Puja Booking Management Dashboard',
  description: 'Admin dashboard for managing Vedic Puja bookings, devotees, and temple rituals.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased bg-ivory-100 text-espresso-900">
        <ToastProvider>
          <AuthProvider>{children}</AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
