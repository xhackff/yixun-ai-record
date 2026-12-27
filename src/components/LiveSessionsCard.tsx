import { Plus, Trash2, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { calculateLiveMinutes, formatDuration } from '@/lib/metrics';
import { createRecordId } from '@/lib/ids';
import type { IDayLog, ILiveSession } from '@/types/journal';

interface LiveSessionsCardProps {
  log: IDayLog;
  onChange: (patch: Partial<IDayLog>) => void;
}

const EMPTY_SESSION: Omit<ILiveSession, 'id'> = {
  start: '',
  end: '',
  viewers: '',
  peak: '',
  likes: '',
  comments: '',
  gifts: '',
  newFollowers: '',
};

const OPTIONAL_FIELDS: Array<{ key: keyof Omit<ILiveSession, 'id' | 'start' | 'end'>; label: string }> = [
  { key: 'viewers', label: '观看人数' },
  { key: 'peak', label: '峰值在线' },
  { key: 'likes', label: '点赞' },
  { key: 'comments', label: '评论' },
  { key: 'gifts', label: '礼物' },
  { key: 'newFollowers', label: '新增粉丝' },
];

export default function LiveSessionsCard({ log, onChange }: LiveSessionsCardProps) {
  const sessions = log.liveSessions ?? [];

  function updateSessions(next: ILiveSession[]) {
    onChange({ liveSessions: next });
  }

  function addSession() {
    updateSessions([...sessions, { ...EMPTY_SESSION, id: createRecordId() }]);
  }

  function updateSession(id: string, patch: Partial<ILiveSession>) {
    updateSessions(sessions.map((session) => (session.id === id ? { ...session, ...patch } : session)));
  }

  function removeSession(id: string) {
    updateSessions(sessions.filter((session) => session.id !== id));
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Video className="h-4 w-4 text-primary" />
              直播场次
            </CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              一天可以记录多场；结束时间不固定也能先保存，之后补填。
            </p>
          </div>
          <Button type="button" size="sm" variant="outline" onClick={addSession}>
            <Plus className="mr-1 h-4 w-4" />
            加一场
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {sessions.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border bg-muted/30 p-4 text-center">
            <p className="text-sm font-medium">今天还没有直播场次</p>
            <p className="mt-1 text-xs text-muted-foreground">开播后点“加一场”，只填开始时间也可以。</p>
          </div>
        )}

        {sessions.map((session, index) => {
          const minutes = calculateLiveMinutes(session.start, session.end);
          return (
            <div key={session.id} className="space-y-3 rounded-2xl border border-border bg-muted/30 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold">
                  第 {index + 1} 场
                  <span className="ml-2 text-xs font-normal text-primary">
                    {minutes === null ? '时长待补' : formatDuration(minutes)}
                  </span>
                </p>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive"
                  onClick={() => removeSession(session.id)}
                  aria-label="删除本场直播"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">开播时间</Label>
                  <Input
                    type="time"
                    value={session.start}
                    onChange={(event) => updateSession(session.id, { start: event.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">下播时间</Label>
                  <Input
                    type="time"
                    value={session.end}
                    onChange={(event) => updateSession(session.id, { end: event.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {OPTIONAL_FIELDS.map((field) => (
                  <div key={field.key} className="space-y-1">
                    <Label className="text-[11px] text-muted-foreground">{field.label}</Label>
                    <Input
                      type="number"
                      inputMode="numeric"
                      min="0"
                      placeholder="可选"
                      value={session[field.key]}
                      onChange={(event) => updateSession(session.id, { [field.key]: event.target.value })}
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
