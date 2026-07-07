import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import { Table } from '@tiptap/extension-table';
import { TableRow } from '@tiptap/extension-table-row';
import { TableCell } from '@tiptap/extension-table-cell';
import { TableHeader } from '@tiptap/extension-table-header';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Code,
  List,
  ListOrdered,
  Quote,
  Undo,
  Redo,
  Link as LinkIcon,
  Image as ImageIcon,
  Table as TableIcon,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Heading1,
  Heading2,
  Heading3,
  Palette,
} from 'lucide-react';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { useCallback, useState } from 'react';

interface RichTextEditorProps {
  content: string;
  onChange: (content: string) => void;
  placeholder?: string;
}

export function RichTextEditor({ content, onChange }: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ underline: false, link: false }),
      Underline,
      TextStyle,
      Color,
      Link.configure({
        openOnClick: false,
      }),
      Image,
      Table.configure({
        resizable: true,
      }),
      TableRow,
      TableHeader,
      TableCell,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          'prose prose-sm sm:prose lg:prose-lg xl:prose-2xl mx-auto focus:outline-none min-h-[300px] p-4',
      },
    },
  });

  const setLink = useCallback(() => {
    if (!editor) return;

    const previousUrl = editor.getAttributes('link').href;
    const url = window.prompt('URL:', previousUrl);

    if (url === null) return;

    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }

    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  }, [editor]);

  const addImage = useCallback(() => {
    if (!editor) return;

    const url = window.prompt('Resim URL:');

    if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  }, [editor]);

  const insertTable = useCallback(() => {
    if (!editor) return;
    editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
  }, [editor]);

  const [showColorPicker, setShowColorPicker] = useState(false);

  const TEXT_COLORS = [
    { name: 'Siyah', color: '#000000' },
    { name: 'Beyaz', color: '#ffffff' },
    { name: 'Kırmızı', color: '#ef4444' },
    { name: 'Bordo', color: '#991b1b' },
    { name: 'Turuncu', color: '#f97316' },
    { name: 'Kahverengi', color: '#92400e' },
    { name: 'Sarı', color: '#eab308' },
    { name: 'Yeşil', color: '#22c55e' },
    { name: 'Zümrüt', color: '#059669' },
    { name: 'Mavi', color: '#3b82f6' },
    { name: 'Lacivert', color: '#1e40af' },
    { name: 'Mor', color: '#a855f7' },
    { name: 'Pembe', color: '#ec4899' },
    { name: 'Gri', color: '#6b7280' },
  ];

  if (!editor) {
    return null;
  }

  return (
    <div className="border rounded-lg bg-white">
      {/* Toolbar */}
      <div className="sticky top-0 z-20 bg-slate-100 p-2 border-b flex flex-wrap gap-1 shadow-sm">
        {/* Text Style */}
        <Button
          type="button"
          variant={editor.isActive('heading', { level: 1 }) ? 'default' : 'outline'}
          size="sm"
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          title="Başlık 1"
          className="text-slate-700 dark:text-slate-200"
        >
          <Heading1 className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant={editor.isActive('heading', { level: 2 }) ? 'default' : 'outline'}
          size="sm"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          title="Başlık 2"
          className="text-slate-700 dark:text-slate-200"
        >
          <Heading2 className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant={editor.isActive('heading', { level: 3 }) ? 'default' : 'outline'}
          size="sm"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          title="Başlık 3"
          className="text-slate-700 dark:text-slate-200"
        >
          <Heading3 className="h-4 w-4" />
        </Button>

        <Separator orientation="vertical" className="h-8 mx-1" />

        {/* Text Formatting */}
        <Button
          type="button"
          variant={editor.isActive('bold') ? 'default' : 'outline'}
          size="sm"
          onClick={() => editor.chain().focus().toggleBold().run()}
          title="Kalın"
          className="text-slate-700 dark:text-slate-200"
        >
          <Bold className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant={editor.isActive('italic') ? 'default' : 'outline'}
          size="sm"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          title="İtalik"
          className="text-slate-700 dark:text-slate-200"
        >
          <Italic className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant={editor.isActive('underline') ? 'default' : 'outline'}
          size="sm"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          title="Altı Çizili"
          className="text-slate-700 dark:text-slate-200"
        >
          <UnderlineIcon className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant={editor.isActive('strike') ? 'default' : 'outline'}
          size="sm"
          onClick={() => editor.chain().focus().toggleStrike().run()}
          title="Üstü Çizili"
          className="text-slate-700 dark:text-slate-200"
        >
          <Strikethrough className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant={editor.isActive('code') ? 'default' : 'outline'}
          size="sm"
          onClick={() => editor.chain().focus().toggleCode().run()}
          title="Kod"
          className="text-slate-700 dark:text-slate-200"
        >
          <Code className="h-4 w-4" />
        </Button>

        <Separator orientation="vertical" className="h-8 mx-1" />

        {/* Lists */}
        <Button
          type="button"
          variant={editor.isActive('bulletList') ? 'default' : 'outline'}
          size="sm"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          title="Madde İşaretli Liste"
          className="text-slate-700 dark:text-slate-200"
        >
          <List className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant={editor.isActive('orderedList') ? 'default' : 'outline'}
          size="sm"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          title="Numaralı Liste"
          className="text-slate-700 dark:text-slate-200"
        >
          <ListOrdered className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant={editor.isActive('blockquote') ? 'default' : 'outline'}
          size="sm"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          title="Alıntı"
          className="text-slate-700 dark:text-slate-200"
        >
          <Quote className="h-4 w-4" />
        </Button>

        <Separator orientation="vertical" className="h-8 mx-1" />

        {/* Alignment */}
        <Button
          type="button"
          variant={editor.isActive({ textAlign: 'left' }) ? 'default' : 'outline'}
          size="sm"
          onClick={() => editor.chain().focus().setTextAlign('left').run()}
          title="Sola Hizala"
          className="text-slate-700 dark:text-slate-200"
        >
          <AlignLeft className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant={editor.isActive({ textAlign: 'center' }) ? 'default' : 'outline'}
          size="sm"
          onClick={() => editor.chain().focus().setTextAlign('center').run()}
          title="Ortala"
          className="text-slate-700 dark:text-slate-200"
        >
          <AlignCenter className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant={editor.isActive({ textAlign: 'right' }) ? 'default' : 'outline'}
          size="sm"
          onClick={() => editor.chain().focus().setTextAlign('right').run()}
          title="Sağa Hizala"
          className="text-slate-700 dark:text-slate-200"
        >
          <AlignRight className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant={editor.isActive({ textAlign: 'justify' }) ? 'default' : 'outline'}
          size="sm"
          onClick={() => editor.chain().focus().setTextAlign('justify').run()}
          title="İki Yana Yasla"
          className="text-slate-700 dark:text-slate-200"
        >
          <AlignJustify className="h-4 w-4" />
        </Button>

        <Separator orientation="vertical" className="h-8 mx-1" />

        {/* Insert */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={setLink}
          title="Link Ekle"
          className="text-slate-700 dark:text-slate-200"
        >
          <LinkIcon className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addImage}
          title="Resim Ekle"
          className="text-slate-700 dark:text-slate-200"
        >
          <ImageIcon className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={insertTable}
          title="Tablo Ekle"
          className="text-slate-700 dark:text-slate-200"
        >
          <TableIcon className="h-4 w-4" />
        </Button>

        {/* Color Picker */}
        <div className="relative">
          <Button
            type="button"
            variant={editor.getAttributes('textStyle').color ? 'default' : 'outline'}
            size="sm"
            onClick={() => setShowColorPicker(!showColorPicker)}
            title="Yazı Rengi"
            className="text-slate-700 dark:text-slate-200"
          >
            <Palette className="h-4 w-4" />
          </Button>
          {showColorPicker && (
            <div className="absolute top-full mt-1 left-0 z-50 w-56 bg-white rounded-xl shadow-2xl border border-slate-200 p-3">
              <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-100">
                <Palette className="h-4 w-4 text-slate-600" />
                <span className="text-sm font-semibold text-slate-700">Yazı Rengi</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {TEXT_COLORS.map((c) => {
                  const isActive = editor.getAttributes('textStyle').color === c.color;
                  return (
                    <button
                      key={c.color}
                      type="button"
                      onClick={() => {
                        editor.chain().focus().setColor(c.color).run();
                        setShowColorPicker(false);
                      }}
                      className={`flex flex-col items-center gap-0.5 p-1.5 rounded-lg transition-all ${
                        isActive
                          ? 'bg-slate-100 ring-2 ring-slate-400 ring-offset-1'
                          : 'hover:bg-slate-50'
                      }`}
                      title={c.name}
                    >
                      <span
                        className="w-5 h-5 rounded-full border border-slate-300 shadow-sm"
                        style={{ backgroundColor: c.color }}
                      />
                      <span className="text-[9px] text-slate-500 truncate w-full text-center leading-tight">
                        {c.name}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    editor.chain().focus().unsetColor().run();
                    setShowColorPicker(false);
                  }}
                  className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-700 hover:bg-slate-50 px-2 py-1.5 rounded-md transition-colors"
                >
                  <span className="w-4 h-4 rounded-full border-2 border-slate-300 flex items-center justify-center">
                    <span className="w-2.5 h-0.5 bg-slate-400 rotate-45 absolute" />
                  </span>
                  Temizle
                </button>
                <div className="flex-1" />
                <label className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-700 cursor-pointer px-2 py-1.5 rounded-md hover:bg-slate-50 transition-colors">
                  <input
                    type="color"
                    onChange={(e) => {
                      editor.chain().focus().setColor(e.target.value).run();
                      setShowColorPicker(false);
                    }}
                    className="w-5 h-5 rounded cursor-pointer border-0 p-0"
                  />
                  Özel
                </label>
              </div>
            </div>
          )}
        </div>

        <Separator orientation="vertical" className="h-8 mx-1" />

        {/* Undo/Redo */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          title="Geri Al"
          className="text-slate-700 dark:text-slate-200"
        >
          <Undo className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          title="Yinele"
          className="text-slate-700 dark:text-slate-200"
        >
          <Redo className="h-4 w-4" />
        </Button>
      </div>

      {/* Editor Content */}
      <EditorContent editor={editor} className="bg-white min-h-[300px] p-4" />
    </div>
  );
}
