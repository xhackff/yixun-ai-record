import {
  Clock,
  Dog,
  Flame,
  Footprints,
  Music,
  NotebookPen,
  Package,
  Sparkles,
  Timer,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MEAL_TYPES, type IDayLog, type IFoodRecord } from '@/types/journal';
import { formatChineseDate } from '@/lib/date';
import { formatDuration, formatNumber, parseDecimal } from '@/lib/metrics';
import { getDayLiveMinutes, getDayLiveSessionCount } from '@/lib/liveSessions';
import { cn } from '@/lib/utils';

interface DailySummaryProps {
  date: string;
  foods: IFoodRecord[];
  dayLog: IDayLog;
  expressCount: number;
  danceMinutes: number;
  danceCount: number;
  habitDone: number;
  noteCount: number;
  dailyGoal: number | null;
}

function MetricTile({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Flame;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-primary-foreground/15 bg-primary-foreground/10 p-3">
      <div className="flex items-center gap-1.5 text-[11px] text-primary-foreground/75">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </div>
      <p className="mt-1.5 text-sm font-bold leading-tight text-primary-foreground">{value}</p>
    </div>
  );
}

function HabitPill({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <Badge
      variant={active ? 'default' : 'outline'}
      className={cn(
        'rounded-full px-2.5 py-1 text-[11px] font-medium',
        active
          ? 'border-primary-foreground/20 bg-primary-foreground text-primary'
          : 'border-primary-foreground/20 bg-transparent text-primary-foreground/70',
      )}
    >
      {children}
    </Badge>
  );
}

export default function DailySummary({
  date,
  foods,
  dayLog,
  expressCount,
  danceMinutes,
  danceCount,
  habitDone,
  noteCount,
  dailyGoal,
}: DailySummaryProps) {
  const totalCalories = foods.reduce((sum, food) => sum + food.calories, 0);
  const liveMinutes = getDayLiveMinutes(dayLog);
  const liveSessions = getDayLiveSessionCount(dayLog);
  const dogMinutes = parseDecimal(dayLog.dogWalkMinutes);
  const dogCount = parseDecimal(dayLog.dogWalkCount);
  const runningDistance = parseDecimal(dayLog.runningDistance);

  const goalGap = dailyGoal === null ? null : Math.max(0, dailyGoal - liveMinutes);

  const mealRows = MEAL_TYPES.map((meal) => ({
    meal,
    calories: foods
      .filter((food) => food.meal === meal)
      .reduce((sum, food) => sum + food.calories, 0),
  }));
  const maxMeal = Math.max(1, ...mealRows.map((row) => row.calories));

  return (
    <Card className="overflow-hidden border-primary/20 bg-primary text-primary-foreground shadow-md">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-primary-foreground/75">{formatChineseDate(date)}</p>
            <div className="mt-1.5 flex items-end gap-1.5">
              <span className="font-serif text-5xl font-extrabold leading-none tracking-tight">
                {formatDuration(liveMinutes)}
              </span>
              <span className="mb-1 text-sm text-primary-foreground/80">直播 · {formatNumber(liveSessions)} 场</span>
            </div>
            <p className="mt-2 text-xs text-primary-foreground/75">
              {dailyGoal === null
                ? '未设置每日直播目标'
                : goalGap === 0
                  ? '已达到今日直播目标'
                  : `距目标还差 ${formatDuration(goalGap)}`}
              {' · '}{foods.length} 条饮食 · {expressCount} 件快递
            </p>
          </div>
          <div className="rounded-2xl bg-primary-foreground/15 p-3">
            <Timer className="h-6 w-6" />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <MetricTile icon={Flame} label="热量" value={`${formatNumber(totalCalories)} 千卡`} />
          <MetricTile icon={Dog} label="遛狗时长" value={formatDuration(dogMinutes || null)} />
          <MetricTile icon={Dog} label="遛狗次数" value={`${formatNumber(dogCount)} 次`} />
          <MetricTile
            icon={Footprints}
            label="跑步距离"
            value={`${formatNumber(runningDistance)} 公里`}
          />
          <MetricTile
            icon={Music}
            label="学舞"
            value={`${formatNumber(danceCount)} 次 · ${formatDuration(danceMinutes)}`}
          />
          <MetricTile
            icon={Sparkles}
            label="习惯完成"
            value={`${formatNumber(habitDone)} 项次`}
          />
          <MetricTile icon={Package} label="快递" value={`${expressCount} 件`} />
          <MetricTile icon={NotebookPen} label="备忘" value={`${formatNumber(noteCount)} 条`} />
          <MetricTile
            icon={Clock}
            label="直播时段"
            value={
              dayLog.liveSessions.length > 0 || (dayLog.liveStart && dayLog.liveEnd)
                ? '见下方场次'
                : '未填写'
            }
          />
        </div>

        <div className="mt-5 space-y-3">
          {mealRows.map((row) => (
            <div key={row.meal}>
              <div className="flex items-center justify-between text-[11px] text-primary-foreground/80">
                <span>{row.meal}</span>
                <span>{formatNumber(row.calories)} 千卡</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-primary-foreground/20">
                <div
                  className="h-full rounded-full bg-primary-foreground transition-all duration-300"
                  style={{ width: `${(row.calories / maxMeal) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <HabitPill active={dayLog.dinnerSkipped}>晚饭不吃</HabitPill>
          <HabitPill active={dayLog.lunchSnack}>午饭吃零食</HabitPill>
          <HabitPill active={dayLog.postLive.dogWalk}>直播后遛狗</HabitPill>
          <HabitPill active={dayLog.postLive.eat}>直播后吃饭</HabitPill>
          <HabitPill active={dayLog.postLive.playKing}>直播后打王者</HabitPill>
        </div>
      </CardContent>
    </Card>
  );
}
