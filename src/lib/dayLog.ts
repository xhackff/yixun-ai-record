import type { IDayLog } from '@/types/journal';

function createLocalId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createEmptyDayLog(date: string): IDayLog {
  return {
    date,
    runningDistance: '',
    dogWalkMinutes: '',
    dogWalkCount: '',
    dogWalkDistance: '',
    dinnerSkipped: false,
    lunchSnack: false,
    liveStart: '',
    liveEnd: '',
    liveSessions: [],
    liveShortReasons: [],
    liveViewers: '',
    livePeak: '',
    liveLikes: '',
    liveComments: '',
    liveGifts: '',
    liveNewFollowers: '',
    postLive: {
      dogWalk: false,
      eat: false,
      playKing: false,
    },
    updatedAt: '',
  };
}

export function normalizeDayLog(date: string, input: Partial<IDayLog> | undefined): IDayLog {
  const empty = createEmptyDayLog(date);
  const merged: IDayLog = {
    ...empty,
    ...(input ?? {}),
    date,
    postLive: { ...empty.postLive, ...(input?.postLive ?? {}) },
    liveShortReasons: Array.isArray(input?.liveShortReasons) ? input!.liveShortReasons : [],
    liveSessions: Array.isArray(input?.liveSessions) ? input!.liveSessions : [],
  };

  if (merged.liveSessions.length === 0 && merged.liveStart && merged.liveEnd) {
    merged.liveSessions = [
      {
        id: createLocalId(),
        start: merged.liveStart,
        end: merged.liveEnd,
        viewers: merged.liveViewers,
        peak: merged.livePeak,
        likes: merged.liveLikes,
        comments: merged.liveComments,
        gifts: merged.liveGifts,
        newFollowers: merged.liveNewFollowers,
      },
    ];
  }

  return merged;
}
