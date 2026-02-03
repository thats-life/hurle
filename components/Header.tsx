
import React from 'react';
import { LinkIcon } from './Icons';

const Header: React.FC = () => {
  return (
    <header className="bg-slate-900/70 backdrop-blur-sm shadow-lg sticky top-0 z-10">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3">
            <LinkIcon className="h-8 w-8 text-cyan-400" />
            <h1 className="text-xl sm:text-2xl font-bold text-slate-100 tracking-tight">
              HTML URL Extractor
            </h1>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
