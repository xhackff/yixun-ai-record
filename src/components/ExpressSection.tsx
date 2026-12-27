import { useState } from 'react';
import { Eye, EyeOff, Package, Pencil, Plus, Trash2 } from 'lucide-react';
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
import ExpressFormDialog from '@/components/ExpressFormDialog';
import type { ExpressInput, IExpressRecord } from '@/types/journal';

interface ExpressSectionProps {
  date: string;
  records: IExpressRecord[];
  onAdd: (input: ExpressInput) => void;
  onUpdate: (id: string, input: ExpressInput) => void;
  onDelete: (id: string) => void;
}

function maskSensitive(value: string) {
  return value ? '••••••••' : '未填写';
}

function ExpressItem({
  record,
  onEdit,
  onDelete,
}: {
  record: IExpressRecord;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [revealed, setRevealed] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground">
            <Package className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-semibold">{record.company}</p>
                <Badge variant="secondary" className="mt-1 rounded-full">
                  {record.status}
                </Badge>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button variant="ghost" size="icon" onClick={() => setRevealed((value) => !value)} aria-label="显示或隐藏敏感信息">
                  {revealed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
                <Button variant="ghost" size="icon" onClick={onEdit} aria-label="编辑快递">
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => setConfirmOpen(true)} aria-label="删除快递">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="mt-3 space-y-1 text-xs text-muted-foreground">
              <p>
                单号：
                <span className="font-mono text-foreground">
                  {revealed ? record.trackingNo || '未填写' : maskSensitive(record.trackingNo)}
                </span>
              </p>
              <p>
                备注：
                <span className="text-foreground">
                  {revealed ? record.note || '未填写' : maskSensitive(record.note)}
                </span>
              </p>
            </div>
          </div>
        </div>

        <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>删除这条快递记录？</AlertDialogTitle>
              <AlertDialogDescription>删除后无法恢复，单号和备注也会一并清除。</AlertDialogDescription>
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

export default function ExpressSection({
  date,
  records,
  onAdd,
  onUpdate,
  onDelete,
}: ExpressSectionProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<IExpressRecord | null>(null);

  function openAdd() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(record: IExpressRecord) {
    setEditing(record);
    setFormOpen(true);
  }

  function handleSubmit(input: ExpressInput) {
    if (editing) onUpdate(editing.id, input);
    else onAdd(input);
    setFormOpen(false);
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">快递记录</h2>
          <p className="text-xs text-muted-foreground">当天 {records.length} 件，单号默认隐藏。</p>
        </div>
        <Button size="sm" onClick={openAdd}>
          <Plus className="h-4 w-4" />
          记快递
        </Button>
      </div>

      {records.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 p-6 text-center">
            <Package className="h-7 w-7 text-muted-foreground" />
            <p className="text-sm font-medium">今天还没有快递记录</p>
            <p className="text-xs text-muted-foreground">可记录快递公司、状态、单号和备注。</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {records.map((record) => (
            <ExpressItem
              key={record.id}
              record={record}
              onEdit={() => openEdit(record)}
              onDelete={() => onDelete(record.id)}
            />
          ))}
        </div>
      )}

      <ExpressFormDialog
        open={formOpen}
        date={date}
        record={editing}
        onOpenChange={setFormOpen}
        onSubmit={handleSubmit}
      />
    </section>
  );
}
