
import React from 'react';
import type { Page, User } from '../types';

interface HeaderProps {
  currentPage: Page;
  navigateTo: (page: Page) => void;
  user: User | null;
  onLogout: () => void;
}

const NavLink: React.FC<{
  page: Page;
  currentPage: Page;
  navigateTo: (page: Page) => void;
  children: React.ReactNode;
  isLocked?: boolean;
}> = ({ page, currentPage, navigateTo, children, isLocked }) => {
  const isActive = currentPage === page;
  const linkClasses = `relative px-3 py-2 text-sm font-medium rounded-md transition-colors duration-300 ${
    isActive ? 'text-white' : 'text-gray-400 hover:text-white'
  }`;

  return (
    <button onClick={() => navigateTo(page)} className={linkClasses}>
      {children}
      {isLocked && <LockIcon />}
      {isActive && (
        <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1/2 h-0.5 bg-indigo-500 rounded-full"></span>
      )}
    </button>
  );
};

const LockIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 inline-block ml-1 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
    </svg>
);


const Header: React.FC<HeaderProps> = ({ currentPage, navigateTo, user, onLogout }) => {
  const subscription = user?.subscription || 'free';
  
  return (
    <header className="bg-gray-900/80 backdrop-blur-sm sticky top-0 z-50 shadow-lg shadow-indigo-500/10">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-2 cursor-pointer" onClick={() => navigateTo('dashboard')}>
            <svg className="h-8 w-8 text-indigo-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <span className="text-xl font-bold text-white">Lotto Flow Pulse</span>
          </div>
          <nav className="hidden md:flex items-center space-x-2">
            <div className="flex items-center space-x-2 bg-gray-800/50 p-1 rounded-lg">
                <NavLink page="dashboard" currentPage={currentPage} navigateTo={navigateTo}>Resultados</NavLink>
                <NavLink page="generator" currentPage={currentPage} navigateTo={navigateTo} isLocked={subscription === 'free'}>Gerador IA</NavLink>
                <NavLink page="analysis" currentPage={currentPage} navigateTo={navigateTo} isLocked={subscription === 'free'}>Análises</NavLink>
                <NavLink page="pricing" currentPage={currentPage} navigateTo={navigateTo}>Preços</NavLink>
            </div>
            {user ? (
                 <div className="flex items-center space-x-3 pl-3">
                    <span className="text-sm text-gray-300">{user.email}</span>
                    <button onClick={onLogout} className="px-3 py-2 text-sm font-medium text-gray-400 hover:text-white bg-gray-800/50 rounded-lg">
                        Sair
                    </button>
                 </div>
            ) : (
                <div className="flex items-center space-x-3 pl-3">
                     <button onClick={() => navigateTo('login')} className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors">
                        Login
                    </button>
                </div>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
