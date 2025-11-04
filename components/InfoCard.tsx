import React from 'react';

interface InfoCardProps {
  title: string;
  value: string;
  unit: string;
  icon: React.ReactNode;
  color: string;
}

const InfoCard: React.FC<InfoCardProps> = ({ title, value, unit, icon, color }) => {
  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg flex items-center space-x-4 rtl:space-x-reverse transform transition-transform duration-300 hover:-translate-y-1">
      <div className={`p-4 rounded-full`} style={{ backgroundColor: color + '20' }}>
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
        <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">
          {value} <span className="text-lg font-normal text-gray-600 dark:text-gray-300">{unit}</span>
        </p>
      </div>
    </div>
  );
};

export default InfoCard;