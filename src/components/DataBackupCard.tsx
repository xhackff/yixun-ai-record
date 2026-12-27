import { useRef, useState } from 'react';
import { Download, ShieldCheck, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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
import { downloadBackup, parseBackupFile, restoreBackup } from '@/lib/backup';

const APP_VERSION = '0.1.4';

export default function DataBackupCard() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  function handleExport() {
    try {
      const fileName = downloadBackup(APP_VERSION);
      toast.success(`备份已生成：${fileName}`);
    } catch {
      toast.error('备份生成失败，请稍后再试');
    }
  }

  async function handleFileChange(file: File | null) {
    if (!file) return;

    try {
      const text = await file.text();
      parseBackupFile(text);
      setPendingFile(file);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '备份文件无法识别');
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  async function confirmRestore() {
    if (!pendingFile) return;

    setBusy(true);
    try {
      const text = await pendingFile.text();
      const backup = parseBackupFile(text);
      restoreBackup(backup);
      toast.success('备份已恢复，正在刷新页面');
      window.setTimeout(() => window.location.reload(), 700);
    } catch (error) {
      setBusy(false);
      toast.error(error instanceof Error ? error.message : '恢复失败，请检查备份文件');
    }
  }

  return (
    <Card>
      <CardContent className="space-y-3 p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold">本机数据备份</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              记录只保存在当前设备里。换手机、清理缓存或卸载前，建议先导出一份 JSON 备份；恢复时会覆盖当前设备上的全部记录。
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={handleExport}>
            <Download className="h-4 w-4" />
            导出备份
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-4 w-4" />
            恢复备份
          </Button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(event) => {
            void handleFileChange(event.target.files?.[0] ?? null);
          }}
        />

        <AlertDialog open={Boolean(pendingFile)} onOpenChange={(open) => !open && setPendingFile(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>用这份备份覆盖当前记录？</AlertDialogTitle>
              <AlertDialogDescription>
                恢复后，当前设备里的现有记录会被备份文件中的内容替换。建议先导出当前数据，确认无误后再继续。
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={busy}>取消</AlertDialogCancel>
              <AlertDialogAction
                disabled={busy}
                onClick={(event) => {
                  event.preventDefault();
                  void confirmRestore();
                }}
              >
                {busy ? '正在恢复…' : '确认恢复'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
}
