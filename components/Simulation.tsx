
import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { GoogleGenAI } from '@google/genai';
import { BoltIcon } from './icons';

// A simple slider component for reusability.
const Slider: React.FC<{
    label: string;
    value: number;
    min: number;
    max: number;
    onChange: (value: number) => void;
    unit: string;
}> = ({ label, value, min, max, onChange, unit }) => (
    <div className="space-y-2">
      <label className="flex justify-between font-medium text-gray-700 dark:text-gray-300">
        <span>{label}</span>
        <span className="font-bold text-green-500">{value} {unit}</span>
      </label>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
      />
    </div>
);

interface SimulationResult {
    production: number;
    consumption: number;
    surplus: number;
    gridImport: number;
    gridExport: number;
    co2Saved: number;
    hourlyData: { name: string; production: number; consumption: number }[];
}


const Simulation: React.FC = () => {
    const [panelCount, setPanelCount] = useState(10);
    const [turbineCount, setTurbineCount] = useState(2);
    const [batteryCapacity, setBatteryCapacity] = useState(15);
    const [simulationResult, setSimulationResult] = useState<SimulationResult | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    
    const [apiKey, setApiKey] = useState(() => localStorage.getItem('geminiApiKey') || '');
    const [geminiQuestion, setGeminiQuestion] = useState('');
    const [geminiResponse, setGeminiResponse] = useState('');
    const [geminiLoading, setGeminiLoading] = useState(false);
    
    useEffect(() => {
        localStorage.setItem('geminiApiKey', apiKey);
    }, [apiKey]);


    const runSimulation = () => {
        setIsLoading(true);
        // Mock simulation logic
        setTimeout(() => {
            const solarProductionFactor = 0.5 * 8; // 0.5 kWh per panel * 8 sun hours
            const windProductionFactor = 2 * 12; // 2 kWh per turbine * 12 wind hours
            const baseConsumption = 20; // kWh per day

            const totalProduction = (panelCount * solarProductionFactor) + (turbineCount * windProductionFactor);
            const totalConsumption = baseConsumption + (Math.random() * 10); // add some variability

            const surplus = totalProduction - totalConsumption;
            
            let gridImport = 0;
            let gridExport = 0;

            if (surplus > 0) {
                const chargeToBattery = Math.min(surplus, batteryCapacity);
                gridExport = surplus - chargeToBattery;
            } else {
                const dischargeFromBattery = Math.min(Math.abs(surplus), batteryCapacity);
                gridImport = Math.abs(surplus) - dischargeFromBattery;
            }

            const co2Saved = totalProduction * 0.4; // 0.4 kg CO2 per kWh of renewable energy

            // Mock hourly data for chart
            const hourlyData = Array.from({ length: 24 }, (_, i) => {
                const hour = i;
                // simple sine wave for solar
                const solar = Math.max(0, Math.sin((hour - 6) * Math.PI / 12)) * panelCount * 0.5;
                // more constant with variability for wind
                const wind = Math.max(0, (turbineCount * 1) + (Math.random() - 0.5));
                const production = solar + wind;
                const consumption = totalConsumption / 24 + (Math.random() - 0.5);
                return { name: `${hour}:00`, production: parseFloat(production.toFixed(2)), consumption: parseFloat(consumption.toFixed(2)) };
            });

            setSimulationResult({
                production: parseFloat(totalProduction.toFixed(2)),
                consumption: parseFloat(totalConsumption.toFixed(2)),
                surplus: parseFloat(surplus.toFixed(2)),
                gridImport: parseFloat(gridImport.toFixed(2)),
                gridExport: parseFloat(gridExport.toFixed(2)),
                co2Saved: parseFloat(co2Saved.toFixed(2)),
                hourlyData,
            });
            setIsLoading(false);
            setGeminiResponse(''); // Clear previous gemini response
        }, 1500);
    };

    const askGemini = async () => {
        if (!simulationResult) return;

        if (!apiKey) {
            setGeminiResponse("يرجى إدخال مفتاح Gemini API الخاص بك أعلاه لتتمكن من استخدام هذه الميزة.");
            return;
        }

        setGeminiLoading(true);
        setGeminiResponse('');
        try {
            const ai = new GoogleGenAI({ apiKey: apiKey });
            const prompt = `
            باللغة العربية، قم بتحليل نتائج محاكاة الطاقة المنزلية التالية. اشرح النتائج بوضوح وبساطة لشخص غير تقني.
            
            معلومات الإعداد:
            - عدد الألواح الشمسية: ${panelCount}
            - عدد توربينات الرياح: ${turbineCount}
            - سعة البطارية: ${batteryCapacity} kWh

            نتائج المحاكاة اليومية:
            - إجمالي الإنتاج: ${simulationResult.production} kWh
            - إجمالي الاستهلاك: ${simulationResult.consumption} kWh
            - الفائض/العجز: ${simulationResult.surplus} kWh
            - الطاقة المصدرة للشبكة: ${simulationResult.gridExport.toFixed(2)} kWh
            - الطاقة المستوردة من الشبكة: ${simulationResult.gridImport.toFixed(2)} kWh
            - توفير ثاني أكسيد الكربون: ${simulationResult.co2Saved.toFixed(2)} kg

            سؤال المستخدم: "${geminiQuestion || 'اشرح لي هذه النتائج وماذا تعني لمنزلي.'}"

            قدم نصيحة واحدة أو اثنتين لتحسين كفاءة الطاقة بناءً على هذه النتائج.
            `;

            const response = await ai.models.generateContent({
              model: 'gemini-2.5-flash',
              contents: prompt,
            });

            setGeminiResponse(response.text);
        } catch (error) {
            console.error("Error calling Gemini API:", error);
            setGeminiResponse("عذرًا، حدث خطأ أثناء الاتصال بـ Gemini. يرجى التأكد من صحة مفتاح API والمحاولة مرة أخرى.");
        } finally {
            setGeminiLoading(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            <div className="text-center">
                <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-2">محاكاة نظام الطاقة</h2>
                <p className="text-gray-600 dark:text-gray-300">قم بتعديل الإعدادات لمعرفة كيف يؤثر نظام الطاقة المتجددة على منزلك.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                {/* Controls */}
                <div className="lg:col-span-1 bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg space-y-6">
                    <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 border-b pb-2 border-gray-200 dark:border-gray-700">إعدادات المحاكاة</h3>
                    <Slider label="عدد الألواح الشمسية" value={panelCount} min={0} max={50} onChange={setPanelCount} unit="" />
                    <Slider label="عدد توربينات الرياح" value={turbineCount} min={0} max={10} onChange={setTurbineCount} unit="" />
                    <Slider label="سعة تخزين البطارية" value={batteryCapacity} min={0} max={50} onChange={setBatteryCapacity} unit="kWh" />
                    <button
                        onClick={runSimulation}
                        disabled={isLoading}
                        className="w-full px-8 py-3 bg-green-500 text-white font-bold rounded-xl shadow-lg hover:bg-green-600 transition-all duration-300 transform hover:scale-105 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                        {isLoading ? '...جاري المحاكاة' : 'ابدأ المحاكاة'}
                    </button>
                </div>

                {/* Results */}
                <div className="lg:col-span-2 space-y-8">
                    {!simulationResult && !isLoading && (
                         <div className="flex flex-col items-center justify-center text-center p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-lg h-full min-h-[400px]">
                            <BoltIcon className="w-16 h-16 text-green-500 mb-4" />
                            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">جاهز للمحاكاة</h3>
                            <p className="text-gray-600 dark:text-gray-300 max-w-sm">
                                اضبط الإعدادات على اليسار واضغط على "ابدأ المحاكاة" لترى النتائج.
                            </p>
                        </div>
                    )}

                    {isLoading && (
                        <div className="flex items-center justify-center p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-lg h-full min-h-[400px]">
                             <div className="flex flex-col items-center">
                                <svg className="animate-spin -ml-1 mr-3 h-10 w-10 text-green-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <p className="mt-4 text-lg font-medium text-gray-600 dark:text-gray-300">...جاري حساب النتائج</p>
                            </div>
                        </div>
                    )}

                    {simulationResult && (
                        <>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                <ResultCard title="إجمالي الإنتاج" value={`${simulationResult.production} kWh`} color="green" />
                                <ResultCard title="إجمالي الاستهلاك" value={`${simulationResult.consumption} kWh`} color="red" />
                                <ResultCard title="الفائض / العجز" value={`${simulationResult.surplus} kWh`} color={simulationResult.surplus >= 0 ? 'blue' : 'yellow'} />
                                <ResultCard title="تصدير للشبكة" value={`${simulationResult.gridExport.toFixed(2)} kWh`} color="purple" />
                                <ResultCard title="استيراد من الشبكة" value={`${simulationResult.gridImport.toFixed(2)} kWh`} color="orange" />
                                <ResultCard title="توفير CO₂" value={`${simulationResult.co2Saved.toFixed(2)} kg`} color="teal" />
                            </div>

                            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg">
                                <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-4">الإنتاج مقابل الاستهلاك (كل ساعة)</h3>
                                <ResponsiveContainer width="100%" height={300}>
                                    <BarChart data={simulationResult.hourlyData}>
                                        <CartesianGrid strokeDasharray="3 3" stroke={'#4b5563'} />
                                        <XAxis dataKey="name" tick={{ fill: '#d1d5db' }} fontSize={12} />
                                        <YAxis tick={{ fill: '#d1d5db' }} />
                                        <Tooltip contentStyle={{ backgroundColor: '#1f2937', borderColor: '#4b5563' }} />
                                        <Legend />
                                        <Bar dataKey="production" name="إنتاج" fill="#22c55e" radius={[4, 4, 0, 0]} />
                                        <Bar dataKey="consumption" name="استهلاك" fill="#ef4444" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                 </ResponsiveContainer>
                            </div>

                             {/* Gemini Interaction */}
                            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg space-y-4">
                                <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">اسأل Gemini عن تحليله</h3>
                                
                                <div className="space-y-2">
                                    <label htmlFor="api-key-input" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        مفتاح Gemini API (مطلوب للتشغيل المحلي)
                                    </label>
                                    <input
                                        id="api-key-input"
                                        type="password"
                                        placeholder="أدخل مفتاح API الخاص بك هنا"
                                        value={apiKey}
                                        onChange={(e) => setApiKey(e.target.value)}
                                        className="w-full py-2 px-4 text-gray-900 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 dark:text-gray-200"
                                    />
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        هذا الحقل مطلوب فقط عند تشغيل التطبيق محلياً. احصل على مفتاحك من 
                                        <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline mx-1">Google AI Studio</a>.
                                    </p>
                                </div>

                                <p className="text-sm text-gray-500 dark:text-gray-400">احصل على شرح ونصائح مخصصة بناءً على نتائج المحاكاة الخاصة بك.</p>
                                <div className="flex space-x-2 rtl:space-x-reverse">
                                     <input
                                        type="text"
                                        placeholder="اطرح سؤالاً محدداً (اختياري)..."
                                        value={geminiQuestion}
                                        onChange={(e) => setGeminiQuestion(e.target.value)}
                                        className="flex-grow py-2 px-4 text-gray-900 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 dark:text-gray-200"
                                     />
                                    <button
                                        onClick={askGemini}
                                        disabled={geminiLoading || !apiKey}
                                        className="px-6 py-2 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                                    >
                                        {geminiLoading ? '...' : 'تحليل'}
                                    </button>
                                </div>
                                {geminiResponse && (
                                    <div className="prose prose-sm dark:prose-invert max-w-none p-4 bg-gray-100 dark:bg-gray-900 rounded-lg whitespace-pre-wrap">
                                        {geminiResponse}
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

const ResultCard: React.FC<{title: string, value: string, color: string}> = ({ title, value, color }) => {
    const colorClasses: {[key: string]: string} = {
        green: 'bg-green-100 dark:bg-green-900/50 text-green-600 dark:text-green-300',
        red: 'bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-300',
        blue: 'bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300',
        yellow: 'bg-yellow-100 dark:bg-yellow-900/50 text-yellow-600 dark:text-yellow-300',
        purple: 'bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-300',
        orange: 'bg-orange-100 dark:bg-orange-900/50 text-orange-600 dark:text-orange-300',
        teal: 'bg-teal-100 dark:bg-teal-900/50 text-teal-600 dark:text-teal-300',
    }
    return (
         <div className={`p-4 rounded-xl text-center ${colorClasses[color]}`}>
            <p className="text-sm font-medium">{title}</p>
            <p className="text-xl font-bold">{value}</p>
        </div>
    )
}

export default Simulation;
