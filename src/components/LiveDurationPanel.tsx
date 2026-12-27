import { useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Clock, Plus, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { getWeekDates } from '@/lib/date';
import { formatDuration } from '@/lib/metrics';
import { getLiveStats } from '@/lib/liveStats';
import { getDayLiveMinutes } from '@/lib/liveSessions';
import type { IDayLog, IJournalSettings } from '@/types/journal';

interface LiveDurationPanelProps {
  date: string;
  log: IDayLog;
  dayLogs: Record<string, IDayLog>;
  settings: IJournalSettings;
  onUpdateSettings: (patch: Partial<IJournalSettings>) => void;
  onChangeLog: (patch: Partial<IDayLog>) => void;
}

const REASON_OPTIONS = ['休息', '遛狗', '吃饭', '状态', '设备/网络', '其他'];

export default function LiveDurationPanel({
  date,
  log,
  dayLogs,
  settings,
  onUpdateSettings,
  onChangeLog,
}: LiveDurationPanelProps) {
  const [rangeDays, setRangeDays] = useState<7 | 30>(7);
  const [customReason, setCustomReason] = useState('');

  const currentMinutes = getDayLiveMinutes(log);
  const stats = getLiveStats(dayLogs, date, rangeDays);
  const weekDates = getWeekDates(date);
  const weekMinutes = weekDates.reduce((sum, itemDate) => {
    const itemLog = dayLogs[itemDate];
    return sum + getDayLiveMinutes(itemLog);
  }, 0);

  const dailyGoal = settings.dailyLiveGoalMinutes;
  const weeklyGoal = settings.weeklyLiveGoalMinutes;
  const dailyGap = dailyGoal === null ? null : Math.max(0, dailyGoal - currentMinutes);
  const weeklyGap = weeklyGoal === null ? null : Math.max(0, weeklyGoal - weekMinutes);
  const dailyProgress = dailyGoal ? Math.min(100, (currentMinutes / dailyGoal) * 100) : 0;
  const weeklyProgress = weeklyGoal ? Math.min(100, (weekMinutes / weeklyGoal) * 100) : 0;

  const reasons = log.liveShortReasons ?? [];

  function toggleReason(reason: string) {
    onChangeLog({
      liveShortReasons: reasons.includes(reason)
        ? reasons.filter((item) => item !== reason)
        : [...reasons, reason],
    });
  }

  function addCustomReason() {
    const value = customReason.trim();
    if (!value || reasons.includes(value)) {
      setCustomReason('');
      return;
    }
    onChangeLog({ liveShortReasons: [...reasons, value] });
    setCustomReason('');
  }

  const gentleMessage =
    currentMinutes === 0
      ? '今天还没有记录直播时长。没开播或忘记填都没关系，之后补填即可。'
      : dailyGoal === null
        ? '先设置一个你愿意持续执行的每日目标；4 小时、6 小时只是可选参考，不是统一标准。'
        : currentMinutes >= dailyGoal
          ? '今天已经达到目标，结束后记得喝水、遛狗和按时吃饭。'
          : `距离今日目标还差 ${formatDuration(dailyGap)}。不必硬凑时长，也可以把下一场拆成更稳定的短时段。`;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Clock className="h-4 w-4 text-primary" />
          直播时长反馈
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="rounded-2xl bg-primary/5 p-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-xs text-muted-foreground">今日时长（{stats.sessions} 场合计）</p>
              <p className="mt-1 font-serif text-3xl font-extrabold text-primary">
                {formatDuration(currentMinutes)}
              </p>
            </div>
            <div className="text-right text-xs text-muted-foreground">
              <p>近{rangeDays}天 {stats.sessions} 场</p>
              <p className="mt-1">场均 {formatDuration(stats.averageMinutes)}</p>
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{gentleMessage}</p>
          {dailyGoal !== null && (
            <div className="mt-3">
              <div className="flex justify-between text-[11px] text-muted-foreground">
                <span>每日目标 {formatDuration(dailyGoal)}</span>
                <span>
                  {dailyGap === 0
                    ? '已完成'
                    : `还差 ${formatDuration(dailyGap)}`}
                </span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${dailyProgress}%` }} />
              </div>
            </div>
          )}
        </div>

        <div className="space-y-3 rounded-2xl border border-border bg-muted/30 p-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <Label className="text-sm font-semibold">提醒时间</Label>
              <p className="mt-0.5 text-[11px] text-muted-foreground">由你自行设置，不使用默认时间。</p>
            </div>
            <Switch
              checked={settings.reminderEnabled && Boolean(settings.reminderTime)}
              disabled={!settings.reminderTime}
              onCheckedChange={(checked) => onUpdateSettings({ reminderEnabled: checked })}
              aria-label="启用直播提醒"
            />
          </div>
          <Input
            type="time"
            value={settings.reminderTime}
            onChange={(event) =>
              onUpdateSettings({
                reminderTime: event.target.value,
                reminderEnabled: event.target.value ? settings.reminderEnabled : false,
              })
            }
          />
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            当前版本只在本机保存提醒偏好；关闭浏览器或手机后台后是否能准时通知，需要后续单独验证 PWA 通知能力，暂不承诺后台推送。
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">每日目标（分钟）</Label>
            <Input
              type="number"
              min="0"
              placeholder="设置每日目标"
              value={dailyGoal ?? ''}
              onChange={(event) =>
                onUpdateSettings({
                  dailyLiveGoalMinutes: event.target.value ? Number(event.target.value) : null,
                })
              }
            />
            <div className="flex gap-1.5">
              {[240, 360].map((value) => (
                <Button
                  key={value}
                  type="button"
                  size="sm"
                  variant={dailyGoal === value ? 'default' : 'outline'}
                  className="h-7 flex-1 px-1 text-[11px]"
                  onClick={() => onUpdateSettings({ dailyLiveGoalMinutes: value })}
                >
                  参考 {value / 60}小时
                </Button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">每周目标（分钟）</Label>
            <Input
              type="number"
              min="0"
              placeholder="可选"
              value={weeklyGoal ?? ''}
              onChange={(event) =>
                onUpdateSettings({
                  weeklyLiveGoalMinutes: event.target.value ? Number(event.target.value) : null,
                })
              }
            />
            {weeklyGoal !== null && (
              <div className="pt-1">
                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span>本周 {formatDuration(weekMinutes)}</span>
                  <span>{weeklyGap === 0 ? '已完成' : `差 ${formatDuration(weeklyGap)}`}</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${weeklyProgress}%` }} />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold">近{rangeDays}天趋势</p>
          <div className="flex gap-1 rounded-full bg-muted p-1">
            {[7, 30].map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => setRangeDays(days as 7 | 30)}
                className={cn(
                  'rounded-full px-2.5 py-1 text-[11px] font-semibold',
                  rangeDays === days ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground',
                )}
              >
                {days}天
              </button>
            ))}
          </div>
        </div>
        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={stats.points} margin={{ top: 8, right: 10, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EAD9E6" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 9, fill: '#7A5A6B' }} tickLine={false} axisLine={{ stroke: '#EAD9E6' }} />
              <YAxis tick={{ fontSize: 9, fill: '#7A5A6B' }} tickLine={false} axisLine={false} width={42} />
              <Tooltip
                formatter={(value) => [formatDuration(Number(value)), '直播时长']}
                contentStyle={{ borderRadius: 14, border: '1px solid #EAD9E6', fontSize: 12 }}
              />
              <Line type="monotone" dataKey="minutes" stroke="#8B6BC4" strokeWidth={2.5} dot={{ r: 2.5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-2">
          <p className="flex items-center gap-1.5 text-sm font-semibold">
            <Target className="h-4 w-4 text-accent" />
            今天时长缩短的原因
          </p>
          <div className="flex flex-wrap gap-2">
            {REASON_OPTIONS.map((reason) => (
              <Button
                key={reason}
                type="button"
                size="sm"
                variant={reasons.includes(reason) ? 'default' : 'outline'}
                onClick={() => toggleReason(reason)}
              >
                {reason}
              </Button>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              value={customReason}
              placeholder="自定义原因，例如：网络不稳、想早点休息"
              onChange={(event) => setCustomReason(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  addCustomReason();
                }
              }}
            />
            <Button type="button" variant="outline" size="icon" onClick={addCustomReason} aria-label="添加自定义原因">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          {reasons.length > 0 && (
            <p className="text-xs text-muted-foreground">已记录：{reasons.join('、')}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
