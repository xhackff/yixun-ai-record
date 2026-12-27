import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { IDayLog, PostLiveTaskKey } from '@/types/journal';

interface DailyLogFormProps {
  log: IDayLog;
  onChange: (patch: Partial<IDayLog>) => void;
}

function NumberField({
  label,
  unit,
  value,
  placeholder,
  onValueChange,
}: {
  label: string;
  unit: string;
  value: string;
  placeholder: string;
  onValueChange: (value: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
      <div className="relative">
        <Input
          type="number"
          inputMode="decimal"
          min="0"
          value={value}
          placeholder={placeholder}
          onChange={(event) => onValueChange(event.target.value)}
          className="pr-11"
        />
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
          {unit}
        </span>
      </div>
    </div>
  );
}

function CheckRow({
  checked,
  label,
  onCheckedChange,
}: {
  checked: boolean;
  label: string;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-border bg-card p-3 transition-colors hover:border-primary/40">
      <Checkbox
        checked={checked}
        onCheckedChange={(value) => onCheckedChange(value === true)}
        className="h-5 w-5"
      />
      <span className="text-sm font-medium">{label}</span>
    </label>
  );
}

const POST_LIVE_TASKS: Array<{ key: PostLiveTaskKey; label: string }> = [
  { key: 'dogWalk', label: '遛狗' },
  { key: 'eat', label: '吃饭' },
  { key: 'playKing', label: '打王者' },
];

export default function DailyLogForm({ log, onChange }: DailyLogFormProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">日常记录</CardTitle>
        <p className="text-xs text-muted-foreground">填写后自动保存在当前浏览器。直播场次请在上方“直播场次”卡片中维护。</p>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <NumberField
            label="跑步距离"
            unit="公里"
            value={log.runningDistance}
            placeholder="例如 3.5"
            onValueChange={(value) => onChange({ runningDistance: value })}
          />
          <NumberField
            label="遛狗时长"
            unit="分钟"
            value={log.dogWalkMinutes}
            placeholder="例如 30"
            onValueChange={(value) => onChange({ dogWalkMinutes: value })}
          />
          <NumberField
            label="遛狗次数"
            unit="次"
            value={log.dogWalkCount}
            placeholder="例如 2"
            onValueChange={(value) => onChange({ dogWalkCount: value })}
          />
          <NumberField
            label="遛狗距离"
            unit="公里"
            value={log.dogWalkDistance}
            placeholder="例如 1.2"
            onValueChange={(value) => onChange({ dogWalkDistance: value })}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <CheckRow
            checked={log.dinnerSkipped}
            label="晚饭不吃"
            onCheckedChange={(checked) => onChange({ dinnerSkipped: checked })}
          />
          <CheckRow
            checked={log.lunchSnack}
            label="午饭吃零食"
            onCheckedChange={(checked) => onChange({ lunchSnack: checked })}
          />
        </div>

        <div>
          <p className="mb-2 text-sm font-semibold">直播后流程</p>
          <div className="grid grid-cols-3 gap-2">
            {POST_LIVE_TASKS.map((task) => (
              <CheckRow
                key={task.key}
                checked={log.postLive[task.key]}
                label={task.label}
                onCheckedChange={(checked) =>
                  onChange({ postLive: { ...log.postLive, [task.key]: checked } })
                }
              />
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
