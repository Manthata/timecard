import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { Play, Square, Coffee } from "lucide-react";

export function ActionPanel() {
  const { t } = useLanguage();
  const { 
    startWork, 
    endWork, 
    startBreak, 
    endBreak, 
    getDailyStatus 
  } = useStore();

  const status = getDailyStatus();

  // State: Not working or work completed - show Start Work button
  if (status === 'off' || status === 'done') {
    return (
      <div className="flex justify-center w-full max-w-2xl mx-auto p-4">
        <Button
          size="lg"
          className="h-24 w-48 text-xl font-bold flex flex-col gap-2 transition-all hover:scale-105 bg-primary hover:bg-primary/90"
          onClick={startWork}
          data-testid="button-start-work"
        >
          <Play className="w-8 h-8" />
          {t('action.startWork')}
        </Button>
      </div>
    );
  }

  // State: On break - show only Resume button
  if (status === 'break') {
    return (
      <div className="flex justify-center w-full max-w-2xl mx-auto p-4">
        <Button
          size="lg"
          className="h-24 w-48 text-xl font-bold flex flex-col gap-2 transition-all hover:scale-105 bg-green-600 hover:bg-green-700 text-white"
          onClick={endBreak}
          data-testid="button-end-break"
        >
          <Play className="w-8 h-8" />
          {t('action.endBreak')}
        </Button>
      </div>
    );
  }

  // State: Working - show End Work and Start Break buttons
  return (
    <div className="flex justify-center gap-4 w-full max-w-2xl mx-auto p-4">
      <Button
        size="lg"
        className="h-24 w-40 text-xl font-bold flex flex-col gap-2 transition-all hover:scale-105 bg-primary hover:bg-primary/90"
        onClick={endWork}
        data-testid="button-end-work"
      >
        <Square className="w-8 h-8" />
        {t('action.endWork')}
      </Button>

      <Button
        size="lg"
        variant="outline"
        className="h-24 w-40 text-xl font-bold flex flex-col gap-2 transition-all hover:scale-105 border-2"
        onClick={startBreak}
        data-testid="button-start-break"
      >
        <Coffee className="w-8 h-8" />
        {t('action.startBreak')}
      </Button>
    </div>
  );
}
