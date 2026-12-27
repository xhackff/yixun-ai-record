import { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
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
import HabitDialog from '@/components/HabitDialog';
import {
  HABIT_TYPE_LABELS,
  type CustomHabitInput,
  type ICustomHabit,
  type IHabitEntry,
} from '@/types/journal';
import { habitEntryForDate, habitValueForDate, isHabitDone } from '@/lib/habits';

interface HabitsSectionProps {
  date: string;
  habits: ICustomHabit[];
  entries: IHabitEntry[];
  onSaveEntry: (date: string, habitId: string, value: string) => void;
  onAdd: (input: CustomHabitInput) => void;
  onUpdate: (id: string, input: CustomHabitInput) => void;
  onDelete: (id: string) => void;
}

export default function HabitsSection({
  date,
  habits,
  entries,
  onSaveEntry,
  onAdd,
  onUpdate,
  onDelete,
}: HabitsSectionProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ICustomHabit | null>(null);
  const [deleting, setDeleting] = useState<ICustomHabit | null>(null);

  const valueMap = useMemo(() => habitValueForDate(habits, entries, date), [habits, entries, date]);

  function openAdd() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(habit: ICustomHabit) {
    setEditing(habit);
    setDialogOpen(true);
  }

  function submit(input: CustomHabitInput) {
    if (editing) onUpdate(editing.id, input);
    else onAdd(input);
    setDialogOpen(false);
  }

  function renderEntryInput(habit: ICustomHabit) {
    const entry = habitEntryForDate(entries, date, habit.id);
    const value = entry?.value ?? '';

    if (habit.type === 'check') {
      return (
        <Switch
          checked={value === '1'}
          onCheckedChange={(checked) => onSaveEntry(date, habit.id, checked ? '1' : '0')}
          aria-label={`打卡 ${habit.name}`}
        />
      );
    }

    if (habit.type === 'text') {
      return (
        <Input
          value={value}
          placeholder="记录内容"
          onChange={(event) => onSaveEntry(date, habit.id, event.target.value)}
        />
      );
    }

    return (
      <Input
        type="number"
        inputMode="decimal"
        min="0"
        value={value}
        placeholder={habit.unit || '数值'}
        onChange={(event) => onSaveEntry(date, habit.id, event.target.value)}
      />
    );
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">自定义习惯</h2>
          <p className="text-xs text-muted-foreground">
            共 {habits.length} 项 · 当天完成 {habits.filter((habit) => isHabitDone(habit, valueMap.get(habit.id) ?? '')).length} 项
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={openAdd}>
          <Plus className="mr-1 h-4 w-4" />
          新增习惯
        </Button>
      </div>

      {habits.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 p-6 text-center">
            <p className="text-sm font-medium">还没有自定义习惯</p>
            <p className="text-xs text-muted-foreground">
              点“新增习惯”设置打卡、数字、文本或时长项，并在每日页面录入。
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {habits.map((habit) => {
            const value = valueMap.get(habit.id) ?? '';
            const done = isHabitDone(habit, value);
            return (
              <Card key={habit.id}>
                <CardContent className="flex items-center gap-3 p-4">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-lg"
                    style={{ background: `${habit.color}1A`, color: habit.color }}
                  >
                    {habit.icon}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold">{habit.name}</p>
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                        {HABIT_TYPE_LABELS[habit.type]}
                      </span>
                      {done && <span className="text-[10px] text-success">已完成</span>}
                    </div>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {habit.unit || '—'}
                      {habit.dailyGoal !== null && habit.dailyGoal > 0 ? ` · 目标 ${habit.dailyGoal}${habit.unit}` : ''}
                      {habit.reminderTime ? ` · 提醒 ${habit.reminderTime}` : ''}
                    </p>
                    <div className="mt-2">{renderEntryInput(habit)}</div>
                  </div>
                  <div className="flex shrink-0 flex-col gap-1">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(habit)} aria-label="编辑习惯">
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-destructive" onClick={() => setDeleting(habit)} aria-label="删除习惯">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Card className="border-dashed bg-muted/20">
        <CardHeader className="pb-2">
          <CardTitle className="text-xs font-medium text-muted-foreground">说明</CardTitle>
        </CardHeader>
        <CardContent className="text-[11px] leading-relaxed text-muted-foreground">
          提醒时间只保存在本机作为偏好；当前版本未接入后台通知，关闭浏览器或应用后不能保证准时弹出。数字/时长类型填写后会按每日目标判断是否完成。
        </CardContent>
      </Card>

      <HabitDialog open={dialogOpen} habit={editing} onOpenChange={setDialogOpen} onSubmit={submit} />

      <AlertDialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>删除这条习惯？</AlertDialogTitle>
            <AlertDialogDescription>删除后相关历史录入也会一并清除，且只影响当前浏览器。</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleting) onDelete(deleting.id);
                setDeleting(null);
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
