import { useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Edit2, MessageSquare, Coffee } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useStore, TimeEntry, Break } from "@/lib/store";
import { format, differenceInMinutes, parseISO } from "date-fns";
import { EditEntryDialog } from "./edit-entry-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function TimeTable() {
  const { t } = useLanguage();
  const { entries, currentUser, getBreaksForEntry, fetchBreaks } = useStore();
  const [editingEntry, setEditingEntry] = useState<TimeEntry | null>(null);
  const [loadedBreaks, setLoadedBreaks] = useState<Set<string>>(new Set());

  // Filter entries for current user
  const userEntries = entries
    .filter(e => e.userId === currentUser?.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Load breaks for visible entries
  useEffect(() => {
    userEntries.forEach(entry => {
      if (!loadedBreaks.has(entry.id)) {
        fetchBreaks(entry.id);
        setLoadedBreaks(prev => new Set(prev).add(entry.id));
      }
    });
  }, [userEntries, loadedBreaks, fetchBreaks]);

  const formatTime = (isoString: string | null | undefined) => {
    if (!isoString) return '-';
    return format(parseISO(isoString), 'HH:mm');
  };

  const calculateTotalBreakMinutes = (entryBreaks: Break[]) => {
    return entryBreaks.reduce((total, b) => {
      if (b.startTime && b.endTime) {
        const start = parseISO(b.startTime);
        const end = parseISO(b.endTime);
        return total + differenceInMinutes(end, start);
      }
      return total;
    }, 0);
  };

  const calculateTotal = (entry: TimeEntry, entryBreaks: Break[]) => {
    if (!entry.startTime || !entry.endTime) return '-';
    const start = parseISO(entry.startTime);
    const end = parseISO(entry.endTime);
    let totalMinutes = differenceInMinutes(end, start);

    // Subtract all break times
    totalMinutes -= calculateTotalBreakMinutes(entryBreaks);

    if (totalMinutes < 0) totalMinutes = 0;

    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    return `${hours}h ${mins}m`;
  };

  const formatBreaksSummary = (entryBreaks: Break[]) => {
    if (entryBreaks.length === 0) return '-';
    
    const completedBreaks = entryBreaks.filter(b => b.endTime);
    const totalMinutes = calculateTotalBreakMinutes(completedBreaks);
    
    if (totalMinutes === 0 && completedBreaks.length === 0) {
      return entryBreaks.length > 0 ? '...' : '-';
    }
    
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    const count = entryBreaks.length;
    
    if (hours > 0) {
      return `${hours}h${mins}m (${count})`;
    }
    return `${mins}m (${count})`;
  };

  return (
    <>
      <div className="rounded-md border shadow-sm bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('table.date')}</TableHead>
              <TableHead>{t('table.start')}</TableHead>
              <TableHead className="hidden sm:table-cell">
                <div className="flex items-center gap-1">
                  <Coffee className="h-4 w-4" />
                  {t('action.startBreak')}
                </div>
              </TableHead>
              <TableHead>{t('table.end')}</TableHead>
              <TableHead className="text-right">{t('table.total')}</TableHead>
              <TableHead className="w-[100px] text-right">{t('table.notes')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {userEntries.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center h-24 text-muted-foreground">
                  No records found
                </TableCell>
              </TableRow>
            ) : (
              userEntries.map((entry) => {
                const entryBreaks = getBreaksForEntry(entry.id);
                return (
                  <TableRow key={entry.id} className="group hover:bg-muted/50 transition-colors">
                    <TableCell className="font-medium">{entry.date}</TableCell>
                    <TableCell className="font-mono">{formatTime(entry.startTime)}</TableCell>
                    <TableCell className="font-mono hidden sm:table-cell">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="cursor-help">{formatBreaksSummary(entryBreaks)}</span>
                          </TooltipTrigger>
                          {entryBreaks.length > 0 && (
                            <TooltipContent>
                              <div className="space-y-1">
                                {entryBreaks.map((b, i) => (
                                  <div key={b.id} className="text-xs">
                                    {i + 1}. {formatTime(b.startTime)} - {formatTime(b.endTime)}
                                  </div>
                                ))}
                              </div>
                            </TooltipContent>
                          )}
                        </Tooltip>
                      </TooltipProvider>
                    </TableCell>
                    <TableCell className="font-mono">{formatTime(entry.endTime)}</TableCell>
                    <TableCell className="font-mono text-right font-bold">{calculateTotal(entry, entryBreaks)}</TableCell>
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
                );
              })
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
