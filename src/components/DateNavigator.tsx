import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { shiftISODate } from '@/lib/date';

interface DateNavigatorProps {
  date: string;
  onChange: (date: string) => void;
}

export default function DateNavigator({ date, onChange }: DateNavigatorProps) {
  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={() => onChange(shiftISODate(date, -1))}
        aria-label="前一天"
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>
      <Input
        type="date"
        value={date}
        onChange={(event) => event.target.value && onChange(event.target.value)}
        className="flex-1"
        aria-label="选择日期"
      />
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={() => onChange(shiftISODate(date, 1))}
        aria-label="后一天"
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}
