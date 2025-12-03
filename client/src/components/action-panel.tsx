import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { Play, Pause, Square, Coffee } from "lucide-react";
import { cn } from "@/lib/utils";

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

  return (
    <div className="grid grid-cols-2 gap-4 w-full max-w-2xl mx-auto p-4">
      <Button
        size="lg"
        variant={status === 'off' ? 'default' : 'outline'}
        className={cn(
          "h-32 text-xl flex flex-col gap-2 transition-all hover:scale-105",
          status === 'off' ? "bg-primary hover:bg-primary/90" : "opacity-50"
        )}
        onClick={startWork}
        disabled={status !== 'off'}
        data-testid="button-start-work"
      >
        <Play className="w-8 h-8" />
        {t('action.startWork')}
      </Button>

      <Button
        size="lg"
        variant={status === 'working' ? 'default' : 'outline'}
        className={cn(
          "h-32 text-xl flex flex-col gap-2 transition-all hover:scale-105",
          status === 'working' ? "bg-amber-500 hover:bg-amber-600 text-white" : "opacity-50"
        )}
        onClick={startBreak}
        disabled={status !== 'working'}
        data-testid="button-start-break"
      >
        <Coffee className="w-8 h-8" />
        {t('action.startBreak')}
      </Button>

      <Button
        size="lg"
        variant={status === 'break' ? 'default' : 'outline'}
        className={cn(
          "h-32 text-xl flex flex-col gap-2 transition-all hover:scale-105",
          status === 'break' ? "bg-green-600 hover:bg-green-700 text-white" : "opacity-50"
        )}
        onClick={endBreak}
        disabled={status !== 'break'}
        data-testid="button-end-break"
      >
        <Play className="w-8 h-8" />
        {t('action.endBreak')}
      </Button>

      <Button
        size="lg"
        variant="destructive"
        className={cn(
          "h-32 text-xl flex flex-col gap-2 transition-all hover:scale-105",
          status === 'working' || status === 'break' ? "" : "opacity-50"
        )}
        onClick={endWork}
        disabled={status === 'off'}
        data-testid="button-end-work"
      >
        <Square className="w-8 h-8" />
        {t('action.endWork')}
      </Button>
    </div>
  );
}
