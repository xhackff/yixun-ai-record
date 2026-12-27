import type { IDancePractice, IDancePlan } from '@/types/journal';
import { parseDecimal } from '@/lib/metrics';

export function practicesForDate(practices: IDancePractice[], date: string) {
  return practices.filter((practice) => practice.date === date);
}

export function practicesForRange(practices: IDancePractice[], dates: string[]) {
  const set = new Set(dates);
  return practices.filter((practice) => set.has(practice.date));
}

export function minutesForPractices(practices: IDancePractice[]): number {
  return practices.reduce((sum, practice) => sum + parseDecimal(practice.minutes), 0);
}

export function plansInRange(plans: IDancePlan[], dates: string[]): IDancePlan[] {
  const set = new Set(dates);
  return plans.filter((plan) => !plan.targetDate || set.has(plan.targetDate));
}

export interface IPlanCompletion {
  total: number;
  done: number;
  inProgress: number;
  notStarted: number;
  missed: number;
  completionRate: number;
}

export function planCompletion(plans: IDancePlan[]): IPlanCompletion {
  const total = plans.length;
  const done = plans.filter((plan) => plan.status === 'done').length;
  const inProgress = plans.filter((plan) => plan.status === 'in-progress').length;
  const notStarted = plans.filter((plan) => plan.status === 'not-started').length;
  const missed = plans.filter((plan) => plan.status === 'missed').length;
  return {
    total,
    done,
    inProgress,
    notStarted,
    missed,
    completionRate: total > 0 ? Math.round((done / total) * 100) : 0,
  };
}
