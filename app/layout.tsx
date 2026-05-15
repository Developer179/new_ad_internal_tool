import type { Metadata } from 'next';
import './globals.css';
import Sidebar from '@/components/Sidebar';

export const metadata: Metadata = {
  title: 'Univest Ad Engine',
  description: 'Product admin panel for managing ads, rules, and targeting',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ display: 'flex', minHeight: '100vh' }}>
        <Sidebar />
        <main style={{ flex: 1, marginLeft: 240, padding: '32px', minHeight: '100vh', background: 'var(--bg-primary)' }}>
          {children}
        </main>
      </body>
    </html>
  );
}
