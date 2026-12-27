import type { IDayLog, IJournalSettings } from '@/types/journal';
import type { IPeriodSummary, MetricKey } from '@/lib/aggregate';
import { getDayLiveMinutes } from '@/lib/liveSessions';
import { formatDuration, formatNumber } from '@/lib/metrics';

export interface IComparison {
  hasPrevious: boolean;
  percentChange: number | null;
  direction: 'up' | 'down' | 'flat' | 'none';
  note: string;
}

function compare(current: number, previous: number): IComparison {
  if (!Number.isFinite(previous) || previous <= 0) {
    return {
      hasPrevious: false,
      percentChange: null,
      direction: 'none',
      note: '暂无可比历史数据，本周期为首期记录。',
    };
  }
  const diff = current - previous;
  const percent = (diff / previous) * 100;
  const direction: IComparison['direction'] =
    diff > 0.5 ? 'up' : diff < -0.5 ? 'down' : 'flat';
  const note =
    direction === 'flat'
      ? '与上一周期基本持平。'
      : direction === 'up'
        ? `较上一周期增加 ${formatNumber(diff)}（${formatNumber(percent)}%）。`
        : `较上一周期减少 ${formatNumber(Math.abs(diff))}（${formatNumber(percent)}%）。`;
  return { hasPrevious: true, percentChange: percent, direction, note };
}

export interface IPeriodAutoSummary {
  lines: string[];
  liveStreak: number;
  liveMaxDay: string;
  liveMinDay: string;
}

export function buildAutoSummary(
  summary: IPeriodSummary,
  previous: IPeriodSummary | null,
  dates: string[],
  dayLogs: Record<string, IDayLog>,
  settings: IJournalSettings,
  periodLabel: string,
): IPeriodAutoSummary {
  const lines: string[] = [];
  const { totals, averageActive, activeDays } = summary;

  lines.push(
    `${periodLabel}共 ${dates.length} 天，其中 ${activeDays} 天有记录；直播合计 ${formatDuration(totals.liveMinutes)}，共 ${formatNumber(totals.liveSessions)} 场。`,
  );

  if (totals.liveSessions > 0) {
    lines.push(
      `场均直播 ${formatDuration(averageActive.liveSessions > 0 ? totals.liveMinutes / totals.liveSessions : 0)}；互动合计：点赞 ${formatNumber(totals.liveLikes)}、评论 ${formatNumber(totals.liveComments)}、礼物 ${formatNumber(totals.liveGifts)}、新增粉丝 ${formatNumber(totals.liveFollowers)}。`,
    );
  }

  if (totals.calories > 0) {
    lines.push(
      `饮食合计 ${formatNumber(totals.calories)} 千卡；遛狗 ${formatDuration(totals.dogMinutes)}、跑步 ${formatNumber(totals.runningDistance)} 公里；快递 ${formatNumber(totals.expressCount)} 件。`,
    );
  }

  if (totals.danceMinutes > 0 || totals.danceCount > 0) {
    lines.push(
      `学舞练习 ${formatNumber(totals.danceCount)} 次，合计 ${formatDuration(totals.danceMinutes)}。`,
    );
  }

  if (totals.habitDone > 0) {
    lines.push(`自定义习惯完成 ${formatNumber(totals.habitDone)} 项次。`);
  }

  const liveCompare = previous
    ? compare(totals.liveMinutes, previous.totals.liveMinutes)
    : compare(totals.liveMinutes, 0);
  lines.push(`直播时长：${liveCompare.note}`);

  // 最高 / 最低直播日
  const activePoints = summary.points.filter((point) => point.liveMinutes > 0);
  let liveMaxDay = '—';
  let liveMinDay = '—';
  if (activePoints.length > 0) {
    const max = activePoints.reduce((a, b) => (a.liveMinutes >= b.liveMinutes ? a : b));
    const min = activePoints.reduce((a, b) => (a.liveMinutes <= b.liveMinutes ? a : b));
    liveMaxDay = `${max.label}（${formatDuration(max.liveMinutes)}）`;
    liveMinDay = `${min.label}（${formatDuration(min.liveMinutes)}）`;
    lines.push(`直播最长：${liveMaxDay}；最短：${liveMinDay}。`);
  } else {
    lines.push('本周期暂无直播时长记录。');
  }

  // 连续达标天数（每日目标）
  let liveStreak = 0;
  const goal = settings.dailyLiveGoalMinutes;
  if (goal !== null && goal > 0) {
    for (let index = dates.length - 1; index >= 0; index -= 1) {
      const log = dayLogs[dates[index]];
      const minutes = getDayLiveMinutes(log);
      if (minutes >= goal) {
        liveStreak += 1;
      } else if (minutes > 0) {
        break;
      } else {
        break;
      }
    }
    lines.push(`连续达标 ${liveStreak} 天（每日目标 ${formatDuration(goal)}）。`);
  } else {
    lines.push('未设置每日直播目标，暂不计算连续达标天数。');
  }

  // 趋势提示
  if (activePoints.length >= 3) {
    const firstHalf = activePoints.slice(0, Math.ceil(activePoints.length / 2));
    const secondHalf = activePoints.slice(Math.ceil(activePoints.length / 2));
    const firstAvg = firstHalf.reduce((s, p) => s + p.liveMinutes, 0) / Math.max(1, firstHalf.length);
    const secondAvg = secondHalf.reduce((s, p) => s + p.liveMinutes, 0) / Math.max(1, secondHalf.length);
    if (secondAvg > firstAvg * 1.15) {
      lines.push('后半段直播时长较前半段有所上升，节奏在逐步稳定。');
    } else if (secondAvg < firstAvg * 0.85) {
      lines.push('后半段直播时长有所回落，可关注休息状态与开播时间是否稳定。');
    } else {
      lines.push('直播时长前后两段基本平稳。');
    }
  }

  return { lines, liveStreak, liveMaxDay, liveMinDay };
}

export function metricLabel(key: MetricKey): string {
  const labels: Record<MetricKey, string> = {
    calories: '热量',
    liveMinutes: '直播时长',
    liveSessions: '直播场次',
    livePeak: '峰值在线',
    liveLikes: '点赞',
    liveComments: '评论',
    liveGifts: '礼物',
    liveFollowers: '新增粉丝',
    dogMinutes: '遛狗时长',
    dogCount: '遛狗次数',
    runningDistance: '跑步距离',
    expressCount: '快递件数',
    danceMinutes: '学舞时长',
    danceCount: '学舞次数',
    habitDone: '习惯完成',
  };
  return labels[key];
}
