import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useStore, TimeEntry } from "@/lib/store";
import { useLanguage } from "@/lib/i18n";
import { parseISO, format } from "date-fns";

import { Textarea } from "@/components/ui/textarea";

const formSchema = z.object({
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  breakStartTime: z.string().optional(),
  breakEndTime: z.string().optional(),
  notes: z.string().optional(),
});

interface EditEntryDialogProps {
  entry: TimeEntry | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditEntryDialog({ entry, open, onOpenChange }: EditEntryDialogProps) {
  const { t } = useLanguage();
  const { entries } = useStore();
  const updateEntry = useStore((state: any) => state.updateEntry); 

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      startTime: "",
      endTime: "",
      breakStartTime: "",
      breakEndTime: "",
      notes: "",
    },
  });

  useEffect(() => {
    if (entry) {
      const formatForInput = (iso: string | null) => iso ? format(parseISO(iso), 'HH:mm') : '';
      form.reset({
        startTime: formatForInput(entry.startTime),
        endTime: formatForInput(entry.endTime),
        breakStartTime: formatForInput(entry.breakStartTime),
        breakEndTime: formatForInput(entry.breakEndTime),
        notes: entry.notes || "",
      });
    }
  }, [entry, form]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (!entry || !updateEntry) return;

    // Helper to convert HH:mm back to ISO string (keeping the same date)
    const updateTime = (originalIso: string | null, newTime: string | undefined) => {
      if (!newTime) return null;
      if (!originalIso) {
         // If there was no original time, use the entry date + new time
         const datePart = entry.date;
         return new Date(`${datePart}T${newTime}:00`).toISOString();
      }
      const date = parseISO(originalIso);
      const [hours, minutes] = newTime.split(':');
      date.setHours(parseInt(hours), parseInt(minutes));
      return date.toISOString();
    };

    const updatedEntry = {
      ...entry,
      startTime: updateTime(entry.startTime || new Date(`${entry.date}T09:00:00`).toISOString(), values.startTime),
      endTime: updateTime(entry.endTime, values.endTime),
      breakStartTime: updateTime(entry.breakStartTime, values.breakStartTime),
      breakEndTime: updateTime(entry.breakEndTime, values.breakEndTime),
      notes: values.notes,
    };

    updateEntry(updatedEntry);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Time Entry - {entry?.date}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="startTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('table.start')}</FormLabel>
                    <FormControl>
                      <Input type="time" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="endTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('table.end')}</FormLabel>
                    <FormControl>
                      <Input type="time" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="breakStartTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('table.breakStart')}</FormLabel>
                    <FormControl>
                      <Input type="time" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="breakEndTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('table.breakEnd')}</FormLabel>
                    <FormControl>
                      <Input type="time" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('table.notes')}</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Add notes here..." 
                      className="resize-none" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="submit">Save changes</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
