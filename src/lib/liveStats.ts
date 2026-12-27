import type { IDayLog } from '@/types/journal';
import { addDaysISO, formatShortWeekday } from '@/lib/date';
import { getDayLiveMinutes } from '@/lib/liveSessions';

export interface ILivePoint {
  date: string;
  label: string;
  minutes: number;
}

export interface ILivePeriodStat {
  points: ILivePoint[];
  sessions: number;
  totalMinutes: number;
  averageMinutes: number;
}

export function getLiveStats(
  dayLogs: Record<string, IDayLog>,
  endDate: string,
  days: number,
): ILivePeriodStat {
  const dates = Array.from({ length: days }, (_, index) =>
    addDaysISO(endDate, index - days + 1),
  );
  const points = dates.map((date) => {
    const log = dayLogs[date];
    return {
      date,
      label: formatShortWeekday(date),
      minutes: getDayLiveMinutes(log),
    };
  });
  const activePoints = points.filter((point) => point.minutes > 0);
  const totalMinutes = activePoints.reduce((sum, point) => sum + point.minutes, 0);
  return {
    points,
    sessions: activePoints.length,
    totalMinutes,
    averageMinutes: activePoints.length > 0 ? totalMinutes / activePoints.length : 0,
  };
}
