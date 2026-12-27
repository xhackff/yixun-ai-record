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
import type { INote, NoteInput } from '@/types/journal';

interface NoteFormDialogProps {
  open: boolean;
  date: string;
  note: INote | null;
  onOpenChange: (open: boolean) => void;
  onSubmit: (input: NoteInput) => void;
}

const CATEGORY_SUGGESTIONS = ['生活', '饮食', '直播', '快递', '灵感', '待办'];

export default function NoteFormDialog({
  open,
  date,
  note,
  onOpenChange,
  onSubmit,
}: NoteFormDialogProps) {
  const [noteDate, setNoteDate] = useState(date);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('生活');
  const [tags, setTags] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setNoteDate(note?.date ?? date);
    setTitle(note?.title ?? '');
    setContent(note?.content ?? '');
    setCategory(note?.category ?? '生活');
    setTags(note?.tags.join('、') ?? '');
    setError('');
  }, [open, note, date]);

  function handleSubmit() {
    if (!title.trim()) {
      setError('请填写备忘录标题。');
      return;
    }
    if (!content.trim()) {
      setError('请填写备忘内容。');
      return;
    }
    onSubmit({
      date: noteDate,
      title: title.trim(),
      content: content.trim(),
      category: category.trim() || '未分类',
      tags: tags
        .split(/[,，、\s]+/)
        .map((tag) => tag.trim())
        .filter(Boolean)
        .slice(0, 8),
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{note ? '编辑备忘录' : '新增随手记'}</DialogTitle>
          <DialogDescription>容易忘的小细节，先记下来，之后可按日期、分类和关键词查找。</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>日期</Label>
              <Input type="date" value={noteDate} onChange={(event) => setNoteDate(event.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>分类</Label>
              <Input
                list="note-categories"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              />
              <datalist id="note-categories">
                {CATEGORY_SUGGESTIONS.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>标题</Label>
            <Input
              value={title}
              placeholder="例如：取快递时顺便买牛奶"
              onChange={(event) => setTitle(event.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label>内容</Label>
            <Textarea
              rows={5}
              value={content}
              placeholder="记录具体细节、时间、地点或下一步要做的事。"
              onChange={(event) => setContent(event.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label>标签（用逗号、顿号或空格分隔）</Label>
            <Input
              value={tags}
              placeholder="例如：快递、牛奶、周末"
              onChange={(event) => setTags(event.target.value)}
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button onClick={handleSubmit}>{note ? '保存修改' : '保存备忘'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
