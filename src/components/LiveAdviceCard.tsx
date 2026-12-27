import { Lightbulb, ShieldCheck, Sparkles } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { buildLiveAdvice } from '@/lib/liveAdvice';
import type { IDayLog, IJournalSettings } from '@/types/journal';
import { cn } from '@/lib/utils';

interface LiveAdviceCardProps {
  log: IDayLog;
  recentLogs: IDayLog[];
  settings: IJournalSettings;
}

export default function LiveAdviceCard({ log, recentLogs, settings }: LiveAdviceCardProps) {
  const advice = buildLiveAdvice(log, recentLogs, settings);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="h-4 w-4 text-accent" />
          今日直播建议
        </CardTitle>
        <p className="text-xs text-muted-foreground">基于本机手动记录生成，不读取抖音后台。</p>
      </CardHeader>
      <CardContent className="space-y-3">
        {advice.map((item) => (
          <div
            key={item.title}
            className={cn(
              'rounded-2xl border p-3',
              item.tone === 'good' && 'border-primary/20 bg-primary/5',
              item.tone === 'tip' && 'border-border bg-muted/40',
              item.tone === 'warn' && 'border-accent/30 bg-accent/5',
            )}
          >
            <div className="flex items-start gap-2">
              {item.tone === 'good' ? (
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              ) : (
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              )}
              <div>
                <p className="text-sm font-semibold">{item.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.detail}</p>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
