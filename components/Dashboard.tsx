import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { MOCK_DATA } from '../constants';
import InfoCard from './InfoCard';
import { SunIcon, BoltIcon, LeafIcon } from './icons';

interface DashboardProps {
  theme: 'light' | 'dark';
}

const Dashboard: React.FC<DashboardProps> = ({ theme }) => {
  const { energy } = MOCK_DATA;
  const isDarkMode = theme === 'dark';

  const weeklyData = energy.weeklyOverview.map(item => ({
    ...item,
    'إنتاج': item.produced,
    'استهلاك': item.consumed,
  }));

  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * Math.PI / 180);
    const y = cy + radius * Math.sin(-midAngle * Math.PI / 180);

    return (
      <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central">
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100">لوحة المراقبة</h2>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <InfoCard
          title="إنتاج اليوم"
          value={energy.todayProduction.toString()}
          unit="kWh"
          icon={<SunIcon className="w-8 h-8 text-yellow-500" />}
          color="#f59e0b"
        />
        <InfoCard
          title="استهلاك اليوم"
          value={energy.todayConsumption.toString()}
          unit="kWh"
          icon={<BoltIcon className="w-8 h-8 text-blue-500" />}
          color="#3b82f6"
        />
        <InfoCard
          title="توفير CO₂"
          value={energy.savedCO2.toString()}
          unit="kg"
          icon={<LeafIcon className="w-8 h-8 text-green-500" />}
          color="#22c55e"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Weekly Overview Bar Chart */}
        <div className="lg:col-span-3 bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg">
          <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-4">نظرة عامة أسبوعية (kWh)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={weeklyData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#4b5563' : '#e5e7eb'} />
              <XAxis dataKey="day" tick={{ fill: isDarkMode ? '#d1d5db' : '#374151' }} />
              <YAxis tick={{ fill: isDarkMode ? '#d1d5db' : '#374151' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDarkMode ? '#1f2937' : '#ffffff',
                  borderColor: isDarkMode ? '#4b5563' : '#e5e7eb',
                }}
              />
              <Legend />
              <Bar dataKey="إنتاج" fill="#22c55e" radius={[4, 4, 0, 0]} />
              <Bar dataKey="استهلاك" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Energy Mix Pie Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg flex flex-col items-center">
          <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-4">مزيج الطاقة</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={energy.energyMix}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={renderCustomizedLabel}
                outerRadius={110}
                fill="#8884d8"
                dataKey="value"
                nameKey="name"
              >
                {energy.energyMix.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: isDarkMode ? '#1f2937' : '#ffffff',
                  borderColor: isDarkMode ? '#4b5563' : '#e5e7eb',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center space-x-4 rtl:space-x-reverse mt-4">
            {energy.energyMix.map((entry, index) => (
              <div key={index} className="flex items-center space-x-2 rtl:space-x-reverse">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.fill }}></span>
                <span className="text-sm text-gray-600 dark:text-gray-300">{entry.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
