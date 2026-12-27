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
  DANCE_STATUS_LABELS,
  type DancePracticeInput,
  type DancePracticeStatus,
  type IDancePlan,
  type IDancePractice,
} from '@/types/journal';

interface DancePracticeDialogProps {
  open: boolean;
  date: string;
  practice: IDancePractice | null;
  plans: IDancePlan[];
  onOpenChange: (open: boolean) => void;
  onSubmit: (input: DancePracticeInput) => void;
}

const STATUS_OPTIONS = Object.entries(DANCE_STATUS_LABELS) as Array<
  [DancePracticeStatus, string]
>;

export default function DancePracticeDialog({
  open,
  date,
  practice,
  plans,
  onOpenChange,
  onSubmit,
}: DancePracticeDialogProps) {
  const [practiceDate, setPracticeDate] = useState(date);
  const [category, setCategory] = useState('');
  const [content, setContent] = useState('');
  const [minutes, setMinutes] = useState('');
  const [planId, setPlanId] = useState('');
  const [status, setStatus] = useState<DancePracticeStatus>('in-progress');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setPracticeDate(practice?.date ?? date);
    setCategory(practice?.category ?? '');
    setContent(practice?.content ?? '');
    setMinutes(practice?.minutes ?? '');
    setPlanId(practice?.planId ?? '');
    setStatus(practice?.status ?? 'in-progress');
    setNote(practice?.note ?? '');
    setError('');
  }, [open, practice, date]);

  function handleSubmit() {
    if (!content.trim()) {
      setError('请填写练习内容或舞段。');
      return;
    }
    onSubmit({
      date: practiceDate,
      category: category.trim() || '未分类',
      content: content.trim(),
      minutes: minutes.trim(),
      planId,
      status,
      note: note.trim(),
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{practice ? '编辑练习记录' : '新增练习记录'}</DialogTitle>
          <DialogDescription>记录当天练习时长、舞段内容与完成状态，可关联到计划项。</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>练习日期</Label>
              <Input
                type="date"
                value={practiceDate}
                onChange={(event) => setPracticeDate(event.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>时长（分钟）</Label>
              <Input
                type="number"
                inputMode="decimal"
                min="0"
                value={minutes}
                placeholder="例如 45"
                onChange={(event) => setMinutes(event.target.value)}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>舞段 / 练习内容</Label>
            <Input
              value={content}
              placeholder="例如：副歌重复 8 遍、手臂 wave 练习"
              onChange={(event) => setContent(event.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>舞种分类（可自定义）</Label>
              <Input
                list="practice-dance-categories"
                value={category}
                placeholder="爵士 / 韩舞 / 古典"
                onChange={(event) => setCategory(event.target.value)}
              />
              <datalist id="practice-dance-categories">
                <option value="爵士" />
                <option value="韩舞" />
                <option value="古典" />
                <option value="街舞" />
              </datalist>
            </div>
            <div className="space-y-1.5">
              <Label>关联计划（可选）</Label>
              <Select value={planId} onValueChange={setPlanId}>
                <SelectTrigger>
                  <SelectValue placeholder="不关联" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">不关联计划</SelectItem>
                  {plans.map((plan) => (
                    <SelectItem key={plan.id} value={plan.id}>
                      {plan.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>完成状态</Label>
            <Select value={status} onValueChange={(value) => setStatus(value as DancePracticeStatus)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>备注（可选）</Label>
            <Textarea
              rows={2}
              value={note}
              placeholder="体感、卡点问题、下次要复习的部分"
              onChange={(event) => setNote(event.target.value)}
            />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button onClick={handleSubmit}>{practice ? '保存修改' : '保存记录'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
