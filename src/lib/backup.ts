export const STORAGE_PREFIX = 'yixun-ai-record';

export interface BackupFile {
  app: string;
  version: string;
  exportedAt: string;
  storage: Record<string, unknown>;
}

export function collectLocalStorage(): Record<string, unknown> {
  const storage: Record<string, unknown> = {};

  for (let index = 0; index < window.localStorage.length; index += 1) {
    const fullKey = window.localStorage.key(index);
    if (!fullKey?.startsWith(`${STORAGE_PREFIX}:`)) continue;

    const rawValue = window.localStorage.getItem(fullKey);
    if (rawValue === null) continue;

    try {
      storage[fullKey] = JSON.parse(rawValue);
    } catch {
      storage[fullKey] = rawValue;
    }
  }

  return storage;
}

export function createBackupFile(version: string): BackupFile {
  return {
    app: '一寻爱记录',
    version,
    exportedAt: new Date().toISOString(),
    storage: collectLocalStorage(),
  };
}

export function downloadBackup(version: string) {
  const backup = createBackupFile(version);
  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const date = new Date();
  const pad = (value: number) => String(value).padStart(2, '0');
  const fileName = `一寻爱记录备份-${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}.json`;

  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);

  return fileName;
}

export function parseBackupFile(fileText: string): BackupFile {
  const parsed = JSON.parse(fileText) as Partial<BackupFile>;
  if (parsed.app !== '一寻爱记录' || !parsed.storage || typeof parsed.storage !== 'object') {
    throw new Error('这个文件不是一寻爱记录的备份文件。');
  }

  const storage = parsed.storage as Record<string, unknown>;
  const entries = Object.entries(storage).filter(([key]) =>
    key.startsWith(`${STORAGE_PREFIX}:`),
  );

  if (entries.length === 0) {
    throw new Error('备份文件里没有可恢复的记录。');
  }

  return {
    app: '一寻爱记录',
    version: typeof parsed.version === 'string' ? parsed.version : 'unknown',
    exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : '',
    storage: Object.fromEntries(entries),
  };
}

export function restoreBackup(backup: BackupFile) {
  window.localStorage.clear();

  for (const [fullKey, value] of Object.entries(backup.storage)) {
    const rawValue = typeof value === 'string' ? value : JSON.stringify(value);
    window.localStorage.setItem(fullKey, rawValue);
  }
}
