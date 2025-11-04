import React from 'react';

interface LearnCardProps {
  title: string;
  content: string;
  icon: string;
}

const LearnCard: React.FC<LearnCardProps> = ({ title, content, icon }) => {
  return (
    <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 transform hover:-translate-y-1 cursor-pointer">
      <div className="text-4xl mb-4">{icon}</div>
      <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2">{title}</h3>
      <p className="text-gray-600 dark:text-gray-300">{content}</p>
    </div>
  );
};

export default LearnCard;