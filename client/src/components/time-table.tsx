import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Edit2, MessageSquare } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useStore, TimeEntry } from "@/lib/store";
import { format, differenceInMinutes, parseISO } from "date-fns";
import { EditEntryDialog } from "./edit-entry-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function TimeTable() {
  const { t, language } = useLanguage();
  const { entries, currentUser } = useStore();
  const [editingEntry, setEditingEntry] = useState<TimeEntry | null>(null);

  // Filter entries for current user (Admin view could show all)
  const userEntries = entries
    .filter(e => e.userId === currentUser?.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const formatTime = (isoString: string | null) => {
    if (!isoString) return '-';
    return format(parseISO(isoString), 'HH:mm');
  };

  const calculateTotal = (entry: any) => {
    if (!entry.startTime || !entry.endTime) return '-';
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
    return `${hours}h ${mins}m`;
  };

  return (
    <>
      <div className="rounded-md border shadow-sm bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('table.date')}</TableHead>
              <TableHead>{t('table.start')}</TableHead>
              <TableHead className="hidden sm:table-cell">{t('table.breakStart')}</TableHead>
              <TableHead className="hidden sm:table-cell">{t('table.breakEnd')}</TableHead>
              <TableHead>{t('table.end')}</TableHead>
              <TableHead className="text-right">{t('table.total')}</TableHead>
              <TableHead className="w-[100px] text-right">{t('table.notes')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {userEntries.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center h-24 text-muted-foreground">
                  No records found
                </TableCell>
              </TableRow>
            ) : (
              userEntries.map((entry) => (
                <TableRow key={entry.id} className="group hover:bg-muted/50 transition-colors">
                  <TableCell className="font-medium">{entry.date}</TableCell>
                  <TableCell className="font-mono">{formatTime(entry.startTime)}</TableCell>
                  <TableCell className="font-mono hidden sm:table-cell">{formatTime(entry.breakStartTime)}</TableCell>
                  <TableCell className="font-mono hidden sm:table-cell">{formatTime(entry.breakEndTime)}</TableCell>
                  <TableCell className="font-mono">{formatTime(entry.endTime)}</TableCell>
                  <TableCell className="font-mono text-right font-bold">{calculateTotal(entry)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      {entry.notes && (
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <MessageSquare className="h-4 w-4 text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="max-w-xs text-wrap">{entry.notes}</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      )}
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => setEditingEntry(entry)}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      
      <EditEntryDialog 
        entry={editingEntry} 
        open={!!editingEntry} 
        onOpenChange={(open) => !open && setEditingEntry(null)} 
      />
    </>
  );
}
