import React, { useState } from 'react';
import { LEARN_TOPICS } from '../constants';
import LearnCard from './LearnCard';
import { SearchIcon } from './icons';

const Learn: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredTopics = LEARN_TOPICS.filter(topic =>
    topic.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-2">مركز المعرفة</h2>
        <p className="text-gray-600 dark:text-gray-300">استكشف أساسيات الطاقة المتجددة ومفاهيمها المتقدمة.</p>
      </div>

      <div className="mb-8 relative">
        <span className="absolute inset-y-0 left-0 flex items-center pl-4 rtl:pr-4 rtl:pl-0">
          <SearchIcon className="w-5 h-5 text-gray-400" />
        </span>
        <input
          type="text"
          placeholder="ابحث عن موضوع..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full py-3 pl-12 pr-4 rtl:pr-12 rtl:pl-4 text-gray-900 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-full focus:outline-none focus:ring-2 focus:ring-green-500 dark:text-gray-200 placeholder-gray-500 dark:placeholder-gray-400 transition-shadow duration-300"
          aria-label="Search for a topic"
        />
      </div>

      {filteredTopics.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredTopics.map((topic, index) => (
            <LearnCard 
              key={index} 
              title={topic.title} 
              content={topic.content} 
              icon={topic.icon} 
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <p className="text-gray-500 dark:text-gray-400 text-lg">لا توجد نتائج مطابقة لبحثك عن "{searchTerm}".</p>
        </div>
      )}
    </div>
  );
};

export default Learn;