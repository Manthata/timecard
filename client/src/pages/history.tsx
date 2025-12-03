import { TimeTable } from "@/components/time-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { format, differenceInMinutes, parseISO } from "date-fns";

export default function HistoryPage() {
  const { t } = useLanguage();
  const { entries, currentUser } = useStore();

  const handleExport = () => {
    if (!currentUser) return;

    const userEntries = entries
      .filter(e => e.userId === currentUser.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const csvHeader = [
      "Date",
      "Start Work",
      "Break Start",
      "Break End",
      "End Work",
      "Total Hours",
      "Notes"
    ].join(",");

    const formatTime = (isoString: string | null) => {
      if (!isoString) return "";
      return format(parseISO(isoString), 'HH:mm');
    };

    const calculateTotal = (entry: any) => {
      if (!entry.startTime || !entry.endTime) return "0:00";
      const start = parseISO(entry.startTime);
      const end = parseISO(entry.endTime);
      let totalMinutes = differenceInMinutes(end, start);

      if (entry.breakStartTime && entry.breakEndTime) {
        const breakStart = parseISO(entry.breakStartTime);
        const breakEnd = parseISO(entry.breakEndTime);
        totalMinutes -= differenceInMinutes(breakEnd, breakStart);
      }
      
      if (totalMinutes < 0) totalMinutes = 0;

      const hours = Math.floor(totalMinutes / 60);
      const mins = totalMinutes % 60;
      return `${hours}:${mins.toString().padStart(2, '0')}`;
    };

    const csvRows = userEntries.map(entry => {
      return [
        entry.date,
        formatTime(entry.startTime),
        formatTime(entry.breakStartTime),
        formatTime(entry.breakEndTime),
        formatTime(entry.endTime),
        calculateTotal(entry),
        `"${(entry.notes || "").replace(/"/g, '""')}"` // Escape quotes in notes
      ].join(",");
    });

    const csvContent = [csvHeader, ...csvRows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `timecard_${currentUser.name}_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">{t('nav.history')}</h2>
        <Button variant="outline" onClick={handleExport} data-testid="button-export-csv">
          <Download className="w-4 h-4 mr-2" />
          Export CSV
        </Button>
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
