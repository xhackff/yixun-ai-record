import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CalendarPlus, Music, Pencil, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import DancePlanDialog from '@/components/dance/DancePlanDialog';
import DancePracticeDialog from '@/components/dance/DancePracticeDialog';
import {
  DANCE_STATUS_LABELS,
  type DancePlanInput,
  type DancePracticeInput,
  type IDancePlan,
  type IDancePractice,
} from '@/types/journal';
import { formatChineseDate, formatShortWeekday, getWeekDates } from '@/lib/date';
import { formatDuration, formatNumber } from '@/lib/metrics';
import { minutesForPractices, planCompletion, plansInRange, practicesForDate, practicesForRange } from '@/lib/dance';

interface DanceSectionProps {
  anchorDate: string;
  plans: IDancePlan[];
  practices: IDancePractice[];
  onAddPlan: (input: DancePlanInput) => void;
  onUpdatePlan: (id: string, input: DancePlanInput) => void;
  onDeletePlan: (id: string) => void;
  onAddPractice: (input: DancePracticeInput) => void;
  onUpdatePractice: (id: string, input: DancePracticeInput) => void;
  onDeletePractice: (id: string) => void;
}

const STATUS_BADGE: Record<string, string> = {
  done: 'bg-success/10 text-success border-success/20',
  'in-progress': 'bg-primary/10 text-primary border-primary/20',
  'not-started': 'bg-muted text-muted-foreground border-border',
  missed: 'bg-destructive/10 text-destructive border-destructive/20',
};

export default function DanceSection({
  anchorDate,
  plans,
  practices,
  onAddPlan,
  onUpdatePlan,
  onDeletePlan,
  onAddPractice,
  onUpdatePractice,
  onDeletePractice,
}: DanceSectionProps) {
  const [selectedDate, setSelectedDate] = useState(anchorDate);
  const [planDialogOpen, setPlanDialogOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<IDancePlan | null>(null);
  const [practiceDialogOpen, setPracticeDialogOpen] = useState(false);
  const [editingPractice, setEditingPractice] = useState<IDancePractice | null>(null);
  const [deletingPlan, setDeletingPlan] = useState<IDancePlan | null>(null);
  const [deletingPractice, setDeletingPractice] = useState<IDancePractice | null>(null);

  const weekDates = getWeekDates(anchorDate);
  const weekPractices = useMemo(() => practicesForRange(practices, weekDates), [practices, weekDates]);
  const weekPlans = useMemo(() => plansInRange(plans, weekDates), [plans, weekDates]);
  const completion = planCompletion(weekPlans);
  const dayPractices = practicesForDate(practices, selectedDate);

  const weekChart = weekDates.map((date) => ({
    label: formatShortWeekday(date),
    minutes: minutesForPractices(practicesForRange(practices, [date])),
  }));

  const donePlans = weekPlans.filter((plan) => plan.status === 'done');
  const missedPlans = weekPlans.filter((plan) => plan.status === 'missed');

  function openAddPlan() {
    setEditingPlan(null);
    setPlanDialogOpen(true);
  }

  function openEditPlan(plan: IDancePlan) {
    setEditingPlan(plan);
    setPlanDialogOpen(true);
  }

  function openAddPractice() {
    setEditingPractice(null);
    setPracticeDialogOpen(true);
  }

  function openEditPractice(practice: IDancePractice) {
    setEditingPractice(practice);
    setPracticeDialogOpen(true);
  }

  function submitPlan(input: DancePlanInput) {
    if (editingPlan) onUpdatePlan(editingPlan.id, input);
    else onAddPlan(input);
    setPlanDialogOpen(false);
  }

  function submitPractice(input: DancePracticeInput) {
    if (editingPractice) onUpdatePractice(editingPractice.id, input);
    else onAddPractice(input);
    setPracticeDialogOpen(false);
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-bold text-foreground">学舞计划与练习</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            本周 {completion.total} 项计划 · 练习 {weekPractices.length} 次 · {formatDuration(minutesForPractices(weekPractices))}
          </p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={openAddPlan}>
            <CalendarPlus className="mr-1 h-4 w-4" />
            计划
          </Button>
          <Button size="sm" onClick={openAddPractice}>
            <Plus className="mr-1 h-4 w-4" />
            练习
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Music className="h-4 w-4 text-primary" />
            本周练习概况
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl bg-primary/5 p-3">
              <p className="font-serif text-lg font-bold text-primary">{completion.completionRate}%</p>
              <p className="text-[11px] text-muted-foreground">计划完成率</p>
            </div>
            <div className="rounded-2xl bg-accent/5 p-3">
              <p className="font-serif text-lg font-bold text-accent">{formatNumber(weekPractices.length)}</p>
              <p className="text-[11px] text-muted-foreground">练习次数</p>
            </div>
            <div className="rounded-2xl bg-secondary p-3">
              <p className="font-serif text-lg font-bold text-secondary-foreground">
                {formatDuration(minutesForPractices(weekPractices))}
              </p>
              <p className="text-[11px] text-muted-foreground">练习时长</p>
            </div>
          </div>

          <div className="h-36 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekChart} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAD9E6" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#7A5A6B' }} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#7A5A6B' }} tickLine={false} axisLine={false} width={42} />
                <Tooltip
                  formatter={(value) => [formatDuration(Number(value)), '练习分钟']}
                  contentStyle={{ borderRadius: 14, border: '1px solid #EAD9E6', fontSize: 12 }}
                />
                <Bar dataKey="minutes" fill="#E07BA6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            <div className="rounded-2xl border border-border bg-muted/30 p-3">
              <p className="mb-2 text-xs font-semibold text-success">已完成（{donePlans.length}）</p>
              {donePlans.length === 0 ? (
                <p className="text-[11px] text-muted-foreground">暂无已完成计划。</p>
              ) : (
                <ul className="space-y-1">
                  {donePlans.map((plan) => (
                    <li key={plan.id} className="text-xs text-foreground/80">· {plan.title}</li>
                  ))}
                </ul>
              )}
            </div>
            <div className="rounded-2xl border border-border bg-muted/30 p-3">
              <p className="mb-2 text-xs font-semibold text-destructive">未完成（{missedPlans.length}）</p>
              {missedPlans.length === 0 ? (
                <p className="text-[11px] text-muted-foreground">暂无未完成计划。</p>
              ) : (
                <ul className="space-y-1">
                  {missedPlans.map((plan) => (
                    <li key={plan.id} className="text-xs text-foreground/80">· {plan.title}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">计划清单</CardTitle>
            <input
              type="date"
              value={selectedDate}
              onChange={(event) => event.target.value && setSelectedDate(event.target.value)}
              className="h-8 rounded-xl border border-border bg-card px-2 text-xs text-foreground"
              aria-label="选择练习日期"
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {plans.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-muted/30 p-4 text-center text-xs text-muted-foreground">
              还没有学舞计划，点上方“计划”新增一项。
            </p>
          ) : (
            plans.map((plan) => (
              <div key={plan.id} className="rounded-2xl border border-border bg-card p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm">{plan.title}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <Badge variant="secondary" className="rounded-full">{plan.category}</Badge>
                      <Badge className={STATUS_BADGE[plan.status]}>
                        {DANCE_STATUS_LABELS[plan.status]}
                      </Badge>
                      {plan.targetDate && (
                        <span className="text-[11px] text-muted-foreground">{formatChineseDate(plan.targetDate)}</span>
                      )}
                    </div>
                    {plan.note && <p className="mt-1 text-xs text-muted-foreground">{plan.note}</p>}
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button variant="ghost" size="icon" onClick={() => openEditPlan(plan)} aria-label="编辑计划">
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-destructive" onClick={() => setDeletingPlan(plan)} aria-label="删除计划">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{formatChineseDate(selectedDate)} 练习记录</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {dayPractices.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-muted/30 p-4 text-center text-xs text-muted-foreground">
              当天暂无练习记录，点上方“练习”新增。
            </p>
          ) : (
            dayPractices
              .slice()
              .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
              .map((practice) => (
                <div key={practice.id} className="rounded-2xl border border-border bg-card p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{practice.content}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <Badge variant="secondary" className="rounded-full">{practice.category}</Badge>
                        <Badge className={STATUS_BADGE[practice.status]}>
                          {DANCE_STATUS_LABELS[practice.status]}
                        </Badge>
                        <span className="text-[11px] text-muted-foreground">
                          {formatDuration(practice.minutes ? Number(practice.minutes) : 0)}
                        </span>
                      </div>
                      {practice.note && <p className="mt-1 text-xs text-muted-foreground">{practice.note}</p>}
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEditPractice(practice)} aria-label="编辑练习">
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="text-destructive" onClick={() => setDeletingPractice(practice)} aria-label="删除练习">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))
          )}
        </CardContent>
      </Card>

      <DancePlanDialog
        open={planDialogOpen}
        plan={editingPlan}
        onOpenChange={setPlanDialogOpen}
        onSubmit={submitPlan}
      />
      <DancePracticeDialog
        open={practiceDialogOpen}
        date={selectedDate}
        practice={editingPractice}
        plans={plans}
        onOpenChange={setPracticeDialogOpen}
        onSubmit={submitPractice}
      />

      <AlertDialog open={Boolean(deletingPlan)} onOpenChange={(open) => !open && setDeletingPlan(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>删除这条学舞计划？</AlertDialogTitle>
            <AlertDialogDescription>删除后只影响当前浏览器里的本机记录，且无法恢复。</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deletingPlan) onDeletePlan(deletingPlan.id);
                setDeletingPlan(null);
              }}
            >
              删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={Boolean(deletingPractice)} onOpenChange={(open) => !open && setDeletingPractice(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>删除这条练习记录？</AlertDialogTitle>
            <AlertDialogDescription>删除后当天练习时长与次数汇总将同步减少。</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deletingPractice) onDeletePractice(deletingPractice.id);
                setDeletingPractice(null);
              }}
            >
              删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
