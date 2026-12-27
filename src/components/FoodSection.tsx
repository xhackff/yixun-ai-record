import { useState } from 'react';
import { Pencil, Plus, Trash2, UtensilsCrossed } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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
import FoodFormDialog from '@/components/FoodFormDialog';
import type { FoodRecordInput, IFoodRecord } from '@/types/journal';

interface FoodSectionProps {
  date: string;
  foods: IFoodRecord[];
  onAdd: (input: FoodRecordInput) => void;
  onUpdate: (id: string, input: FoodRecordInput) => void;
  onDelete: (id: string) => void;
}

function FoodItem({
  food,
  onEdit,
  onDelete,
}: {
  food: IFoodRecord;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <Card>
      <CardContent className="flex items-start gap-3 p-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground">
          <UtensilsCrossed className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-semibold">{food.name}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{food.amount}</p>
            </div>
            <div className="shrink-0 text-right">
              <p className="font-serif text-lg font-bold leading-none text-primary">
                {food.calories}
              </p>
              <p className="mt-1 text-[10px] text-muted-foreground">千卡</p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="rounded-full">
              {food.meal}
            </Badge>
            {food.note && <span className="text-xs text-muted-foreground">{food.note}</span>}
          </div>
          <div className="mt-3 flex justify-end gap-1">
            <Button variant="ghost" size="sm" onClick={onEdit}>
              <Pencil className="mr-1 h-3.5 w-3.5" />
              编辑
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setConfirmOpen(true)}>
              <Trash2 className="mr-1 h-3.5 w-3.5" />
              删除
            </Button>
          </div>
        </div>

        <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>删除这条饮食记录？</AlertDialogTitle>
              <AlertDialogDescription>删除后当天热量汇总将同步减少。</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>取消</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  onDelete();
                  setConfirmOpen(false);
                }}
              >
                删除
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
}

export default function FoodSection({ date, foods, onAdd, onUpdate, onDelete }: FoodSectionProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<IFoodRecord | null>(null);

  function openAdd() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(food: IFoodRecord) {
    setEditing(food);
    setFormOpen(true);
  }

  function handleSubmit(input: FoodRecordInput) {
    if (editing) onUpdate(editing.id, input);
    else onAdd(input);
    setFormOpen(false);
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">饮食明细</h2>
          <p className="text-xs text-muted-foreground">共 {foods.length} 条，按餐次记录。</p>
        </div>
        <Button size="sm" onClick={openAdd}>
          <Plus className="h-4 w-4" />
          记饮食
        </Button>
      </div>

      {foods.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 p-6 text-center">
            <UtensilsCrossed className="h-7 w-7 text-muted-foreground" />
            <p className="text-sm font-medium">今天还没有饮食记录</p>
            <p className="text-xs text-muted-foreground">点击“记饮食”，填写食物、份量和热量。</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {foods.map((food) => (
            <FoodItem
              key={food.id}
              food={food}
              onEdit={() => openEdit(food)}
              onDelete={() => onDelete(food.id)}
            />
          ))}
        </div>
      )}

      <FoodFormDialog
        open={formOpen}
        date={date}
        record={editing}
        onOpenChange={setFormOpen}
        onSubmit={handleSubmit}
      />
    </section>
  );
}
