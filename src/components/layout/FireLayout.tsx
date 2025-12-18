import { ReactNode } from 'react';
import FireSidebar from './FireSidebar';
import Header from './Header';

interface FireLayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
}

export default function FireLayout({ children, title, subtitle }: FireLayoutProps) {
  return (
    <div className="min-h-screen bg-[#1a1a1a]">
      <FireSidebar />
      <div className="ml-64 transition-all duration-300">
        <Header title={title} subtitle={subtitle} accentColor="red" />
        <main className="p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
