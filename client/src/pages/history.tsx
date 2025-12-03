import { TimeTable } from "@/components/time-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/lib/i18n";

export default function HistoryPage() {
  const { t } = useLanguage();
  
  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">{t('nav.history')}</h2>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('table.date')}</CardTitle>
        </CardHeader>
        <CardContent>
          <TimeTable />
        </CardContent>
      </Card>
    </div>
  );
}
