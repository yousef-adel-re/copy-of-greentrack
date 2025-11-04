import React from 'react';
import { Page } from '../types';

interface HomeProps {
  navigate: (page: Page) => void;
}

const Home: React.FC<HomeProps> = ({ navigate }) => {
  return (
    <div className="flex flex-col items-center justify-center text-center h-[calc(100vh-120px)]">
        <div className="absolute top-0 right-0 -z-10 h-full w-full bg-white dark:bg-gray-900">
            <div className="absolute bottom-auto left-auto right-0 top-0 h-[500px] w-[500px] -translate-x-[30%] translate-y-[20%] rounded-full bg-[rgba(34,197,94,0.5)] opacity-50 blur-[80px] dark:bg-[rgba(34,197,94,0.3)]"></div>
        </div>
      <h1 className="text-5xl md:text-7xl font-bold text-gray-800 dark:text-gray-100 mb-4">
        مستقبل الطاقة بين يديك مع <span className="text-green-500">GreenTrack</span>
      </h1>
      <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto mb-8">
        الطاقة المتجددة لم تعد خيارًا، بل هي ضرورة لمستقبل كوكبنا. انضم إلينا في رحلة استكشاف وتحليل البيانات لجعل العالم مكانًا أكثر استدامة.
      </p>
      <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 rtl:sm:space-x-reverse">
        <button
          onClick={() => navigate(Page.Dashboard)}
          className="px-8 py-4 bg-green-500 text-white font-bold rounded-2xl shadow-lg hover:bg-green-600 transition-all duration-300 transform hover:scale-105"
        >
          ابدأ الآن
        </button>
        <button
          onClick={() => navigate(Page.Learn)}
          className="px-8 py-4 bg-white text-gray-800 font-bold rounded-2xl shadow-lg hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
        >
          تعلم المزيد
        </button>
      </div>
    </div>
  );
};

export default Home;