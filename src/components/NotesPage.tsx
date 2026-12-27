import { useMemo, useState } from 'react';
import { NotebookPen, Pencil, Plus, Search, Trash2 } from 'lucide-react';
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
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import NoteFormDialog from '@/components/NoteFormDialog';
import { formatDateChinese, todayISO } from '@/lib/date';
import type { INote, NoteInput } from '@/types/journal';

interface NotesPageProps {
  notes: INote[];
  onAdd: (input: NoteInput) => void;
  onUpdate: (id: string, input: NoteInput) => void;
  onDelete: (id: string) => void;
}

export default function NotesPage({ notes, onAdd, onUpdate, onDelete }: NotesPageProps) {
  const [keyword, setKeyword] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<INote | null>(null);
  const [deletingNote, setDeletingNote] = useState<INote | null>(null);

  const categories = useMemo(
    () => Array.from(new Set(notes.map((note) => note.category).filter(Boolean))),
    [notes],
  );

  const filteredNotes = useMemo(() => {
    const search = keyword.trim().toLowerCase();
    return notes
      .filter((note) => {
        if (dateFilter && note.date !== dateFilter) return false;
        if (categoryFilter !== 'all' && note.category !== categoryFilter) return false;
        if (!search) return true;
        const searchableText = [
          note.title,
          note.content,
          note.category,
          ...note.tags,
        ]
          .join(' ')
          .toLowerCase();
        return searchableText.includes(search);
      })
      .sort((a, b) => {
        const dateDifference = b.date.localeCompare(a.date);
        if (dateDifference !== 0) return dateDifference;
        return b.updatedAt.localeCompare(a.updatedAt);
      });
  }, [notes, keyword, dateFilter, categoryFilter]);

  function openCreate() {
    setEditingNote(null);
    setFormOpen(true);
  }

  function openEdit(note: INote) {
    setEditingNote(note);
    setFormOpen(true);
  }

  function handleSubmit(input: NoteInput) {
    if (editingNote) {
      onUpdate(editingNote.id, input);
    } else {
      onAdd(input);
    }
    setFormOpen(false);
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-bold text-foreground">随手记</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            共 {notes.length} 条，当前筛选 {filteredNotes.length} 条；仅保存在本机。
          </p>
        </div>
        <Button onClick={openCreate} size="sm">
          <Plus className="mr-1 h-4 w-4" />
          记一条
        </Button>
      </div>

      <div className="space-y-2 rounded-2xl border border-border bg-card p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="搜索标题、内容、分类或标签"
            className="pl-9"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="date"
            value={dateFilter}
            max={todayISO()}
            onChange={(event) => setDateFilter(event.target.value)}
            aria-label="按日期筛选"
          />
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger aria-label="按分类筛选">
              <SelectValue placeholder="全部分类" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部分类</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {dateFilter && (
          <Button variant="ghost" size="sm" onClick={() => setDateFilter('')} className="h-7 px-2 text-xs">
            清除日期筛选
          </Button>
        )}
      </div>

      {filteredNotes.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <NotebookPen className="h-6 w-6" />
            </div>
            <div>
              <p className="font-semibold">还没有匹配的备忘录</p>
              <p className="mt-1 text-sm text-muted-foreground">
                可以记一条容易忘的小事，也可以调整搜索或筛选条件。
              </p>
            </div>
            <Button variant="outline" onClick={openCreate}>
              <Plus className="mr-1 h-4 w-4" />
              新增随手记
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredNotes.map((note) => (
            <Card key={note.id}>
              <CardContent className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">{formatDateChinese(note.date)}</p>
                    <h3 className="mt-0.5 font-semibold leading-snug text-foreground">{note.title}</h3>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(note)} aria-label="编辑备忘录">
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => setDeletingNote(note)}
                      aria-label="删除备忘录"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground/85">
                  {note.content}
                </p>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="secondary">{note.category}</Badge>
                  {note.tags.map((tag) => (
                    <Badge key={tag} variant="outline">
                      # {tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <NoteFormDialog
        open={formOpen}
        date={dateFilter || todayISO()}
        note={editingNote}
        onOpenChange={setFormOpen}
        onSubmit={handleSubmit}
      />

      <AlertDialog open={Boolean(deletingNote)} onOpenChange={(open) => !open && setDeletingNote(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>删除这条备忘录？</AlertDialogTitle>
            <AlertDialogDescription>删除后只影响当前浏览器里的本机记录，且无法恢复。</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deletingNote) onDelete(deletingNote.id);
                setDeletingNote(null);
              }}
            >
              删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
