import React from 'react';
import { Page } from '../types';
import { MoonIcon, SunIcon } from './icons';

type Theme = 'light' | 'dark';

interface HeaderProps {
  currentPage: Page;
  navigate: (page: Page) => void;
  theme: Theme;
  toggleTheme: () => void;
}

const NavLink: React.FC<{
  label: string;
  page: Page;
  currentPage: Page;
  navigate: (page: Page) => void;
}> = ({ label, page, currentPage, navigate }) => {
  const isActive = currentPage === page;
  return (
    <button
      onClick={() => navigate(page)}
      className={`px-4 py-2 rounded-full text-sm font-bold transition-colors duration-300 ${
        isActive ? 'bg-green-500 text-white' : 'text-gray-600 hover:bg-green-100 dark:text-gray-300 dark:hover:bg-gray-700'
      }`}
    >
      {label}
    </button>
  );
};

const Header: React.FC<HeaderProps> = ({ currentPage, navigate, theme, toggleTheme }) => {
  return (
    <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-50 dark:bg-gray-800/80 dark:shadow-gray-700/50">
      <nav className="container mx-auto px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center">
        <div className="flex items-center space-x-2 rtl:space-x-reverse cursor-pointer" onClick={() => navigate(Page.Home)}>
            <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
            </div>
            <h1 className="text-2xl font-bold text-green-500">GreenTrack</h1>
        </div>
        <div className="flex items-center space-x-2 rtl:space-x-reverse">
          <div className="flex items-center space-x-2 rtl:space-x-reverse bg-gray-100 p-1 rounded-full dark:bg-gray-700">
            <NavLink label="الرئيسية" page={Page.Home} currentPage={currentPage} navigate={navigate} />
            <NavLink label="لوحة المراقبة" page={Page.Dashboard} currentPage={currentPage} navigate={navigate} />
            <NavLink label="المحاكاة" page={Page.Simulation} currentPage={currentPage} navigate={navigate} />
            <NavLink label="تعلم" page={Page.Learn} currentPage={currentPage} navigate={navigate} />
          </div>
          <button
            onClick={toggleTheme}
            className="w-10 h-10 rounded-full flex items-center justify-center bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 transition-colors duration-300"
            aria-label="Toggle dark mode"
          >
            {theme === 'light' ? (
              <MoonIcon className="w-5 h-5 text-gray-700 dark:text-gray-300" />
            ) : (
              <SunIcon className="w-5 h-5 text-yellow-400" />
            )}
          </button>
        </div>
      </nav>
    </header>
  );
};

export default Header;