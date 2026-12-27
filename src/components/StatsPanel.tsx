import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChevronLeft, ChevronRight, CalendarRange, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  aggregateDateRange,
  aggregateGroups,
  plansInRange,
  planCompletion,
  type AggregateInputs,
  type MetricKey,
} from '@/lib/aggregate';
import {
  addDaysISO,
  formatChineseDate,
  formatMonthLabel,
  formatWeekRange,
  formatYearLabel,
  getMonthDates,
  getWeekDates,
  getYearMonths,
  shiftMonthISO,
  shiftYearISO,
} from '@/lib/date';
import { formatDuration, formatNumber } from '@/lib/metrics';
import { buildAutoSummary } from '@/lib/summary';
import DataBackupCard from '@/components/DataBackupCard';
import type {
  IExpressRecord,
  IFoodRecord,
  IDancePractice,
  IDancePlan,
  ICustomHabit,
  IDayLog,
  IHabitEntry,
  IJournalSettings,
} from '@/types/journal';
import { cn } from '@/lib/utils';

type Period = 'day' | 'week' | 'month' | 'year';

const PERIODS: Array<{ key: Period; label: string }> = [
  { key: 'day', label: '日' },
  { key: 'week', label: '周' },
  { key: 'month', label: '月' },
  { key: 'year', label: '年' },
];

const METRICS: Array<{
  key: MetricKey;
  label: string;
  unit: string;
  color: string;
  format: (value: number) => string;
}> = [
  { key: 'liveMinutes', label: '直播时长', unit: '分钟', color: '#8B6BC4', format: (v) => formatDuration(v) },
  { key: 'liveSessions', label: '直播场次', unit: '场', color: '#E9A46B', format: (v) => `${formatNumber(v)} 场` },
  { key: 'livePeak', label: '峰值在线', unit: '人', color: '#D88BB4', format: (v) => `${formatNumber(v)} 人` },
  { key: 'liveLikes', label: '点赞', unit: '个', color: '#C85A86', format: (v) => `${formatNumber(v)} 个` },
  { key: 'liveComments', label: '评论', unit: '条', color: '#B783C9', format: (v) => `${formatNumber(v)} 条` },
  { key: 'liveGifts', label: '礼物', unit: '个', color: '#E0A458', format: (v) => `${formatNumber(v)} 个` },
  { key: 'liveFollowers', label: '新增粉丝', unit: '人', color: '#6FA8C9', format: (v) => `${formatNumber(v)} 人` },
  { key: 'calories', label: '热量', unit: '千卡', color: '#C85A86', format: (v) => `${formatNumber(v)} 千卡` },
  { key: 'dogMinutes', label: '遛狗时长', unit: '分钟', color: '#7FA98C', format: (v) => formatDuration(v) },
  { key: 'dogCount', label: '遛狗次数', unit: '次', color: '#D8B45F', format: (v) => `${formatNumber(v)} 次` },
  { key: 'runningDistance', label: '跑步距离', unit: '公里', color: '#6FA8C9', format: (v) => `${formatNumber(v)} 公里` },
  { key: 'expressCount', label: '快递件数', unit: '件', color: '#B783C9', format: (v) => `${formatNumber(v)} 件` },
  { key: 'danceMinutes', label: '学舞时长', unit: '分钟', color: '#E07BA6', format: (v) => formatDuration(v) },
  { key: 'danceCount', label: '学舞次数', unit: '次', color: '#A98BD8', format: (v) => `${formatNumber(v)} 次` },
  { key: 'habitDone', label: '习惯完成', unit: '项次', color: '#7FA98C', format: (v) => `${formatNumber(v)} 项次` },
];

interface StatsPanelProps {
  anchorDate: string;
  foods: IFoodRecord[];
  dayLogs: Record<string, IDayLog>;
  expresses: IExpressRecord[];
  practices: IDancePractice[];
  habits: ICustomHabit[];
  entries: IHabitEntry[];
  plans: IDancePlan[];
  settings: IJournalSettings;
  onUpdateSettings: (patch: Partial<IJournalSettings>) => void;
  onSelectDate: (date: string) => void;
}

function previousDates(period: Period, anchor: string, dates: string[]): string[] {
  if (period === 'day') {
    return Array.from({ length: dates.length }, (_, index) =>
      addDaysISO(anchor, index - dates.length - 13),
    );
  }
  if (period === 'week') {
    return dates.map((date) => addDaysISO(date, -7));
  }
  if (period === 'month') {
    return dates.map((date) => shiftMonthISO(date, -1));
  }
  // year: previous year groups
  return getYearMonths(shiftYearISO(anchor, -1)).flatMap((group) => group.dates);
}

export default function StatsPanel({
  anchorDate,
  foods,
  dayLogs,
  expresses,
  practices,
  habits,
  entries,
  plans,
  settings,
  onUpdateSettings,
  onSelectDate,
}: StatsPanelProps) {
  const [period, setPeriod] = useState<Period>('week');
  const [offset, setOffset] = useState(0);
  const [metric, setMetric] = useState<MetricKey>('liveMinutes');

  const anchor =
    period === 'day'
      ? addDaysISO(anchorDate, offset)
      : period === 'week'
        ? addDaysISO(anchorDate, offset * 7)
        : period === 'month'
          ? shiftMonthISO(anchorDate, offset)
          : shiftYearISO(anchorDate, offset);

  const inputs: AggregateInputs = { foods, dayLogs, expresses, practices, habits, entries };

  let summary;
  let previousSummary = null;
  let chartPoints;
  let periodLabel = '';
  let dates: string[] = [];

  if (period === 'day') {
    dates = Array.from({ length: 14 }, (_, index) => addDaysISO(anchor, index - 13));
    const todayDates = [anchor];
    summary = aggregateDateRange(todayDates, inputs);
    previousSummary = aggregateDateRange(previousDates('day', anchor, todayDates), inputs);
    chartPoints = aggregateDateRange(dates, inputs).points;
    periodLabel = formatChineseDate(anchor);
  } else if (period === 'week') {
    dates = getWeekDates(anchor);
    summary = aggregateDateRange(dates, inputs);
    previousSummary = aggregateDateRange(previousDates('week', anchor, dates), inputs);
    chartPoints = summary.points;
    periodLabel = formatWeekRange(anchor);
  } else if (period === 'month') {
    dates = getMonthDates(anchor);
    summary = aggregateDateRange(dates, inputs);
    previousSummary = aggregateDateRange(previousDates('month', anchor, dates), inputs);
    chartPoints = summary.points;
    periodLabel = formatMonthLabel(anchor);
  } else {
    const groups = getYearMonths(anchor);
    dates = groups.flatMap((group) => group.dates);
    summary = aggregateGroups(groups, inputs);
    previousSummary = aggregateDateRange(previousDates('year', anchor, dates), inputs);
    chartPoints = summary.points;
    periodLabel = formatYearLabel(anchor);
  }

  const activeMetric = METRICS.find((item) => item.key === metric) ?? METRICS[0];

  const liveGoalSource =
    period === 'day'
      ? settings.dailyLiveGoalMinutes
      : period === 'week'
        ? (settings.weeklyLiveGoalMinutes ??
          (settings.dailyLiveGoalMinutes === null ? null : settings.dailyLiveGoalMinutes * 7))
        : null;
  const liveGoalIsDerived =
    period === 'week' &&
    settings.weeklyLiveGoalMinutes === null &&
    settings.dailyLiveGoalMinutes !== null;
  const liveTotal = summary.totals.liveMinutes;
  const liveGoalProgress =
    liveGoalSource === null ? 0 : Math.min(100, (liveTotal / liveGoalSource) * 100);

  const autoSummary = buildAutoSummary(
    summary,
    previousSummary,
    dates,
    dayLogs,
    settings,
    periodLabel,
  );

  const rangePlans = plansInRange(plans, dates);
  const completion = planCompletion(rangePlans);

  const compositionData = (
    [
      { name: '直播', value: summary.totals.liveMinutes, color: '#8B6BC4' },
      { name: '热量', value: summary.totals.calories / 60, color: '#C85A86' },
      { name: '遛狗', value: summary.totals.dogMinutes, color: '#7FA98C' },
      { name: '学舞', value: summary.totals.danceMinutes, color: '#E07BA6' },
      { name: '习惯', value: summary.totals.habitDone * 30, color: '#6FA8C9' },
    ] as const
  ).filter((item) => item.value > 0);

  function changePeriod(next: Period) {
    setPeriod(next);
    setOffset(0);
  }

  function shiftPeriod(direction: number) {
    setOffset((value) => value + direction);
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <CalendarRange className="h-4 w-4 text-primary" />
              汇总与趋势
            </CardTitle>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="icon" onClick={() => shiftPeriod(-1)} aria-label="上一周期">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" onClick={() => shiftPeriod(1)} aria-label="下一周期">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">{periodLabel}</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-4 gap-1 rounded-2xl bg-muted p-1">
            {PERIODS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => changePeriod(item.key)}
                className={cn(
                  'rounded-xl px-2 py-1.5 text-sm font-semibold transition-colors',
                  period === item.key
                    ? 'bg-card text-primary shadow-sm'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          {period === 'week' && (
            <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-muted/40 p-3">
              <span className="text-xs font-semibold">每周休息日</span>
              <Button
                size="sm"
                variant={settings.restWeekday === 6 ? 'default' : 'outline'}
                onClick={() =>
                  onUpdateSettings({ restWeekday: settings.restWeekday === 6 ? null : 6 })
                }
              >
                周六
              </Button>
              <Button
                size="sm"
                variant={settings.restWeekday === 0 ? 'default' : 'outline'}
                onClick={() =>
                  onUpdateSettings({ restWeekday: settings.restWeekday === 0 ? null : 0 })
                }
              >
                周日
              </Button>
              <Select
                value={
                  settings.restWeekday !== null && ![0, 6].includes(settings.restWeekday)
                    ? String(settings.restWeekday)
                    : ''
                }
                onValueChange={(value) => onUpdateSettings({ restWeekday: Number(value) })}
              >
                <SelectTrigger className="h-8 w-28">
                  <SelectValue placeholder="自定义" />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5].map((weekday) => (
                    <SelectItem key={weekday} value={String(weekday)}>
                      周{['一', '二', '三', '四', '五'][weekday - 1]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {settings.restWeekday !== null && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onUpdateSettings({ restWeekday: null })}
                >
                  清除
                </Button>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {METRICS.filter((item) =>
              ['liveMinutes', 'liveSessions', 'liveLikes', 'calories', 'danceMinutes', 'habitDone'].includes(item.key),
            ).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setMetric(item.key)}
                className={cn(
                  'rounded-2xl border p-3 text-left transition-all active:scale-95',
                  metric === item.key
                    ? 'border-primary/40 bg-primary/5 ring-1 ring-primary/20'
                    : 'border-border bg-card hover:border-primary/25',
                )}
              >
                <p className="text-[11px] text-muted-foreground">{item.label}</p>
                <p className="mt-1 truncate font-serif text-lg font-bold text-foreground">
                  {item.format(summary.totals[item.key])}
                </p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">
                  {period === 'day'
                    ? '当日合计'
                    : `日均 ${item.format(summary.averageActive[item.key])} · ${summary.activeDays} 天有记录`}
                </p>
              </button>
            ))}
          </div>

          {metric === 'liveMinutes' && liveGoalSource !== null && (
            <div className="rounded-2xl border border-accent/30 bg-accent/5 p-3">
              <div className="flex items-center justify-between gap-3 text-sm">
                <p className="font-semibold">
                  {period === 'day' ? '今日直播目标' : '本周直播目标'}
                  {liveGoalIsDerived && (
                    <span className="ml-1 text-[10px] font-normal text-muted-foreground">
                      按每日目标×7折算
                    </span>
                  )}
                </p>
                <span className="text-xs text-muted-foreground">
                  {formatDuration(liveTotal)} / {formatDuration(liveGoalSource)}
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-accent transition-all"
                  style={{ width: `${liveGoalProgress}%` }}
                />
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                {liveTotal >= liveGoalSource
                  ? '已达到当前目标，注意安排休息和直播后的吃饭、遛狗节奏。'
                  : `距离目标还差 ${formatDuration(Math.max(0, liveGoalSource - liveTotal))}；目标只用于观察节奏，不作为唯一评价标准。`}
              </p>
            </div>
          )}

          <div className="rounded-2xl border border-border bg-card p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-sm font-semibold">{activeMetric.label}趋势</p>
              <span className="text-xs text-muted-foreground">{activeMetric.unit}</span>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartPoints} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EAD9E6" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 10, fill: '#7A5A6B' }}
                    tickLine={false}
                    axisLine={{ stroke: '#EAD9E6' }}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: '#7A5A6B' }}
                    tickLine={false}
                    axisLine={false}
                    width={48}
                  />
                  <Tooltip
                    formatter={(value) => [
                      activeMetric.format(Number(value)),
                      activeMetric.label,
                    ]}
                    contentStyle={{
                      borderRadius: 14,
                      border: '1px solid #EAD9E6',
                      fontSize: 12,
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey={metric}
                    stroke={activeMetric.color}
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: activeMetric.color, strokeWidth: 0 }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {compositionData.length > 0 && (
            <div className="rounded-2xl border border-border bg-card p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-sm font-semibold">分类占比</p>
                <span className="text-xs text-muted-foreground">按本周期主要记录口径</span>
              </div>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={compositionData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={38}
                      outerRadius={64}
                      paddingAngle={3}
                      strokeWidth={0}
                    >
                      {compositionData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value, name) => [formatNumber(Number(value)), String(name)]}
                      contentStyle={{ borderRadius: 14, border: '1px solid #EAD9E6', fontSize: 12 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap gap-3 px-2">
                {compositionData.map((entry) => (
                  <span key={entry.name} className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <span className="h-2 w-2 rounded-full" style={{ background: entry.color }} />
                    {entry.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-border bg-muted/30 p-3">
            <div className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
              <Sparkles className="h-4 w-4 text-accent" />
              自动总结
            </div>
            <ul className="space-y-1.5">
              {autoSummary.lines.map((line, index) => (
                <li key={index} className="text-xs leading-relaxed text-foreground/80">
                  · {line}
                </li>
              ))}
            </ul>
            {rangePlans.length > 0 && (
              <p className="mt-2 text-[11px] text-muted-foreground">
                学舞计划：共 {completion.total} 项，已完成 {completion.done}、进行中 {completion.inProgress}、未开始 {completion.notStarted}、未完成 {completion.missed}，完成率 {completion.completionRate}%。
              </p>
            )}
          </div>

          {period !== 'year' && (
            <div className="space-y-2">
              <p className="text-sm font-semibold">{period === 'day' ? '当天明细 · 近 14 天趋势' : '本周期每日明细'}</p>
              {summary.points.map((point) => (
                <button
                  key={point.date}
                  type="button"
                  onClick={() => onSelectDate(point.date)}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-border bg-card px-3 py-2.5 text-left hover:border-primary/30 active:scale-[0.98]"
                >
                  <span className="text-xs font-medium">{formatChineseDate(point.date)}</span>
                  <span className="text-xs text-muted-foreground">
                    直播 {formatDuration(point.liveMinutes)} · {point.liveSessions} 场 ·{' '}
                    {formatNumber(point.calories)} 千卡 · 学舞 {formatDuration(point.danceMinutes)} · {point.expressCount} 件快递
                  </span>
                </button>
              ))}
            </div>
          )}

          {period === 'year' && (
            <div className="space-y-2">
              <p className="text-sm font-semibold">分月汇总</p>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartPoints} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EAD9E6" vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#7A5A6B' }} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: '#7A5A6B' }} tickLine={false} axisLine={false} width={48} />
                    <Tooltip
                      formatter={(value) => [activeMetric.format(Number(value)), activeMetric.label]}
                      contentStyle={{ borderRadius: 14, border: '1px solid #EAD9E6', fontSize: 12 }}
                    />
                    <Bar dataKey={metric} fill={activeMetric.color} radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <DataBackupCard />
    </div>
  );
}
