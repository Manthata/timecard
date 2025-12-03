import { useEffect, useState } from "react";
import { useLanguage } from "@/lib/i18n";
import { format } from "date-fns";
import { ja, enUS } from "date-fns/locale";

export function Clock() {
  const [time, setTime] = useState(new Date());
  const { language, t } = useLanguage();

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const locale = language === 'ja' ? ja : enUS;
  const dateStr = format(time, language === 'ja' ? 'yyyy年MM月dd日 EEEE' : 'EEEE, MMMM do, yyyy', { locale });
  const timeStr = format(time, 'HH:mm:ss');

  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-4 select-none" data-testid="display-clock">
      <div className="text-xl text-muted-foreground font-medium" data-testid="text-date">
        {dateStr}
      </div>
      <div className="text-7xl sm:text-9xl font-mono font-bold tracking-tighter text-foreground tabular-nums" data-testid="text-time">
        {timeStr}
      </div>
      
      {/* Analog Clock Representation (CSS only for simplicity) */}
      <div className="relative w-32 h-32 rounded-full border-4 border-border mt-8 hidden sm:block shadow-inner bg-background">
        {/* Hour Hand */}
        <div 
          className="absolute left-1/2 bottom-1/2 w-1.5 h-10 bg-foreground origin-bottom rounded-full -translate-x-1/2"
          style={{ transform: `translateX(-50%) rotate(${time.getHours() * 30 + time.getMinutes() / 2}deg)` }}
        />
        {/* Minute Hand */}
        <div 
          className="absolute left-1/2 bottom-1/2 w-1 h-14 bg-muted-foreground origin-bottom rounded-full -translate-x-1/2"
          style={{ transform: `translateX(-50%) rotate(${time.getMinutes() * 6}deg)` }}
        />
        {/* Second Hand */}
         <div 
          className="absolute left-1/2 bottom-1/2 w-0.5 h-14 bg-primary origin-bottom rounded-full -translate-x-1/2"
          style={{ transform: `translateX(-50%) rotate(${time.getSeconds() * 6}deg)` }}
        />
        {/* Center Dot */}
        <div className="absolute top-1/2 left-1/2 w-3 h-3 bg-primary rounded-full -translate-x-1/2 -translate-y-1/2 ring-2 ring-background" />
      </div>
    </div>
  );
}
