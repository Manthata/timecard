import { Clock } from "@/components/clock";
import { ActionPanel } from "@/components/action-panel";
import { useStore } from "@/lib/store";
import { useLanguage } from "@/lib/i18n";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  const { getDailyStatus, currentUser } = useStore();
  const { t } = useLanguage();
  const status = getDailyStatus();

  const getStatusColor = () => {
    switch(status) {
      case 'working': return 'bg-blue-500 hover:bg-blue-600';
      case 'break': return 'bg-amber-500 hover:bg-amber-600';
      default: return 'bg-slate-500 hover:bg-slate-600';
    }
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-8 py-8 animate-in fade-in duration-500">
      <Card className="w-full max-w-4xl p-8 shadow-xl border-muted">
        <div className="flex flex-col items-center gap-6">
          <Badge className={`${getStatusColor()} text-white px-4 py-1 text-lg font-medium uppercase tracking-widest`}>
            {t(`status.${status}`)}
          </Badge>
          
          <Clock />
          
          <div className="w-full h-px bg-border my-4" />
          
          <ActionPanel />
        </div>
      </Card>

      <div className="text-muted-foreground text-sm text-center max-w-md">
        <p>Logged in as <span className="font-semibold text-foreground">{currentUser?.name}</span></p>
      </div>
    </div>
  );
}
