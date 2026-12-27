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
import { MEAL_TYPES, type FoodRecordInput, type IFoodRecord, type MealType } from '@/types/journal';

interface FoodFormDialogProps {
  open: boolean;
  date: string;
  record: IFoodRecord | null;
  onOpenChange: (open: boolean) => void;
  onSubmit: (input: FoodRecordInput) => void;
}

export default function FoodFormDialog({
  open,
  date,
  record,
  onOpenChange,
  onSubmit,
}: FoodFormDialogProps) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [calories, setCalories] = useState('');
  const [meal, setMeal] = useState<MealType>('早餐');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setName(record?.name ?? '');
    setAmount(record?.amount ?? '');
    setCalories(record ? String(record.calories) : '');
    setMeal(record?.meal ?? '早餐');
    setNote(record?.note ?? '');
    setError('');
  }, [open, record]);

  function handleSubmit() {
    const parsedCalories = Number(calories);
    if (!name.trim()) {
      setError('请填写食物名称。');
      return;
    }
    if (!amount.trim()) {
      setError('请填写份量，例如 1 碗、100 克。');
      return;
    }
    if (!Number.isFinite(parsedCalories) || parsedCalories <= 0) {
      setError('请填写大于 0 的热量。');
      return;
    }
    onSubmit({
      date: record?.date ?? date,
      name: name.trim(),
      amount: amount.trim(),
      calories: Math.round(parsedCalories * 10) / 10,
      meal,
      note: note.trim(),
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{record ? '编辑饮食记录' : '记录这一餐'}</DialogTitle>
          <DialogDescription>填写食物、份量和热量，当天汇总自动更新。</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>食物名称</Label>
            <Input
              value={name}
              placeholder="例如：米饭、鸡胸肉、奶茶"
              onChange={(event) => setName(event.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>份量</Label>
              <Input
                value={amount}
                placeholder="1 碗 / 100 克"
                onChange={(event) => setAmount(event.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>热量（千卡）</Label>
              <Input
                type="number"
                inputMode="decimal"
                min="0"
                step="0.1"
                value={calories}
                placeholder="例如 230"
                onChange={(event) => setCalories(event.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>餐次</Label>
            <Select value={meal} onValueChange={(value) => setMeal(value as MealType)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MEAL_TYPES.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>备注（可选）</Label>
            <Textarea
              value={note}
              rows={2}
              placeholder="例如：少糖、自己做的、外卖"
              onChange={(event) => setNote(event.target.value)}
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button onClick={handleSubmit}>{record ? '保存修改' : '保存记录'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
