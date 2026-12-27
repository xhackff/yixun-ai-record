import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  HABIT_TYPE_LABELS,
  type CustomHabitInput,
  type HabitType,
  type ICustomHabit,
} from '@/types/journal';

interface HabitDialogProps {
  open: boolean;
  habit: ICustomHabit | null;
  onOpenChange: (open: boolean) => void;
  onSubmit: (input: CustomHabitInput) => void;
}

const COLOR_PRESETS = ['#C85A86', '#8B6BC4', '#6FA8C9', '#7FA98C', '#E0A458', '#E07BA6'];
const ICON_PRESETS = ['⭐', '🌙', '📖', '💧', '🧘', '🎧', '🪞', '🍀'];

export default function HabitDialog({ open, habit, onOpenChange, onSubmit }: HabitDialogProps) {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState(ICON_PRESETS[0]);
  const [color, setColor] = useState(COLOR_PRESETS[0]);
  const [type, setType] = useState<HabitType>('check');
  const [unit, setUnit] = useState('');
  const [dailyGoal, setDailyGoal] = useState('');
  const [note, setNote] = useState('');
  const [reminderTime, setReminderTime] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setName(habit?.name ?? '');
    setIcon(habit?.icon ?? ICON_PRESETS[0]);
    setColor(habit?.color ?? COLOR_PRESETS[0]);
    setType(habit?.type ?? 'check');
    setUnit(habit?.unit ?? '');
    setDailyGoal(habit?.dailyGoal !== null && habit?.dailyGoal !== undefined ? String(habit.dailyGoal) : '');
    setNote(habit?.note ?? '');
    setReminderTime(habit?.reminderTime ?? '');
    setError('');
  }, [open, habit]);

  function handleSubmit() {
    if (!name.trim()) {
      setError('请填写习惯名称。');
      return;
    }
    const goalNumber = dailyGoal.trim() === '' ? null : Number(dailyGoal);
    if (goalNumber !== null && (!Number.isFinite(goalNumber) || goalNumber < 0)) {
      setError('每日目标需为不小于 0 的数字。');
      return;
    }
    onSubmit({
      name: name.trim(),
      icon,
      color,
      type,
      unit: unit.trim(),
      dailyGoal: goalNumber,
      note: note.trim(),
      reminderTime,
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{habit ? '编辑自定义习惯' : '新增自定义习惯'}</DialogTitle>
          <DialogDescription>
            支持打卡、数字、文本、时长四种类型；提醒时间仅保存本机偏好，不保证后台推送。
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>习惯名称</Label>
            <Input
              value={name}
              placeholder="例如：喝水、护肤、拉伸、读书页数"
              onChange={(event) => setName(event.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>类型</Label>
              <Select value={type} onValueChange={(value) => setType(value as HabitType)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(HABIT_TYPE_LABELS) as HabitType[]).map((key) => (
                    <SelectItem key={key} value={key}>
                      {HABIT_TYPE_LABELS[key]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>单位（可选）</Label>
              <Input
                value={unit}
                placeholder="杯 / 页 / 分钟"
                onChange={(event) => setUnit(event.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>图标</Label>
            <div className="flex flex-wrap gap-2">
              {ICON_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setIcon(preset)}
                  className={`h-9 w-9 rounded-xl text-base transition-all active:scale-95 ${
                    icon === preset ? 'ring-2 ring-primary/50 bg-primary/10' : 'bg-muted'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>颜色</Label>
            <div className="flex flex-wrap gap-2">
              {COLOR_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setColor(preset)}
                  className={`h-9 w-9 rounded-xl transition-all active:scale-95 ${
                    color === preset ? 'ring-2 ring-offset-2 ring-primary/50' : ''
                  }`}
                  style={{ background: preset }}
                  aria-label={`选择颜色 ${preset}`}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>每日目标（可选）</Label>
              <Input
                type="number"
                inputMode="decimal"
                min="0"
                value={dailyGoal}
                placeholder="数字目标"
                onChange={(event) => setDailyGoal(event.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>提醒时间（仅偏好）</Label>
              <Input
                type="time"
                value={reminderTime}
                onChange={(event) => setReminderTime(event.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>备注（可选）</Label>
            <Textarea
              rows={2}
              value={note}
              placeholder="习惯说明、执行条件或注意事项"
              onChange={(event) => setNote(event.target.value)}
            />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button onClick={handleSubmit}>{habit ? '保存修改' : '保存习惯'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
