
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a0a] text-gray-100">
      <header className="border-b border-white/10 p-4 sticky top-0 bg-[#0a0a0a]/80 backdrop-blur-md z-10">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-red-600 rounded-sm rotate-45 flex items-center justify-center">
              <div className="w-4 h-4 bg-white/20 rounded-full"></div>
            </div>
            <h1 className="text-xl font-serif font-bold tracking-tight">CINEMATIC STUDIO</h1>
          </div>
          <nav className="hidden md:flex gap-6 text-sm font-medium text-white/60">
            <a href="#" className="hover:text-white transition-colors">Portraits</a>
            <a href="#" className="hover:text-white transition-colors">Lighting Sets</a>
            <a href="#" className="hover:text-white transition-colors">Archive</a>
          </nav>
        </div>
      </header>
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8">
        {children}
      </main>
      <footer className="p-8 border-t border-white/10 text-center text-sm text-white/30">
        © 2024 Cinematic Portrait Studio | Powered by Gemini
      </footer>
    </div>
  );
};

export default Layout;
