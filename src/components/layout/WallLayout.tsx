import { ReactNode } from 'react';
import WallSidebar from './WallSidebar';
import Header from './Header';

interface WallLayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
}

export default function WallLayout({ children, title, subtitle }: WallLayoutProps) {
  return (
    <div className="min-h-screen bg-[#1a1a1a]">
      <WallSidebar />
      <div className="ml-64 transition-all duration-300">
        <Header title={title} subtitle={subtitle} />
        <main className="p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
