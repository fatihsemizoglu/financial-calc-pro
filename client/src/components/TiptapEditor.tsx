import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import { Table } from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableHeader from '@tiptap/extension-table-header';
import TableCell from '@tiptap/extension-table-cell';
import Highlight from '@tiptap/extension-highlight';
import Youtube from '@tiptap/extension-youtube';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import CharacterCount from '@tiptap/extension-character-count';
import { FontFamily } from '@tiptap/extension-font-family';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import { common, createLowlight } from 'lowlight';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Link as LinkIcon,
  Image as ImageIcon,
  Heading1,
  Heading2,
  Heading3,
  Undo,
  Redo,
  Grid3x3,
  X,
  Highlighter,
  Code,
  Youtube as YoutubeIcon,
  Smile,
  Type,
  Palette,
} from 'lucide-react';
import { useRef, useEffect, useState, useCallback } from 'react';
import './tiptap-styles.css';

const lowlight = createLowlight(common);

interface TiptapEditorProps {
  content: string;
  onChange: (content: string) => void;
}

// Interactive Grid Picker Component
const TableGridPicker = ({ onSelect }: { onSelect: (rows: number, cols: number) => void }) => {
  const [hoveredCell, setHoveredCell] = useState<{ row: number; col: number } | null>(null);
  const rows = 10;
  const cols = 10;

  const handleMouseEnter = (row: number, col: number) => {
    setHoveredCell({ row, col });
  };

  const handleMouseLeave = () => {
    setHoveredCell(null);
  };

  const handleClick = () => {
    if (hoveredCell) {
      onSelect(hoveredCell.row + 1, hoveredCell.col + 1);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-700">
          {hoveredCell ? (
            <span className="flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-violet-500 text-white font-bold text-sm">
                {hoveredCell.row + 1}×{hoveredCell.col + 1}
              </span>
              <span>tablo oluşturulacak</span>
            </span>
          ) : (
            'Hücre seçin'
          )}
        </p>
      </div>
      <div
        className="inline-grid gap-1.5 p-3 bg-white rounded-xl border-2 border-slate-200 shadow-inner"
        style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
      >
        {Array.from({ length: rows }).map((_, rowIndex) =>
          Array.from({ length: cols }).map((_, colIndex) => {
            const isSelected =
              hoveredCell && rowIndex <= hoveredCell.row && colIndex <= hoveredCell.col;
            return (
              <div
                key={`${rowIndex}-${colIndex}`}
                onMouseEnter={() => handleMouseEnter(rowIndex, colIndex)}
                className={`w-8 h-8 rounded-md border-2 transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? 'bg-gradient-to-br from-blue-500 to-violet-600 border-blue-400 shadow-lg scale-105'
                    : 'bg-white border-slate-200 hover:border-blue-300 hover:bg-blue-50'
                }`}
              />
            );
          }),
        )}
      </div>
      <p className="text-xs text-slate-400 text-center">Hızlı seçim için ızgaradan hücre seçin</p>
    </div>
  );
};

const MenuBar = ({ editor }: { editor: any }) => {
  if (!editor) return null;
  const [showTableDialog, setShowTableDialog] = useState(false);
  const [customRows, setCustomRows] = useState(3);
  const [customCols, setCustomCols] = useState(3);
  const [withHeader, setWithHeader] = useState(true);
  const [showYoutubeDialog, setShowYoutubeDialog] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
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

  const emojis = [
    '😀',
    '😂',
    '❤️',
    '👍',
    '🎉',
    '🔥',
    '✨',
    '💡',
    '📊',
    '💰',
    '📈',
    '🎯',
    '✅',
    '⚠️',
    '❌',
    '💼',
    '🏦',
    '💳',
    '📱',
    '⏰',
  ];

  const addImage = () => {
    const url = window.prompt('Görsel URL:');
    if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  };

  const setLink = () => {
    const url = window.prompt('Link URL:');
    if (url) {
      editor.chain().focus().setLink({ href: url }).run();
    }
  };

  const addYoutubeVideo = () => {
    if (youtubeUrl) {
      editor.commands.setYoutubeVideo({
        src: youtubeUrl,
        width: 640,
        height: 360,
      });
      setYoutubeUrl('');
      setShowYoutubeDialog(false);
    }
  };

  const insertEmoji = (emoji: string) => {
    editor.chain().focus().insertContent(emoji).run();
    setShowEmojiPicker(false);
  };

  const insertTable = useCallback(
    (rows: number, cols: number, header: boolean = true) => {
      editor.chain().focus().insertTable({ rows, cols, withHeaderRow: header }).run();
      setShowTableDialog(false);
      setCustomRows(3);
      setCustomCols(3);
      setWithHeader(true);
    },
    [editor],
  );

  const openTableDialog = () => {
    setCustomRows(3);
    setCustomCols(3);
    setWithHeader(true);
    setShowTableDialog(true);
  };

  return (
    <>
      <div className="sticky top-0 z-20 border-b bg-white/95 backdrop-blur-sm p-2 flex flex-wrap gap-1 items-center rounded-t-md shadow-sm">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={
            editor.isActive('bold')
              ? 'bg-blue-100 border-blue-300 text-blue-700'
              : 'text-slate-700 hover:bg-slate-50'
          }
        >
          <Bold className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={
            editor.isActive('italic')
              ? 'bg-blue-100 border-blue-300 text-blue-700'
              : 'text-slate-700 hover:bg-slate-50'
          }
        >
          <Italic className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={
            editor.isActive('underline')
              ? 'bg-blue-100 border-blue-300 text-blue-700'
              : 'text-slate-700 hover:bg-slate-50'
          }
        >
          <UnderlineIcon className="h-4 w-4" />
        </Button>

        <div className="w-[1px] h-6 bg-slate-300 mx-1" />

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          className={
            editor.isActive('heading', { level: 1 })
              ? 'bg-blue-100 border-blue-300 text-blue-700'
              : 'text-slate-700 hover:bg-slate-50'
          }
        >
          <Heading1 className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={
            editor.isActive('heading', { level: 2 })
              ? 'bg-blue-100 border-blue-300 text-blue-700'
              : 'text-slate-700 hover:bg-slate-50'
          }
        >
          <Heading2 className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className={
            editor.isActive('heading', { level: 3 })
              ? 'bg-blue-100 border-blue-300 text-blue-700'
              : 'text-slate-700 hover:bg-slate-50'
          }
        >
          <Heading3 className="h-4 w-4" />
        </Button>

        <div className="w-[1px] h-6 bg-slate-300 mx-1" />

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={
            editor.isActive('bulletList')
              ? 'bg-blue-100 border-blue-300 text-blue-700'
              : 'text-slate-700 hover:bg-slate-50'
          }
        >
          <List className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={
            editor.isActive('orderedList')
              ? 'bg-blue-100 border-blue-300 text-blue-700'
              : 'text-slate-700 hover:bg-slate-50'
          }
        >
          <ListOrdered className="h-4 w-4" />
        </Button>

        <div className="w-[1px] h-6 bg-slate-300 mx-1" />

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => editor.chain().focus().setTextAlign('left').run()}
          className={
            editor.isActive({ textAlign: 'left' })
              ? 'bg-blue-100 border-blue-300 text-blue-700'
              : 'text-slate-700 hover:bg-slate-50'
          }
        >
          <AlignLeft className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => editor.chain().focus().setTextAlign('center').run()}
          className={
            editor.isActive({ textAlign: 'center' })
              ? 'bg-blue-100 border-blue-300 text-blue-700'
              : 'text-slate-700 hover:bg-slate-50'
          }
        >
          <AlignCenter className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => editor.chain().focus().setTextAlign('right').run()}
          className={
            editor.isActive({ textAlign: 'right' })
              ? 'bg-blue-100 border-blue-300 text-blue-700'
              : 'text-slate-700 hover:bg-slate-50'
          }
        >
          <AlignRight className="h-4 w-4" />
        </Button>

        <div className="w-[1px] h-6 bg-slate-300 mx-1" />

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={setLink}
          className="text-slate-700 hover:bg-slate-50"
        >
          <LinkIcon className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addImage}
          className="text-slate-700 hover:bg-slate-50"
        >
          <ImageIcon className="h-4 w-4" />
        </Button>

        {/* NEW: Highlight Button */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => editor.chain().focus().toggleHighlight().run()}
          className={
            editor.isActive('highlight')
              ? 'bg-yellow-100 border-yellow-300 text-yellow-700'
              : 'text-slate-700 hover:bg-slate-50'
          }
          title="Highlight"
        >
          <Highlighter className="h-4 w-4" />
        </Button>

        {/* NEW: Code Block Button */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          className={
            editor.isActive('codeBlock')
              ? 'bg-gray-100 border-gray-300 text-gray-700'
              : 'text-slate-700 hover:bg-slate-50'
          }
          title="Code Block"
        >
          <Code className="h-4 w-4" />
        </Button>

        {/* Color Picker */}
        <div className="relative">
          <Button
            type="button"
            variant={editor.getAttributes('textStyle').color ? 'default' : 'outline'}
            size="sm"
            onClick={() => setShowColorPicker(!showColorPicker)}
            className={
              editor.getAttributes('textStyle').color ? '' : 'text-slate-700 hover:bg-slate-50'
            }
            title="Yazı Rengi"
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

        {/* NEW: YouTube Video Button */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setShowYoutubeDialog(true)}
          className="text-red-600 hover:bg-red-50"
          title="YouTube Video Ekle"
        >
          <YoutubeIcon className="h-4 w-4" />
        </Button>

        {/* NEW: Emoji Picker Button */}
        <div className="relative">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className="text-slate-700 hover:bg-slate-50"
            title="Emoji Ekle"
          >
            <Smile className="h-4 w-4" />
          </Button>
          {showEmojiPicker && (
            <div className="absolute top-full mt-1 left-0 bg-white border rounded-lg shadow-lg p-2 z-50 grid grid-cols-10 gap-1">
              {emojis.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => insertEmoji(emoji)}
                  className="w-8 h-8 hover:bg-slate-100 rounded transition-colors text-lg"
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="w-[1px] h-6 bg-slate-300 mx-1" />

        {/* Table Button - Enhanced */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={openTableDialog}
          className={
            editor.isActive('table')
              ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white border-blue-400 shadow-lg ring-2 ring-blue-200'
              : 'text-slate-700 hover:bg-gradient-to-r hover:from-blue-50 hover:to-violet-50 hover:border-blue-400 hover:shadow-md'
          }
        >
          <Grid3x3 className="h-4 w-4 mr-1.5" />
          Tablo Ekle
        </Button>

        <div className="flex-grow" />

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => editor.chain().focus().undo().run()}
          className="text-slate-700 hover:bg-slate-50"
        >
          <Undo className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => editor.chain().focus().redo().run()}
          className="text-slate-700 hover:bg-slate-50"
        >
          <Redo className="h-4 w-4" />
        </Button>

        {/* Table editing buttons when table is active */}
        {editor.isActive('table') && (
          <>
            <div className="w-[1px] h-6 bg-slate-300 mx-1" />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => editor.chain().focus().addColumnAfter().run()}
              className="text-emerald-600 hover:bg-emerald-50 hover:border-emerald-300"
              title="Sütun Ekle"
            >
              +Sütun
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => editor.chain().focus().addRowAfter().run()}
              className="text-emerald-600 hover:bg-emerald-50 hover:border-emerald-300"
              title="Satır Ekle"
            >
              +Satır
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => editor.chain().focus().deleteColumn().run()}
              className="text-red-600 hover:bg-red-50 hover:border-red-300"
              title="Sütun Sil"
            >
              -Sütun
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => editor.chain().focus().deleteRow().run()}
              className="text-red-600 hover:bg-red-50 hover:border-red-300"
              title="Satır Sil"
            >
              -Satır
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => editor.chain().focus().deleteTable().run()}
              className="text-red-600 hover:bg-red-50 hover:border-red-300"
              title="Tabloyu Sil"
            >
              <X className="h-4 w-4" />
            </Button>
          </>
        )}
      </div>

      {/* Enhanced Table Dialog */}
      <Dialog open={showTableDialog} onOpenChange={setShowTableDialog}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto bg-gradient-to-br from-white to-slate-50 border-0 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl">
              <div className="p-2.5 bg-gradient-to-br from-blue-600 to-violet-600 rounded-xl shadow-lg">
                <Grid3x3 className="h-7 w-7 text-white" />
              </div>
              <div>
                <span className="block">Etkileyici Tablo Oluştur</span>
                <span className="text-xs font-normal text-slate-500">
                  Makalelerinizi profesyonel tablolarla zenginleştirin
                </span>
              </div>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-5 py-4">
            {/* Interactive Grid Picker */}
            <div className="p-5 bg-gradient-to-br from-white to-blue-50/30 rounded-2xl border-2 border-blue-100 shadow-sm">
              <p className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                <span className="w-6 h-6 rounded-md bg-blue-100 text-blue-600 flex items-center justify-center text-xs">
                  🎯
                </span>
                Hızlı Izgara Seçimi
              </p>
              <TableGridPicker
                onSelect={(rows, cols) => {
                  insertTable(rows, cols, withHeader);
                }}
              />
            </div>

            <div className="flex items-center gap-4">
              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-slate-300 to-transparent" />
              <span className="text-sm text-slate-400 font-medium">veya özel boyut girin</span>
              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-slate-300 to-transparent" />
            </div>

            {/* Custom Size */}
            <div className="space-y-4 p-5 bg-white rounded-2xl border-2 border-slate-200 shadow-sm">
              <p className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <span className="w-6 h-6 rounded-md bg-violet-100 text-violet-600 flex items-center justify-center text-xs">
                  ⚙
                </span>
                Özel Tablo Boyutu
              </p>
              <div className="flex gap-4 items-end">
                <div className="flex-1">
                  <Label
                    htmlFor="table-rows"
                    className="text-xs text-slate-500 mb-2 block font-semibold"
                  >
                    Satır Sayısı
                  </Label>
                  <Input
                    id="table-rows"
                    type="number"
                    min="1"
                    max="50"
                    value={customRows}
                    onChange={(e) =>
                      setCustomRows(Math.min(50, Math.max(1, parseInt(e.target.value) || 1)))
                    }
                    className="h-11 rounded-xl border-slate-200 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 text-center font-semibold"
                  />
                </div>
                <div className="text-slate-300 text-2xl font-light pb-3">×</div>
                <div className="flex-1">
                  <Label
                    htmlFor="table-cols"
                    className="text-xs text-slate-500 mb-2 block font-semibold"
                  >
                    Sütun Sayısı
                  </Label>
                  <Input
                    id="table-cols"
                    type="number"
                    min="1"
                    max="15"
                    value={customCols}
                    onChange={(e) =>
                      setCustomCols(Math.min(15, Math.max(1, parseInt(e.target.value) || 1)))
                    }
                    className="h-11 rounded-xl border-slate-200 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 text-center font-semibold"
                  />
                </div>
              </div>
            </div>

            {/* Header Row Toggle */}
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-violet-50 rounded-xl border-2 border-blue-200">
              <div>
                <Label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-blue-500 text-white flex items-center justify-center text-[10px]">
                    B
                  </span>
                  Başlık Satırı Ekle
                </Label>
                <p className="text-xs text-slate-500 mt-1">
                  İlk satırı kalın başlık olarak oluştur
                </p>
              </div>
              <Switch
                checked={withHeader}
                onCheckedChange={setWithHeader}
                className="data-[state=checked]:bg-blue-600"
              />
            </div>

            {/* Preview */}
            <div className="p-5 bg-gradient-to-br from-violet-50 to-blue-50 rounded-2xl border-2 border-violet-200 shadow-inner">
              <p className="text-xs font-bold text-slate-700 mb-3 flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-green-500 text-white flex items-center justify-center text-[10px]">
                  👁
                </span>
                Tablo Önizleme
              </p>
              <div className="overflow-x-auto rounded-lg">
                <table className="w-full border-collapse text-xs">
                  {withHeader && (
                    <thead>
                      <tr>
                        {Array.from({ length: customCols }).map((_, i) => (
                          <th
                            key={i}
                            className="border border-slate-300 bg-gradient-to-r from-blue-600 to-violet-600 text-white px-3 py-2.5 font-bold text-center shadow-sm"
                          >
                            Başlık {i + 1}
                          </th>
                        ))}
                      </tr>
                    </thead>
                  )}
                  <tbody>
                    {Array.from({
                      length: withHeader ? Math.max(0, customRows - 1) : customRows,
                    }).map((_, rowIdx) => (
                      <tr key={rowIdx} className={rowIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                        {Array.from({ length: customCols }).map((_, colIdx) => (
                          <td
                            key={colIdx}
                            className="border border-slate-200 px-3 py-2 text-slate-400 text-center"
                          >
                            {rowIdx + 1},{colIdx + 1}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-3 flex items-center justify-center gap-3">
                <div className="px-3 py-1.5 bg-white rounded-lg border border-slate-200 shadow-sm">
                  <span className="text-xs font-bold text-slate-700">
                    {customRows} satır × {customCols} sütun
                  </span>
                  <span className="text-xs text-slate-500 ml-2">
                    ({customRows * customCols} hücre)
                  </span>
                </div>
                {withHeader && (
                  <div className="px-3 py-1.5 bg-blue-100 rounded-lg border border-blue-200">
                    <span className="text-xs font-semibold text-blue-700">
                      ✓ başlık satırı dahil
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setShowTableDialog(false)}
              className="rounded-xl border-slate-200 hover:bg-slate-50"
            >
              İptal
            </Button>
            <Button
              onClick={() => insertTable(customRows, customCols, withHeader)}
              className="bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 text-white rounded-xl shadow-lg hover:shadow-xl transition-all ml-2 px-6"
            >
              <Grid3x3 className="h-5 w-5 mr-2" />
              Tablo Oluştur ({customRows}×{customCols})
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* YouTube Video Dialog */}
      <Dialog open={showYoutubeDialog} onOpenChange={setShowYoutubeDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <YoutubeIcon className="h-5 w-5 text-red-600" />
              YouTube Video Ekle
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="youtube-url">Video URL</Label>
              <Input
                id="youtube-url"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="mt-2"
              />
              <p className="text-xs text-slate-500 mt-2">
                YouTube video URL'sini buraya yapıştırın
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowYoutubeDialog(false)}>
              İptal
            </Button>
            <Button onClick={addYoutubeVideo} className="bg-red-600 hover:bg-red-700">
              <YoutubeIcon className="h-4 w-4 mr-2" />
              Video Ekle
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default function TiptapEditor({ content, onChange }: TiptapEditorProps) {
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        underline: false,
        link: false,
        codeBlock: false,
      }),
      Underline,
      Link.configure({ openOnClick: false }),
      Image,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Table.configure({
        resizable: true,
      }),
      TableRow,
      TableHeader,
      TableCell,
      Highlight.configure({ multicolor: true }),
      Youtube.configure({
        controls: true,
        nocookie: true,
      }),
      CodeBlockLowlight.configure({
        lowlight,
      }),
      CharacterCount,
      TextStyle,
      Color,
      FontFamily.configure({
        types: ['textStyle'],
      }),
    ],
    content: content,
    onUpdate: ({ editor }) => {
      onChangeRef.current(editor.getHTML());
    },
  });

  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content);
    }
  }, [editor, content]);

  return (
    <div className="border rounded-lg shadow-lg focus-within:ring-2 ring-primary/20 transition-all">
      <MenuBar editor={editor} />
      <EditorContent
        editor={editor}
        className="prose prose-sm max-w-none p-4 min-h-[400px] focus:outline-none tiptap-editor tiptap-table-styles"
      />
      {/* Word Count Footer */}
      {editor && (
        <div className="border-t bg-slate-50 px-4 py-2 text-xs text-slate-600 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <Type className="h-3 w-3" />
              <strong>{editor.storage.characterCount.words()}</strong> kelime
            </span>
            <span className="flex items-center gap-1">
              <strong>{editor.storage.characterCount.characters()}</strong> karakter
            </span>
          </div>
          <div className="text-slate-400">Tiptap Editör v3.15</div>
        </div>
      )}
    </div>
  );
}
