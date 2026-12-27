import type { IDayLog, IJournalSettings } from '@/types/journal';
import { getDayLiveMinutes, getDayLiveTotals, getFirstLiveStart } from '@/lib/liveSessions';
import { parseISODate } from '@/lib/date';

export interface ILiveAdvice {
  tone: 'good' | 'tip' | 'warn';
  title: string;
  detail: string;
}

function startMinutes(value: string) {
  if (!value) return null;
  const [hour, minute] = value.split(':').map(Number);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return null;
  return hour * 60 + minute;
}

export function buildLiveAdvice(
  log: IDayLog,
  recentLogs: IDayLog[],
  settings: IJournalSettings,
): ILiveAdvice[] {
  const advice: ILiveAdvice[] = [];
  const duration = getDayLiveMinutes(log);

  if (duration > 0) {
    if (duration < 60) {
      advice.push({
        tone: 'tip',
        title: '直播时长可以先稳定在 60–90 分钟',
        detail: '当前记录的时长偏短。若目标是培养固定观看习惯，可先选一个能持续的时段，不建议只靠偶尔加长。',
      });
    } else if (duration >= 120) {
      advice.push({
        tone: 'good',
        title: '今天的直播时长比较充足',
        detail: '结束后记得补水、起身活动，并把遛狗和吃饭安排进收尾流程，避免长时间连续直播。',
      });
    } else {
      advice.push({
        tone: 'tip',
        title: '时长处于可继续观察的区间',
        detail: '先连续记录几天，再看平均时长和观众互动变化，比单场时长更适合判断节奏是否稳定。',
      });
    }
  }

  const starts = recentLogs
    .map((item) => startMinutes(getFirstLiveStart(item)))
    .filter((value): value is number => value !== null);
  if (starts.length >= 3) {
    const average = starts.reduce((sum, value) => sum + value, 0) / starts.length;
    const variance = starts.reduce((sum, value) => sum + Math.abs(value - average), 0) / starts.length;
    if (variance > 30) {
      advice.push({
        tone: 'tip',
        title: '开播时间还可以更固定',
        detail: '最近几天的开始时间波动较大。可先选定一个固定开播时间，连续观察一周，再根据直播数据调整。',
      });
    }
  }

  if (settings.restWeekday !== null) {
    const weekday = parseISODate(log.date).getDay();
    if (weekday === settings.restWeekday) {
      advice.push({
        tone: 'good',
        title: '今天是你设定的休息日',
        detail: '可以把直播当作轻量陪伴，不强行拉长时长；休息和稳定更新同样影响长期状态。',
      });
    }
  } else {
    advice.push({
      tone: 'tip',
      title: '给每周安排一个固定休息日',
      detail: '在周汇总里选择周六、周日或自定义星期，系统会在对应日期提示休息节奏。',
    });
  }

  if (duration > 0) {
    const unfinished: string[] = [];
    if (!log.postLive.dogWalk) unfinished.push('遛狗');
    if (!log.postLive.eat) unfinished.push('吃饭');
    if (!log.postLive.playKing) unfinished.push('打王者');
    if (unfinished.length > 0) {
      advice.push({
        tone: 'warn',
        title: `直播后还有${unfinished.join('、')}未勾选`,
        detail: '可以把直播结束后的流程拆成固定清单：先遛狗或吃饭，再安排游戏放松，减少下播后一直拖延。',
      });
    }
  }

  const topics: string[] = [];
  if (log.postLive.dogWalk || Number(log.dogWalkMinutes) > 0) topics.push('遛狗日常');
  if (log.lunchSnack) topics.push('午饭和零食');
  if (log.postLive.playKing) topics.push('游戏陪伴');
  if (duration > 0) topics.push('直播幕后');
  if (topics.length > 0) {
    advice.push({
      tone: 'good',
      title: '可沉淀的生活类选题',
      detail: `今天可从这些真实片段里选一个：${topics.join('、')}。先拍具体细节，比如遛狗路线、零食口味或直播后的一顿饭。`,
    });
  }

  const totals = getDayLiveTotals(log);
  const hasLiveData = [
    totals.viewers,
    totals.peak,
    totals.likes,
    totals.comments,
    totals.gifts,
    totals.newFollowers,
  ].some((value) => value > 0);
  if (hasLiveData) {
    advice.push({
      tone: 'tip',
      title: '直播数据只做本机复盘',
      detail: '当前数字由你手动填写，不会自动读取抖音后台。后续若要自动同步，需要本人直播号授权和对应数据权限。',
    });
  }

  return advice.slice(0, 5);
}
