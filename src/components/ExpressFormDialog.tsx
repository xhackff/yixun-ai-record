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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { ExpressInput, ExpressStatus, IExpressRecord } from '@/types/journal';

interface ExpressFormDialogProps {
  open: boolean;
  date: string;
  record: IExpressRecord | null;
  onOpenChange: (open: boolean) => void;
  onSubmit: (input: ExpressInput) => void;
}

const EXPRESS_STATUSES: ExpressStatus[] = ['待取', '已取', '已寄', '已签收'];
const COMPANIES = ['顺丰', '京东', '中通', '圆通', '韵达', '申通', 'EMS', '极兔', '菜鸟驿站', '其他'];

export default function ExpressFormDialog({
  open,
  date,
  record,
  onOpenChange,
  onSubmit,
}: ExpressFormDialogProps) {
  const [company, setCompany] = useState('');
  const [trackingNo, setTrackingNo] = useState('');
  const [note, setNote] = useState('');
  const [status, setStatus] = useState<ExpressStatus>('待取');

  useEffect(() => {
    if (!open) return;
    setCompany(record?.company ?? '');
    setTrackingNo(record?.trackingNo ?? '');
    setNote(record?.note ?? '');
    setStatus(record?.status ?? '待取');
  }, [open, record]);

  function handleSubmit() {
    if (!company.trim()) return;
    onSubmit({
      date: record?.date ?? date,
      company: company.trim(),
      trackingNo: trackingNo.trim(),
      note: note.trim(),
      status,
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{record ? '编辑快递记录' : '记录快递'}</DialogTitle>
          <DialogDescription>单号和备注只保存在当前浏览器，不会上传。</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>快递公司 / 平台</Label>
            <Input
              list="express-companies"
              value={company}
              placeholder="例如：顺丰、京东、菜鸟驿站"
              onChange={(event) => setCompany(event.target.value)}
            />
            <datalist id="express-companies">
              {COMPANIES.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>状态</Label>
              <Select value={status} onValueChange={(value) => setStatus(value as ExpressStatus)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EXPRESS_STATUSES.map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>单号（可选）</Label>
              <Input
                value={trackingNo}
                placeholder="仅存本机"
                onChange={(event) => setTrackingNo(event.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>备注（可选）</Label>
            <Input
              value={note}
              placeholder="例如：驿站取件码、寄给朋友的物品"
              onChange={(event) => setNote(event.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button onClick={handleSubmit} disabled={!company.trim()}>
            保存快递
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
