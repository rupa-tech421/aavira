import type { ReactNode } from 'react';
import { AnnouncementBar } from './AnnouncementBar';
import { Header } from './Header';
import { Footer } from './Footer';
import { SupabaseNotice } from '../common/SupabaseNotice';
import { useCart } from '../../hooks/useCart';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { itemCount } = useCart();

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F2] text-[#2C1E18]">
      <AnnouncementBar />
      <SupabaseNotice />
      <Header cartCount={itemCount} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
