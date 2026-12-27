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
  type DancePlanInput,
  type DancePracticeStatus,
  type IDancePlan,
} from '@/types/journal';

interface DancePlanDialogProps {
  open: boolean;
  plan: IDancePlan | null;
  onOpenChange: (open: boolean) => void;
  onSubmit: (input: DancePlanInput) => void;
}

const STATUS_OPTIONS = Object.entries(DANCE_STATUS_LABELS) as Array<
  [DancePracticeStatus, string]
>;

export default function DancePlanDialog({
  open,
  plan,
  onOpenChange,
  onSubmit,
}: DancePlanDialogProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [status, setStatus] = useState<DancePracticeStatus>('not-started');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setTitle(plan?.title ?? '');
    setCategory(plan?.category ?? '');
    setTargetDate(plan?.targetDate ?? '');
    setStatus(plan?.status ?? 'not-started');
    setNote(plan?.note ?? '');
    setError('');
  }, [open, plan]);

  function handleSubmit() {
    if (!title.trim()) {
      setError('请填写计划名称。');
      return;
    }
    onSubmit({
      title: title.trim(),
      category: category.trim() || '未分类',
      targetDate: targetDate.trim(),
      status,
      note: note.trim(),
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{plan ? '编辑学舞计划' : '新增学舞计划'}</DialogTitle>
          <DialogDescription>计划项与舞种分类均可自定义，完成状态可随时更新。</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>计划名称</Label>
            <Input
              value={title}
              placeholder="例如：爵士基础组合、韩舞片段复习"
              onChange={(event) => setTitle(event.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>舞种分类（可自定义）</Label>
              <Input
                list="dance-categories"
                value={category}
                placeholder="爵士 / 韩舞 / 古典"
                onChange={(event) => setCategory(event.target.value)}
              />
              <datalist id="dance-categories">
                <option value="爵士" />
                <option value="韩舞" />
                <option value="古典" />
                <option value="街舞" />
                <option value="现代" />
              </datalist>
            </div>
            <div className="space-y-1.5">
              <Label>目标日期（可选）</Label>
              <Input
                type="date"
                value={targetDate}
                onChange={(event) => setTargetDate(event.target.value)}
              />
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
              placeholder="练习要点、参考视频、注意事项"
              onChange={(event) => setNote(event.target.value)}
            />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button onClick={handleSubmit}>{plan ? '保存修改' : '保存计划'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
