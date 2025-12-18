
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { SCHEDULE } from './constants.ts';
import { ProgressState, GeminiResponse } from './types.ts';
import { DayCard } from './components/DayCard.tsx';
import { AssistantModal } from './components/AssistantModal.tsx';
import { geminiService } from './services/geminiService.ts';

const USER_NAME = 'mohamed hossam';
const USER_AVATAR = 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix';
const STORAGE_KEY = 'oracle-master-progress-v2';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'focus' | 'roadmap'>('focus');
  
  const loadSavedProgress = (): ProgressState => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.completedDays && parsed.completedTopics) {
          return parsed;
        }
      }
    } catch (e) {
      console.error("Error loading progress", e);
    }
    return { completedDays: [], completedTopics: {} };
  };

  const [progress, setProgress] = useState<ProgressState>(loadSavedProgress);

  const [challengeStartDate] = useState<Date>(() => {
    const savedStart = localStorage.getItem('challenge-start-date');
    if (savedStart) return new Date(savedStart);
    const now = new Date();
    const start = new Date();
    const daysUntilFriday = (5 - now.getDay() + 7) % 7;
    start.setDate(now.getDate() + (daysUntilFriday === 0 ? 0 : daysUntilFriday));
    start.setHours(0, 0, 0, 0);
    localStorage.setItem('challenge-start-date', start.toISOString());
    return start;
  });

  const currentChallengeDayIndex = useMemo(() => {
    const now = new Date();
    const startTime = challengeStartDate.getTime();
    const currentTime = now.getTime();
    // Explicitly typing diffTime to avoid arithmetic inference issues
    const diffTime: number = currentTime - startTime;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, Math.min(diffDays, 7)); 
  }, [challengeStartDate]);

  const [selectedDayId, setSelectedDayId] = useState<string>(SCHEDULE[currentChallengeDayIndex]?.id || SCHEDULE[0].id);

  const [assistant, setAssistant] = useState<{
    isOpen: boolean;
    loading: boolean;
    data: GeminiResponse | null;
    topic: string;
  }>({
    isOpen: false,
    loading: false,
    data: null,
    topic: ''
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  }, [progress]);

  const handleTopicToggle = useCallback((dayId: string, topicTitle: string) => {
    setProgress(prev => {
      const dayCompletedTopics = prev.completedTopics[dayId] || [];
      const isAlreadyCompleted = dayCompletedTopics.includes(topicTitle);
      
      const nextTopics = isAlreadyCompleted 
        ? dayCompletedTopics.filter(t => t !== topicTitle) 
        : [...dayCompletedTopics, topicTitle];
      
      const newCompletedTopics = { ...prev.completedTopics, [dayId]: nextTopics };
      const originalDay = SCHEDULE.find(d => d.id === dayId);
      const allDone = originalDay && nextTopics.length === originalDay.topics.length;
      
      let nextCompletedDays = [...prev.completedDays];
      if (allDone && !nextCompletedDays.includes(dayId)) nextCompletedDays.push(dayId);
      else if (!allDone && nextCompletedDays.includes(dayId)) nextCompletedDays = nextCompletedDays.filter(id => id !== dayId);
      
      return {
        completedTopics: newCompletedTopics,
        completedDays: nextCompletedDays
      };
    });
  }, []);

  const handleDayToggle = useCallback((dayId: string) => {
    setProgress(prev => {
      const isCompleted = prev.completedDays.includes(dayId);
      const nextDays = isCompleted ? prev.completedDays.filter(id => id !== dayId) : [...prev.completedDays, dayId];
      const nextTopics = { ...prev.completedTopics };
      
      if (!isCompleted) {
        const dayData = SCHEDULE.find(d => d.id === dayId);
        if (dayData) nextTopics[dayId] = dayData.topics.map(t => t.title);
      } else {
        nextTopics[dayId] = [];
      }

      return {
        completedDays: nextDays,
        completedTopics: nextTopics
      };
    });
  }, []);

  const handleResetProgress = () => {
    if (window.confirm("هل أنت متأكد من تصفير كل تقدمك؟ لا يمكن التراجع عن هذه الخطوة.")) {
      const freshProgress = { completedDays: [], completedTopics: {} };
      setProgress(freshProgress);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(freshProgress));
    }
  };

  const totalProgress = useMemo(() => {
    // Explicitly providing generic types to reduce to ensure results are numbers
    const totalTopics = SCHEDULE.reduce<number>((acc, day) => acc + day.topics.length, 0);
    const completedCount = Object.values(progress.completedTopics).reduce<number>((acc, topics) => {
      const topicList = topics as string[];
      return acc + (Array.isArray(topicList) ? topicList.length : 0);
    }, 0);
    
    // Explicit check to prevent division by zero and ensure numeric operations
    if (totalTopics === 0) return 0;
    const progressVal: number = (completedCount / totalTopics) * 100;
    return Math.round(progressVal);
  }, [progress]);

  const handleExplainTopic = async (topic: string, course: string) => {
    setAssistant({ isOpen: true, loading: true, data: null, topic });
    try {
      const response = await geminiService.getTopicExplanation(topic, course);
      setAssistant(prev => ({ ...prev, loading: false, data: response }));
    } catch (error) {
      setAssistant(prev => ({ ...prev, loading: false, data: { explanation: "خطأ في الاتصال بمحرك الذكاء الاصطناعي.", exercise: "حاول مرة أخرى لاحقاً." } }));
    }
  };

  const selectedDayData = useMemo(() => SCHEDULE.find(d => d.id === selectedDayId) || SCHEDULE[0], [selectedDayId]);
  const isSelectedToday = selectedDayId === SCHEDULE[currentChallengeDayIndex]?.id;

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-900 pb-24 lg:pb-10 font-Tajawal overflow-x-hidden text-right" dir="rtl">
      <header className="bg-slate-900 text-white py-4 px-4 border-b border-slate-800 sticky top-0 z-50 shadow-2xl">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg transform rotate-3">
              <i className="fas fa-terminal text-white text-sm"></i>
            </div>
            <div>
              <h1 className="text-xs font-black tracking-tight leading-none mb-1">Oracle Mastery</h1>
              <div className="flex items-center gap-2">
                 <p className="text-[8px] text-blue-400 font-black uppercase tracking-[0.2em]">تحدي الـ 8 أيام</p>
                 <span className="w-1 h-1 bg-slate-700 rounded-full"></span>
                 <p className="text-[8px] text-emerald-400 font-black"><i className="fas fa-database mr-1"></i> محفوظ محلياً</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col items-end mr-2">
              <span className="text-[10px] font-black text-slate-300">{USER_NAME}</span>
              <div className="w-24 h-1 bg-slate-800 rounded-full mt-1 overflow-hidden">
                <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${totalProgress}%` }}></div>
              </div>
            </div>
            <img src={USER_AVATAR} alt={USER_NAME} className="w-9 h-9 rounded-xl bg-slate-800 p-0.5 border border-slate-700 shadow-inner" />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 mt-6 max-w-5xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <aside className="lg:col-span-3 space-y-6">
             <div className="bg-white p-5 rounded-[2.5rem] shadow-sm border border-slate-100 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-1 h-full bg-blue-500"></div>
                <h4 className="text-[9px] font-black text-slate-300 uppercase tracking-widest mb-4">المحطات</h4>
                <div className="flex lg:flex-col overflow-x-auto lg:overflow-visible gap-2 pb-2 lg:pb-0 no-scrollbar">
                   {SCHEDULE.map((day, idx) => {
                     const isCurrent = SCHEDULE[currentChallengeDayIndex]?.id === day.id;
                     const isCompleted = progress.completedDays.includes(day.id);
                     const isSelected = selectedDayId === day.id;
                     
                     return (
                       <button 
                         key={day.id}
                         onClick={() => setSelectedDayId(day.id)}
                         className={`relative flex-shrink-0 flex items-center gap-3 p-3 rounded-2xl transition-all border-2 ${
                           isSelected ? 'border-blue-500 bg-blue-50 shadow-md shadow-blue-100' : 'border-transparent bg-slate-50 hover:bg-slate-100'
                         } w-14 lg:w-full`}
                       >
                         <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-[10px] font-black transition-all flex-shrink-0 ${
                           isSelected ? 'bg-blue-600 text-white' : isCompleted ? 'bg-emerald-500 text-white' : 'bg-white text-slate-400 shadow-sm border border-slate-100'
                         }`}>
                           {idx + 1}
                         </div>
                         <div className="hidden lg:block text-right">
                           <p className={`text-xs font-black leading-none mb-1 ${isSelected ? 'text-blue-700' : 'text-slate-600'}`}>{day.dayName}</p>
                           <p className="text-[8px] text-slate-400 font-bold uppercase">{day.course}</p>
                         </div>
                         {isCurrent && <span className="absolute left-2 top-2 w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse"></span>}
                       </button>
                     );
                   })}
                </div>
             </div>

             <div className="bg-blue-600 p-6 rounded-[2.5rem] text-white shadow-xl shadow-blue-200 relative overflow-hidden group">
                <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
                <h4 className="text-[10px] font-black text-blue-200 uppercase tracking-widest mb-2">إجمالي الإنجاز</h4>
                <div className="text-4xl font-black mb-4">{totalProgress}%</div>
                <div className="w-full h-1.5 bg-blue-700 rounded-full overflow-hidden">
                   <div className="h-full bg-white transition-all duration-1000" style={{ width: `${totalProgress}%` }}></div>
                </div>
                <p className="text-[9px] font-bold text-blue-100 mt-4 leading-relaxed">
                  البيانات محفوظة على هذا الجهاز. يمكنك الإغلاق والعودة لاحقاً.
                </p>
             </div>

             <button 
               onClick={handleResetProgress}
               className="w-full p-4 rounded-2xl border-2 border-dashed border-slate-200 text-slate-400 text-[10px] font-black hover:border-red-200 hover:text-red-400 transition-all flex items-center justify-center gap-2 group"
             >
               <i className="fas fa-trash-alt group-hover:shake"></i>
               تصفير كافة البيانات
             </button>
          </aside>

          <section className="lg:col-span-9 space-y-6">
             <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-[2.5rem] shadow-sm border border-slate-100 relative overflow-hidden">
                <div className="relative z-10 flex items-center gap-4">
                   <div className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center text-white shadow-xl flex-shrink-0">
                     <i className="fas fa-calendar-day text-lg"></i>
                   </div>
                   <div className="text-right">
                      <div className="flex flex-wrap items-center gap-3">
                         <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">{selectedDayData.dayName}</h2>
                         {isSelectedToday && <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-[8px] rounded-full font-black">اليوم الحالي</span>}
                      </div>
                      <p className="text-slate-400 text-xs font-bold uppercase tracking-wide">{selectedDayData.course} Stage</p>
                   </div>
                </div>
                <div className="flex bg-slate-100 p-1 rounded-xl self-start sm:self-center relative z-10 w-full sm:w-auto">
                   <button 
                     onClick={() => setActiveTab('focus')}
                     className={`flex-1 sm:flex-none px-6 py-2.5 rounded-lg text-[10px] font-black transition-all ${activeTab === 'focus' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                   >التركيز</button>
                   <button 
                     onClick={() => setActiveTab('roadmap')}
                     className={`flex-1 sm:flex-none px-6 py-2.5 rounded-lg text-[10px] font-black transition-all ${activeTab === 'roadmap' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                   >الخارطة</button>
                </div>
             </div>

             <div className="transition-all duration-500">
                {activeTab === 'focus' ? (
                  <DayCard 
                    day={selectedDayData} 
                    progress={progress}
                    onTopicToggle={handleTopicToggle}
                    onDayToggle={handleDayToggle}
                    onExplain={handleExplainTopic}
                  />
                ) : (
                  <div className="bg-white p-6 sm:p-10 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                     <div className="text-right">
                        <h3 className="text-xl sm:text-2xl font-black text-slate-800 mb-1 tracking-tight">خارطة الطريق الكاملة</h3>
                        <p className="text-slate-400 text-xs font-medium">رحلة الـ 8 أيام - مسارك التعليمي</p>
                     </div>
                     <div className="space-y-4 text-right relative before:absolute before:right-5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-50">
                        {SCHEDULE.map((day, idx) => (
                          <div key={day.id} className="flex items-center gap-4 group relative">
                             <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-[10px] font-black shadow-sm z-10 flex-shrink-0 ${progress.completedDays.includes(day.id) ? 'bg-emerald-500 text-white' : 'bg-white border border-slate-100 text-slate-400'}`}>
                                {idx + 1}
                             </div>
                             <div 
                                onClick={() => { setSelectedDayId(day.id); setActiveTab('focus'); }}
                                className={`flex-1 p-4 rounded-2xl transition-all border-2 cursor-pointer ${selectedDayId === day.id ? 'bg-blue-50 border-blue-100 shadow-sm' : 'bg-slate-50 border-transparent hover:bg-slate-100'}`}
                             >
                                <div className="flex justify-between items-center">
                                   <div className="text-right">
                                      <span className="text-xs font-black text-slate-700 block mb-0.5">{day.dayName}</span>
                                      <span className="text-[8px] text-blue-500 font-bold uppercase tracking-widest">{day.course}</span>
                                   </div>
                                   <div className="text-left flex items-center gap-2">
                                      <span className="text-[9px] text-slate-400 font-bold uppercase">{day.topics.length} مهام</span>
                                      {progress.completedDays.includes(day.id) && <i className="fas fa-check-circle text-emerald-500 text-xs"></i>}
                                   </div>
                                </div>
                             </div>
                          </div>
                        ))}
                     </div>
                  </div>
                )}
             </div>
          </section>
        </div>
      </main>

      <AssistantModal 
        isOpen={assistant.isOpen}
        onClose={() => setAssistant(prev => ({ ...prev, isOpen: false }))}
        data={assistant.data}
        loading={assistant.loading}
        topic={assistant.topic}
      />
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-2px); }
          75% { transform: translateX(2px); }
        }
        .group:hover .shake { animation: shake 0.2s infinite; }
      `}</style>
    </div>
  );
};

export default App;
