import type { IDayLog, ILiveSession } from '@/types/journal';
import { calculateLiveMinutes, parseDecimal } from '@/lib/metrics';

export function getLiveSessions(log: IDayLog | undefined): ILiveSession[] {
  if (!log) return [];
  if (Array.isArray(log.liveSessions) && log.liveSessions.length > 0) {
    return log.liveSessions;
  }
  if (log.liveStart && log.liveEnd) {
    return [
      {
        id: 'legacy-session',
        start: log.liveStart,
        end: log.liveEnd,
        viewers: log.liveViewers ?? '',
        peak: log.livePeak ?? '',
        likes: log.liveLikes ?? '',
        comments: log.liveComments ?? '',
        gifts: log.liveGifts ?? '',
        newFollowers: log.liveNewFollowers ?? '',
      },
    ];
  }
  return [];
}

export function getDayLiveMinutes(log: IDayLog | undefined): number {
  const sessions = getLiveSessions(log);
  if (sessions.length > 0) {
    return sessions.reduce((sum, session) => {
      return sum + (calculateLiveMinutes(session.start, session.end) ?? 0);
    }, 0);
  }
  return calculateLiveMinutes(log?.liveStart ?? '', log?.liveEnd ?? '') ?? 0;
}

export function getDayLiveSessionCount(log: IDayLog | undefined): number {
  return getLiveSessions(log).length;
}

export function getFirstLiveStart(log: IDayLog | undefined): string {
  return getLiveSessions(log)[0]?.start ?? log?.liveStart ?? '';
}

export interface ILiveDayTotals {
  viewers: number;
  peak: number;
  likes: number;
  comments: number;
  gifts: number;
  newFollowers: number;
}

export function getDayLiveTotals(log: IDayLog | undefined): ILiveDayTotals {
  const sessions = getLiveSessions(log);
  const totals: ILiveDayTotals = {
    viewers: 0,
    peak: 0,
    likes: 0,
    comments: 0,
    gifts: 0,
    newFollowers: 0,
  };
  if (sessions.length === 0) {
    totals.peak = parseDecimal(log?.livePeak ?? '');
    totals.likes = parseDecimal(log?.liveLikes ?? '');
    totals.comments = parseDecimal(log?.liveComments ?? '');
    totals.gifts = parseDecimal(log?.liveGifts ?? '');
    totals.newFollowers = parseDecimal(log?.liveNewFollowers ?? '');
    totals.viewers = parseDecimal(log?.liveViewers ?? '');
    return totals;
  }
  for (const session of sessions) {
    totals.viewers += parseDecimal(session.viewers);
    totals.peak = Math.max(totals.peak, parseDecimal(session.peak));
    totals.likes += parseDecimal(session.likes);
    totals.comments += parseDecimal(session.comments);
    totals.gifts += parseDecimal(session.gifts);
    totals.newFollowers += parseDecimal(session.newFollowers);
  }
  return totals;
}
