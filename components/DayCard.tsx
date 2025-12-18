
import React from 'react';
import { StudyDay, ProgressState } from '../types';
import { COURSE_COLORS } from '../constants';

interface DayCardProps {
  day: StudyDay;
  progress: ProgressState;
  onTopicToggle: (dayId: string, topicTitle: string) => void;
  onDayToggle: (dayId: string) => void;
  onExplain: (topic: string, course: string) => void;
}

export const DayCard: React.FC<DayCardProps> = ({ 
  day, 
  progress, 
  onTopicToggle, 
  onDayToggle,
  onExplain
}) => {
  const isDayCompleted = progress.completedDays.includes(day.id);
  const completedTopics = progress.completedTopics[day.id] || [];
  const completedTopicsCount = completedTopics.length;
  const progressPercentage = Math.round((completedTopicsCount / day.topics.length) * 100);
  
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const safePercentage = Math.min(100, Math.max(0, progressPercentage));
  const offset = circumference - (safePercentage / 100) * circumference;

  return (
    <div className={`bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500`}>
      <div className="p-5 sm:p-8">
        {/* Source Badges */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
           <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[9px] font-black text-white bg-gradient-to-r ${COURSE_COLORS[day.course]}`}>
              <i className="fas fa-microchip text-[8px]"></i>
              {day.source}
           </div>
           <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-[9px] font-black text-slate-400 bg-slate-50 border border-slate-100 uppercase">
              <i className="fas fa-bookmark text-[8px]"></i>
              {day.reference}
           </div>
        </div>

        {/* Header Section: Circle + Output + Toggle */}
        <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-8 mb-8 pb-8 border-b border-slate-50">
           <div className="relative w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0">
              <svg 
                className="w-full h-full transform -rotate-90 drop-shadow-sm"
                viewBox="0 0 96 96"
              >
                 <circle cx="48" cy="48" r={radius} stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-100" />
                 <circle 
                   cx="48" cy="48" r={radius} 
                   stroke="currentColor" strokeWidth="8" fill="transparent" 
                   strokeLinecap="round"
                   className={`transition-all duration-1000 ease-out ${safePercentage === 100 ? 'text-emerald-500' : 'text-blue-500'}`}
                   style={{ 
                     strokeDasharray: circumference, 
                     strokeDashoffset: offset,
                   }}
                 />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                 <span className={`text-lg sm:text-xl font-black leading-none ${safePercentage === 100 ? 'text-emerald-600' : 'text-slate-800'}`}>
                   {safePercentage}%
                 </span>
                 <span className="text-[7px] font-bold text-slate-400 uppercase mt-0.5">إنجاز</span>
              </div>
           </div>
           
           <div className="flex-1 text-center sm:text-right">
              <h4 className="text-[9px] font-black text-slate-300 uppercase tracking-widest mb-1.5">الهدف التشغيلي</h4>
              <p className="text-slate-800 font-black text-base sm:text-lg leading-tight tracking-tight">{day.expectedOutput}</p>
           </div>

           <button 
             onClick={() => onDayToggle(day.id)}
             className={`w-full sm:w-auto px-6 py-3 rounded-2xl font-black text-[10px] transition-all flex items-center justify-center gap-2 transform active:scale-95 ${isDayCompleted ? 'bg-emerald-500 text-white shadow-xl shadow-emerald-100' : 'bg-slate-900 text-white hover:bg-slate-800 shadow-xl shadow-slate-200'}`}
           >
             <i className={`fas ${isDayCompleted ? 'fa-check-double' : 'fa-check'}`}></i>
             {isDayCompleted ? 'مكتمل' : 'تحديد كمكتمل'}
           </button>
        </div>

        {/* Topic List */}
        <div className="space-y-2.5">
           <div className="flex items-center justify-between mb-3">
              <h5 className="text-[9px] font-black text-slate-300 uppercase tracking-widest">قائمة المهام</h5>
              <span className="text-[8px] font-black text-blue-500 bg-blue-50 px-2 py-0.5 rounded-md uppercase">AI Help</span>
           </div>
           {day.topics.map((topic, idx) => {
             const isCompleted = completedTopics.includes(topic.title);
             return (
               <div 
                 key={idx} 
                 className={`group flex items-center p-3.5 sm:p-4 rounded-2xl border-2 transition-all cursor-pointer ${isCompleted ? 'bg-emerald-50/20 border-emerald-100/50' : 'bg-white border-slate-50 hover:border-blue-100'}`}
                 onClick={() => onTopicToggle(day.id, topic.title)}
               >
                 <div className={`w-6 h-6 sm:w-7 sm:h-7 rounded-lg border-2 flex items-center justify-center text-[9px] transition-all duration-500 flex-shrink-0 ${isCompleted ? 'bg-emerald-500 border-emerald-500 text-white rotate-[360deg]' : 'border-slate-200 bg-slate-50 group-hover:border-blue-400 group-hover:bg-white text-slate-300 font-black'}`}>
                   {isCompleted ? <i className="fas fa-check"></i> : idx + 1}
                 </div>
                 
                 <div className="mr-3 sm:mr-4 flex-1">
                    <span className={`text-xs sm:text-sm font-bold leading-snug ${isCompleted ? 'text-slate-300 line-through' : 'text-slate-700'}`}>
                      {topic.title}
                    </span>
                 </div>

                 <button 
                    onClick={(e) => { e.stopPropagation(); onExplain(topic.title, day.course); }}
                    className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-blue-500 hover:bg-blue-600 hover:text-white transition-all sm:opacity-0 group-hover:opacity-100"
                  >
                    <i className="fas fa-brain text-xs sm:text-sm"></i>
                 </button>
               </div>
             );
           })}
        </div>

        {/* Tip Box */}
        <div className="mt-8 p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-start gap-3">
           <div className="w-8 h-8 bg-white rounded-lg shadow-sm flex items-center justify-center text-blue-500 flex-shrink-0">
              <i className="fas fa-bolt text-[10px]"></i>
           </div>
           <p className="text-slate-500 text-[10px] sm:text-[11px] font-medium leading-relaxed">
             <span className="text-slate-700 font-black ml-1">تلميحة:</span>
             التطبيق العملي يثبت المعلومة 10 مرات أكثر من مجرد المشاهدة. لا تتخطى أي خطوة برمجية.
           </p>
        </div>
      </div>
    </div>
  );
};
