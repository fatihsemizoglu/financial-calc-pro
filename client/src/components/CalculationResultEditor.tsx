import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import { Table } from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import Youtube from '@tiptap/extension-youtube';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import CharacterCount from '@tiptap/extension-character-count';
import { common, createLowlight } from 'lowlight';
import { Node } from '@tiptap/core';
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  List,
  ListOrdered,
  Quote,
  Undo,
  Redo,
  Link as LinkIcon,
  Image as ImageIconLucide,
  Table as TableIcon,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Heading1,
  Heading2,
  Heading3,
  Calculator,
  FunctionSquare,
  Type,
  AlertCircle,
  Highlighter,
  Code,
  Eye,
  Palette,
} from 'lucide-react';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { useCallback, useState } from 'react';
import { Input } from './ui/input';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import './tiptap-styles.css';

const lowlight = createLowlight(common);

interface CalculationResultEditorProps {
  content: string;
  onChange: (content: string) => void;
  placeholder?: string;
  mode?: 'edit' | 'preview';
}

// Calculation block data structure
interface CalculationBlock {
  id: string;
  name: string;
  inputs: Record<string, number>;
  formula: string;
  result: number;
}

// Image Card data structure
interface ImageCard {
  id: string;
  imageUrl: string;
  title: string;
  description: string;
  link?: string;
}

// Note/Alert data structure
interface NoteData {
  id: string;
  title: string;
  content: string;
  type: 'info' | 'warning' | 'success' | 'error';
}

// Custom node for Image Card
const ImageCardNode = Node.create({
  name: 'imageCard',
  group: 'block',
  atom: true,
  addAttributes() {
    return {
      imageUrl: { default: '' },
      title: { default: '' },
      description: { default: '' },
      link: { default: '' },
    };
  },
  parseHTML() {
    return [{ tag: 'div.image-card' }];
  },
  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      {
        class: 'image-card',
        style:
          'border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.1); border: 1px solid #e5e7eb; margin: 16px 0;',
      },
      HTMLAttributes.imageUrl
        ? [
            'img',
            {
              src: HTMLAttributes.imageUrl,
              alt: HTMLAttributes.title,
              style: 'width: 100%; height: 200px; object-fit: cover;',
            },
          ]
        : '',
      [
        'div',
        { style: 'padding: 16px; background: white;' },
        [
          'h3',
          { style: 'font-size: 20px; font-weight: 700; color: #1f2937; margin-bottom: 8px;' },
          HTMLAttributes.title,
        ],
        ['p', { style: 'color: #6b7280;' }, HTMLAttributes.description],
        HTMLAttributes.link
          ? [
              'a',
              {
                href: HTMLAttributes.link,
                style:
                  'display: inline-block; margin-top: 12px; color: #2563eb; font-weight: 500; text-decoration: none;',
              },
              'Devamını Oku →',
            ]
          : '',
      ],
    ];
  },
});

// Custom node for Note
const NoteNode = Node.create({
  name: 'note',
  group: 'block',
  atom: true,
  addAttributes() {
    return {
      type: { default: 'info' },
      title: { default: '' },
      content: { default: '' },
    };
  },
  parseHTML() {
    return [{ tag: 'div.note-block' }];
  },
  renderHTML({ HTMLAttributes }) {
    const colors = {
      info: {
        bg: '#eff6ff',
        border: '#bfdbfe',
        icon: '#2563eb',
        title: '#1e40af',
        iconBg: '#dbeafe',
      },
      warning: {
        bg: '#fefce8',
        border: '#fde047',
        icon: '#ca8a04',
        title: '#854d0e',
        iconBg: '#fef9c3',
      },
      success: {
        bg: '#f0fdf4',
        border: '#bbf7d0',
        icon: '#16a34a',
        title: '#166534',
        iconBg: '#dcfce7',
      },
      error: {
        bg: '#fef2f2',
        border: '#fecaca',
        icon: '#dc2626',
        title: '#991b1b',
        iconBg: '#fee2e2',
      },
    };
    const c = colors[HTMLAttributes.type as keyof typeof colors] || colors.info;
    return [
      'div',
      {
        class: 'note-block',
        style: `background: ${c.bg}; border: 1px solid ${c.border}; border-radius: 8px; padding: 16px; margin: 16px 0; display: flex; gap: 12px; align-items: flex-start;`,
      },
      [
        'div',
        {
          style: `background: ${c.iconBg}; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0;`,
        },
        [
          'svg',
          {
            xmlns: 'http://www.w3.org/2000/svg',
            width: '18',
            height: '18',
            viewBox: '0 0 24 24',
            fill: 'none',
            stroke: c.icon,
            'stroke-width': '2',
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round',
          },
          ['circle', { cx: '12', cy: '12', r: '10' }],
          ['line', { x1: '12', y1: '16', x2: '12', y2: '12' }],
          ['line', { x1: '12', y1: '8', x2: '12.01', y2: '8' }],
        ],
      ],
      [
        'div',
        { style: 'flex: 1;' },
        [
          'strong',
          { style: `color: ${c.title}; font-weight: 600; display: block; margin-bottom: 4px;` },
          HTMLAttributes.title,
        ],
        ['p', { style: 'color: #374151; font-size: 14px;' }, HTMLAttributes.content],
      ],
    ];
  },
});

export function CalculationResultEditor({
  content,
  onChange,
  mode = 'edit',
}: CalculationResultEditorProps) {
  // Custom styles for the editor content
  const customStyles = `
    .custom-editor-content .image-card { border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.1); border: 1px solid #e5e7eb; margin: 16px 0; }
    .custom-editor-content .image-card img { width: 100%; height: 200px; object-fit: cover; }
    .custom-editor-content .image-card > div { padding: 16px; background: white; }
    .custom-editor-content .image-card h3 { font-size: 20px; font-weight: 700; color: #1f2937; margin-bottom: 8px; }
    .custom-editor-content .image-card p { color: #6b7280; }
    .custom-editor-content .note-block { border-radius: 8px; padding: 16px; margin: 16px 0; display: flex; gap: 12px; align-items: flex-start; }
    .custom-editor-content .calculation-block { border-radius: 12px; padding: 16px; margin: 12px 0; border-width: 2px; }
    .custom-editor-content .math-formula { background: #f1f5f9; padding: 12px; border-radius: 8px; margin: 8px 0; font-family: monospace; text-align: center; font-size: 16px; }
  `;

  const [showMathModal, setShowMathModal] = useState(false);
  const [showCalcModal, setShowCalcModal] = useState(false);
  const [showCardModal, setShowCardModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [mathInput, setMathInput] = useState('');
  const [calcData, setCalcData] = useState<CalculationBlock>({
    id: '',
    name: '',
    inputs: {},
    formula: '',
    result: 0,
  });
  const [cardData, setCardData] = useState<ImageCard>({
    id: '',
    imageUrl: '',
    title: '',
    description: '',
    link: '',
  });
  const [noteData, setNoteData] = useState<NoteData>({
    id: '',
    title: '',
    content: '',
    type: 'info',
  });
  const [readingMode, setReadingMode] = useState(false);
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

  const editor = useEditor({
    extensions: [
      ImageCardNode,
      NoteNode,
      StarterKit.configure({
        underline: false,
        link: false,
        codeBlock: false,
      }),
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
      Highlight.configure({ multicolor: true }),
      Youtube.configure({
        controls: true,
        nocookie: true,
      }),
      CodeBlockLowlight.configure({
        lowlight,
      }),
      CharacterCount,
    ],
    content,
    editable: mode === 'edit',
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: 'custom-editor-content max-w-none focus:outline-none min-h-[300px] p-4',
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

    // Insert a better formatted table with styling
    const tableHtml = `
      <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-family: system-ui, sans-serif; font-size: 14px;">
        <thead>
          <tr style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white;">
            <th style="padding: 12px; text-align: left; border: 1px solid #e2e8f0; font-weight: 600; color: white; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">Başlık 1</th>
            <th style="padding: 12px; text-align: left; border: 1px solid #e2e8f0; font-weight: 600; color: white; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">Başlık 2</th>
            <th style="padding: 12px; text-align: left; border: 1px solid #e2e8f0; font-weight: 600; color: white; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">Başlık 3</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="padding: 12px; border: 1px solid #e2e8f0; background: white;">Veri 1</td>
            <td style="padding: 12px; border: 1px solid #e2e8f0; background: white;">Veri 2</td>
            <td style="padding: 12px; border: 1px solid #e2e8f0; background: white;">Veri 3</td>
          </tr>
          <tr>
            <td style="padding: 12px; border: 1px solid #e2e8f0; background: #f8fafc;">Veri 4</td>
            <td style="padding: 12px; border: 1px solid #e2e8f0; background: #f8fafc;">Veri 5</td>
            <td style="padding: 12px; border: 1px solid #e2e8f0; background: #f8fafc;">Veri 6</td>
          </tr>
        </tbody>
      </table>
    `;

    editor.chain().focus().insertContent(tableHtml).run();
  }, [editor]);

  // Insert calculation block
  const insertCalculationBlock = useCallback(() => {
    if (!editor || !calcData.name) return;

    const calcHtml = `
      <div class="calculation-block" style="background: #f0fdf4; border: 2px solid #22c55e; border-radius: 12px; padding: 16px; margin: 16px 0;">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="4" height="4" x="16" y="16"/><rect width="4" height="4" x="4" y="4" /><rect width="4" height="4" x="16" y="4"/><rect width="4" height="4" x="4" y="16"/></svg>
          <strong style="color: #166534; font-weight: 600;">${calcData.name}</strong>
        </div>
        <div style="background: white; border-radius: 8px; padding: 8px; margin-bottom: 8px; font-family: monospace; font-size: 13px;">
          ${Object.entries(calcData.inputs)
            .map(
              ([key, value]) =>
                `<div><span style="color: #6b7280;">${key}:</span> <span style="font-weight: 600;">${value}</span></div>`,
            )
            .join('')}
        </div>
        <div style="text-align: center; font-size: 18px; font-weight: 700; color: #15803d;">
          ${calcData.formula} = <span style="font-size: 24px;">${calcData.result}</span>
        </div>
      </div>
    `;

    editor.chain().focus().insertContent(calcHtml).run();
    setCalcData({ id: '', name: '', inputs: {}, formula: '', result: 0 });
    setShowCalcModal(false);
  }, [editor, calcData]);

  // Insert image card using custom node
  const insertCard = useCallback(() => {
    if (!editor || !cardData.title) return;

    editor
      .chain()
      .focus()
      .insertContent({
        type: 'imageCard',
        attrs: {
          imageUrl: cardData.imageUrl,
          title: cardData.title,
          description: cardData.description,
          link: cardData.link,
        },
      })
      .run();

    setCardData({ id: '', imageUrl: '', title: '', description: '', link: '' });
    setShowCardModal(false);
  }, [editor, cardData]);

  // Insert note using custom node
  const insertNote = useCallback(() => {
    if (!editor || !noteData.title) return;

    editor
      .chain()
      .focus()
      .insertContent({
        type: 'note',
        attrs: {
          type: noteData.type,
          title: noteData.title,
          content: noteData.content,
        },
      })
      .run();

    setNoteData({ id: '', title: '', content: '', type: 'info' });
    setShowNoteModal(false);
  }, [editor, noteData]);

  if (!editor) {
    return null;
  }

  return (
    <div className="border rounded-lg bg-white">
      <style>{customStyles}</style>
      {/* Toolbar - Only show in edit mode */}
      {mode === 'edit' && (
        <div className="sticky top-0 z-20 bg-white p-2 border-b flex flex-wrap gap-1 shadow-sm">
          {/* Reading Mode */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setReadingMode(true)}
            title="Okuma Modu"
            className="border-violet-200 text-violet-600 hover:bg-violet-50 hover:text-violet-700"
          >
            <Eye className="h-4 w-4 mr-1" />
            <span className="text-xs font-semibold">Okuma</span>
          </Button>
          <Separator orientation="vertical" className="h-8 mx-1" />

          {/* Text Style */}
          <Button
            type="button"
            variant={editor.isActive('heading', { level: 1 }) ? 'default' : 'ghost'}
            size="sm"
            onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
            title="Başlık 1"
          >
            <Heading1 className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant={editor.isActive('heading', { level: 2 }) ? 'default' : 'ghost'}
            size="sm"
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            title="Başlık 2"
          >
            <Heading2 className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant={editor.isActive('heading', { level: 3 }) ? 'default' : 'ghost'}
            size="sm"
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
            title="Başlık 3"
          >
            <Heading3 className="h-4 w-4" />
          </Button>

          <Separator orientation="vertical" className="h-8 mx-1" />

          {/* Text Formatting */}
          <Button
            type="button"
            variant={editor.isActive('bold') ? 'default' : 'ghost'}
            size="sm"
            onClick={() => editor.chain().focus().toggleBold().run()}
            title="Kalın"
          >
            <Bold className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant={editor.isActive('italic') ? 'default' : 'ghost'}
            size="sm"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            title="İtalik"
          >
            <Italic className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant={editor.isActive('underline') ? 'default' : 'ghost'}
            size="sm"
            onClick={() => editor.chain().focus().toggleUnderline().run()}
            title="Altı Çizili"
          >
            <UnderlineIcon className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant={editor.isActive('strike') ? 'default' : 'ghost'}
            size="sm"
            onClick={() => editor.chain().focus().toggleStrike().run()}
            title="Üstü Çizili"
          >
            <Strikethrough className="h-4 w-4" />
          </Button>

          <Separator orientation="vertical" className="h-8 mx-1" />

          {/* Lists */}
          <Button
            type="button"
            variant={editor.isActive('bulletList') ? 'default' : 'ghost'}
            size="sm"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            title="Madde İşaretli Liste"
          >
            <List className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant={editor.isActive('orderedList') ? 'default' : 'ghost'}
            size="sm"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            title="Numaralı Liste"
          >
            <ListOrdered className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant={editor.isActive('blockquote') ? 'default' : 'ghost'}
            size="sm"
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            title="Alıntı"
          >
            <Quote className="h-4 w-4" />
          </Button>

          <Separator orientation="vertical" className="h-8 mx-1" />

          {/* Alignment */}
          <Button
            type="button"
            variant={editor.isActive({ textAlign: 'left' }) ? 'default' : 'ghost'}
            size="sm"
            onClick={() => editor.chain().focus().setTextAlign('left').run()}
            title="Sola Hizala"
          >
            <AlignLeft className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant={editor.isActive({ textAlign: 'center' }) ? 'default' : 'ghost'}
            size="sm"
            onClick={() => editor.chain().focus().setTextAlign('center').run()}
            title="Ortala"
          >
            <AlignCenter className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant={editor.isActive({ textAlign: 'right' }) ? 'default' : 'ghost'}
            size="sm"
            onClick={() => editor.chain().focus().setTextAlign('right').run()}
            title="Sağa Hizala"
          >
            <AlignRight className="h-4 w-4" />
          </Button>

          <Separator orientation="vertical" className="h-8 mx-1" />

          {/* Calculation Tools */}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowMathModal(true)}
            title="Matematiksel Formül Ekle"
            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
          >
            <FunctionSquare className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowCalcModal(true)}
            title="Hesaplama Bloğu Ekle"
            className="text-green-600 hover:text-green-700 hover:bg-green-50"
          >
            <Calculator className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowCardModal(true)}
            title="Resimli Kart Ekle"
            className="text-purple-600 hover:text-purple-700 hover:bg-purple-50"
          >
            <Type className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowNoteModal(true)}
            title="Not/uyarı Ekle"
            className="text-yellow-600 hover:text-yellow-700 hover:bg-yellow-50"
          >
            <AlertCircle className="h-4 w-4" />
          </Button>

          <Separator orientation="vertical" className="h-8 mx-1" />

          {/* Insert */}
          <Button type="button" variant="ghost" size="sm" onClick={setLink} title="Link Ekle">
            <LinkIcon className="h-4 w-4" />
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={addImage} title="Resim Ekle">
            <ImageIconLucide className="h-4 w-4" />
          </Button>

          {/* NEW: Highlight */}
          <Button
            type="button"
            variant={editor.isActive('highlight') ? 'default' : 'ghost'}
            size="sm"
            onClick={() => editor.chain().focus().toggleHighlight().run()}
            title="Highlight"
          >
            <Highlighter className="h-4 w-4" />
          </Button>

          {/* NEW: Code Block */}
          <Button
            type="button"
            variant={editor.isActive('codeBlock') ? 'default' : 'ghost'}
            size="sm"
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
            title="Code Block"
          >
            <Code className="h-4 w-4" />
          </Button>

          {/* Color Picker */}
          <div className="relative">
            <Button
              type="button"
              variant={editor.getAttributes('textStyle').color ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setShowColorPicker(!showColorPicker)}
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

          <Button type="button" variant="ghost" size="sm" onClick={insertTable} title="Tablo Ekle">
            <TableIcon className="h-4 w-4" />
          </Button>

          <Separator orientation="vertical" className="h-8 mx-1" />

          {/* Undo/Redo */}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().undo().run()}
            disabled={!editor.can().undo()}
            title="Geri Al"
          >
            <Undo className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().redo().run()}
            disabled={!editor.can().redo()}
            title="Yinele"
          >
            <Redo className="h-4 w-4" />
          </Button>
        </div>
      )}

      {readingMode ? (
        <div>
          {/* Reading Mode Header */}
          <div className="sticky top-0 z-20 bg-gradient-to-r from-violet-50 to-indigo-50 border-b px-4 py-3 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-violet-100 rounded-lg">
                <Eye className="h-4 w-4 text-violet-600" />
              </div>
              <div>
                <span className="text-sm font-semibold text-violet-800">Okuma Modu</span>
                <span className="text-xs text-violet-500 ml-2">İçeriği önizle</span>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setReadingMode(false)}
              className="rounded-lg text-xs border-violet-200 text-violet-600 hover:bg-violet-50"
            >
              Düzenlemeye Dön
            </Button>
          </div>
          {/* Reading Mode Content */}
          <div className="p-8 sm:p-12 bg-gradient-to-b from-white to-slate-50 min-h-[400px]">
            <div className="custom-editor-content prose prose-base prose-slate max-w-4xl mx-auto">
              <div dangerouslySetInnerHTML={{ __html: editor?.getHTML() || content }} />
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Editor Content */}
          <EditorContent
            editor={editor}
            className={`bg-white ${mode === 'preview' ? 'pointer-events-none' : ''}`}
          />

          {/* Word Count Footer */}
          {mode === 'edit' && editor && (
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
              <div className="text-slate-400">Gelişmiş Editör</div>
            </div>
          )}
        </>
      )}

      {/* Mathematical Formula Modal */}
      {showMathModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <Card className="w-full max-w-md mx-4">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <FunctionSquare className="h-5 w-5 text-blue-600" />
                <h3 className="text-lg font-semibold">Matematiksel Formül Ekle</h3>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Formül</label>
                  <Input
                    value={mathInput}
                    onChange={(e) => setMathInput(e.target.value)}
                    placeholder="Örn: (1000 * 0.18) + 1000"
                    className="font-mono"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Temel matematiksel işlemler: +, -, *, /, ()
                  </p>
                </div>

                <div className="bg-slate-100 p-3 rounded-lg">
                  <p className="text-sm font-medium mb-2">Örnek Formüller:</p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      'FV = PV * (1+r)^n',
                      'KDV = Tutar * 0.18',
                      'Faiz = Anapara * Oran * Süre',
                    ].map((example) => (
                      <Badge
                        key={example}
                        variant="outline"
                        className="cursor-pointer hover:bg-white"
                        onClick={() => setMathInput(example)}
                      >
                        {example}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setShowMathModal(false)}>
                    İptal
                  </Button>
                  <Button className="bg-black text-white hover:bg-gray-800">Ekle</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Calculation Block Modal */}
      {showCalcModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <Card className="w-full max-w-lg mx-4">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Calculator className="h-5 w-5 text-green-600" />
                <h3 className="text-lg font-semibold">Hesaplama Bloğu Ekle</h3>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Hesaplama Adı</label>
                  <Input
                    value={calcData.name}
                    onChange={(e) =>
                      setCalcData({ ...calcData, name: e.target.value, id: `calc-${Date.now()}` })
                    }
                    placeholder="Örn: KDV Hesaplama"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium mb-1">Girdi 1 Adı</label>
                    <Input
                      placeholder="Örn: Tutar"
                      onChange={(e) =>
                        setCalcData({
                          ...calcData,
                          inputs: {
                            ...calcData.inputs,
                            [e.target.value]:
                              calcData.inputs[Object.keys(calcData.inputs)[0] || ''] || 0,
                          },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Değer</label>
                    <Input
                      type="number"
                      placeholder="1000"
                      onChange={(e) => {
                        const key = Object.keys(calcData.inputs)[0];
                        if (key) {
                          setCalcData({
                            ...calcData,
                            inputs: { ...calcData.inputs, [key]: parseFloat(e.target.value) || 0 },
                          });
                        }
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Formül</label>
                  <Input
                    value={calcData.formula}
                    onChange={(e) => setCalcData({ ...calcData, formula: e.target.value })}
                    placeholder="Örn: Tutar * 1.18"
                    className="font-mono"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Sonuç</label>
                  <Input
                    type="number"
                    value={calcData.result}
                    onChange={(e) =>
                      setCalcData({ ...calcData, result: parseFloat(e.target.value) || 0 })
                    }
                    placeholder="1180"
                  />
                </div>

                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setShowCalcModal(false)}>
                    İptal
                  </Button>
                  <Button
                    className="bg-black text-white hover:bg-gray-800"
                    onClick={insertCalculationBlock}
                  >
                    Ekle
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Image Card Modal */}
      {showCardModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <Card className="w-full max-w-lg mx-4">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Type className="h-5 w-5 text-purple-600" />
                <h3 className="text-lg font-semibold">Resimli Kart Ekle</h3>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Resim URL</label>
                  <Input
                    value={cardData.imageUrl}
                    onChange={(e) =>
                      setCardData({
                        ...cardData,
                        imageUrl: e.target.value,
                        id: `card-${Date.now()}`,
                      })
                    }
                    placeholder="https://ornek.com/resim.jpg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Başlık</label>
                  <Input
                    value={cardData.title}
                    onChange={(e) => setCardData({ ...cardData, title: e.target.value })}
                    placeholder="Kart Başlığı"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Açıklama</label>
                  <textarea
                    value={cardData.description}
                    onChange={(e) => setCardData({ ...cardData, description: e.target.value })}
                    placeholder="Kart açıklaması..."
                    className="w-full min-h-[80px] px-3 py-2 border rounded-md"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Link (Opsiyonel)</label>
                  <Input
                    value={cardData.link}
                    onChange={(e) => setCardData({ ...cardData, link: e.target.value })}
                    placeholder="https://ornek.com/sayfa"
                  />
                </div>

                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setShowCardModal(false)}>
                    İptal
                  </Button>
                  <Button className="bg-black text-white hover:bg-gray-800" onClick={insertCard}>
                    Ekle
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Note/Alert Modal */}
      {showNoteModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <Card className="w-full max-w-lg mx-4">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <AlertCircle className="h-5 w-5 text-yellow-600" />
                <h3 className="text-lg font-semibold">Not / Uyarı Ekle</h3>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Not Türü</label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { type: 'info', label: 'Bilgi', color: 'bg-blue-500' },
                      { type: 'warning', label: 'Uyarı', color: 'bg-yellow-500' },
                      { type: 'success', label: 'Başarılı', color: 'bg-green-500' },
                      { type: 'error', label: 'Hata', color: 'bg-red-500' },
                    ].map((opt) => (
                      <button
                        key={opt.type}
                        onClick={() =>
                          setNoteData({
                            ...noteData,
                            type: opt.type as NoteData['type'],
                            id: `note-${Date.now()}`,
                          })
                        }
                        className={`p-2 rounded-lg border-2 transition-all ${noteData.type === opt.type ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}
                      >
                        <div className={`w-4 h-4 ${opt.color} rounded-full mx-auto mb-1`} />
                        <span className="text-xs">{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Başlık</label>
                  <Input
                    value={noteData.title}
                    onChange={(e) => setNoteData({ ...noteData, title: e.target.value })}
                    placeholder="Not başlığı"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">İçerik</label>
                  <textarea
                    value={noteData.content}
                    onChange={(e) => setNoteData({ ...noteData, content: e.target.value })}
                    placeholder="Not içeriği..."
                    className="w-full min-h-[80px] px-3 py-2 border rounded-md"
                  />
                </div>

                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setShowNoteModal(false)}>
                    İptal
                  </Button>
                  <Button className="bg-black text-white hover:bg-gray-800" onClick={insertNote}>
                    Ekle
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

// Preview component for displaying calculation results
export function CalculationResultPreview({ content }: { content: string }) {
  // Add custom styles to head
  const customStyles = `
    <style>
    .image-card { border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.1); border: 1px solid #e5e7eb; margin: 16px 0; }
    .image-card img { width: 100%; height: 200px; object-fit: cover; }
    .image-card-inner { padding: 16px; background: white; }
    .image-card h3 { font-size: 20px; font-weight: 700; color: #1f2937; margin-bottom: 8px; }
    .image-card p { color: #6b7280; }
    .image-card .card-link { display: inline-block; margin-top: 12px; color: #2563eb; font-weight: 500; }
    .note-block { border-radius: 8px; padding: 16px; margin: 16px 0; display: flex; gap: 12px; align-items: flex-start; }
    .note-info { background: #eff6ff; border: 1px solid #bfdbfe; }
    .note-info .note-title { color: #1e40af; }
    .note-warning { background: #fefce8; border: 1px solid #fde047; }
    .note-warning .note-title { color: #854d0e; }
    .note-success { background: #f0fdf4; border: 1px solid #bbf7d0; }
    .note-success .note-title { color: #166534; }
    .note-error { background: #fef2f2; border: 1px solid #fecaca; }
    .note-error .note-title { color: #991b1b; }
    .note-content { font-size: 14px; color: #374151; }
    .calculation-block { border-radius: 12px; padding: 16px; margin: 12px 0; border-width: 2px; }
    .calculation-block { background: #f0fdf4; border-color: #22c55e; }
    .math-formula { background: #f1f5f9; padding: 12px; border-radius: 8px; margin: 8px 0; font-family: monospace; text-align: center; font-size: 16px; }
    .custom-table { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px; }
    .custom-table th { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 12px; text-align: left; font-weight: 600; }
    .custom-table td { padding: 12px; border: 1px solid #e2e8f0; }
    .custom-table tr:nth-child(even) td { background: #f8fafc; }
    .custom-table tr:nth-child(odd) td { background: white; }
    </style>
  `;

  return (
    <div className="max-w-none p-4" dangerouslySetInnerHTML={{ __html: customStyles + content }} />
  );
}

export default CalculationResultEditor;
