import React, { useState, useCallback } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Type,
  Image,
  Code,
  Calculator,
  Quote,
  List,
  Video,
  BarChart3,
  Table,
  Grip,
  Trash2,
  Settings,
  Eye,
  EyeOff,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

// Block content - using flexible Record type with string values for dynamic block content
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type BlockContent = Record<string, any>;

export interface BlockSettings {
  alignment?: 'left' | 'center' | 'right';
  backgroundColor?: string;
  textColor?: string;
  padding?: number;
}

export interface Block {
  id: string;
  type:
    | 'heading'
    | 'paragraph'
    | 'image'
    | 'code'
    | 'calculation'
    | 'quote'
    | 'list'
    | 'video'
    | 'chart'
    | 'table';
  content: BlockContent;
  settings?: BlockSettings;
  visible?: boolean;
}

interface BlockEditorProps {
  initialBlocks?: Block[];
  onChange?: (blocks: Block[]) => void;
  mode?: 'edit' | 'preview';
}

const blockTypes = [
  { type: 'heading', icon: Type, label: 'Başlık', color: 'bg-blue-500' },
  { type: 'paragraph', icon: Type, label: 'Paragraf', color: 'bg-gray-500' },
  { type: 'image', icon: Image, label: 'Resim', color: 'bg-green-500' },
  { type: 'code', icon: Code, label: 'Kod', color: 'bg-purple-500' },
  { type: 'calculation', icon: Calculator, label: 'Hesaplama', color: 'bg-orange-500' },
  { type: 'quote', icon: Quote, label: 'Alıntı', color: 'bg-indigo-500' },
  { type: 'list', icon: List, label: 'Liste', color: 'bg-teal-500' },
  { type: 'video', icon: Video, label: 'Video', color: 'bg-red-500' },
  { type: 'chart', icon: BarChart3, label: 'Grafik', color: 'bg-yellow-500' },
  { type: 'table', icon: Table, label: 'Tablo', color: 'bg-pink-500' },
];

export function BlockEditor({ initialBlocks = [], onChange, mode = 'edit' }: BlockEditorProps) {
  const [blocks, setBlocks] = useState<Block[]>(initialBlocks);
  const [showBlockSelector, setShowBlockSelector] = useState(false);
  const [selectedBlock, setSelectedBlock] = useState<string | null>(null);

  const addBlock = useCallback(
    (type: Block['type']) => {
      const newBlock: Block = {
        id: `block-${Date.now()}`,
        type,
        content: getDefaultContent(type),
        visible: true,
      };

      const newBlocks = [...blocks, newBlock];
      setBlocks(newBlocks);
      onChange?.(newBlocks);
      setShowBlockSelector(false);
    },
    [blocks, onChange],
  );

  const updateBlock = useCallback(
    (id: string, content: BlockContent, settings?: BlockSettings) => {
      const newBlocks = blocks.map((block) =>
        block.id === id ? { ...block, content, settings } : block,
      );
      setBlocks(newBlocks);
      onChange?.(newBlocks);
    },
    [blocks, onChange],
  );

  const deleteBlock = useCallback(
    (id: string) => {
      const newBlocks = blocks.filter((block) => block.id !== id);
      setBlocks(newBlocks);
      onChange?.(newBlocks);
    },
    [blocks, onChange],
  );

  const toggleBlockVisibility = useCallback(
    (id: string) => {
      const newBlocks = blocks.map((block) =>
        block.id === id ? { ...block, visible: !block.visible } : block,
      );
      setBlocks(newBlocks);
      onChange?.(newBlocks);
    },
    [blocks, onChange],
  );

  const onDragEnd = useCallback(
    (result: DropResult) => {
      if (!result.destination) return;

      const newBlocks = Array.from(blocks);
      const reorderedItem = newBlocks[result.source.index];
      if (!reorderedItem) return;

      newBlocks.splice(result.source.index, 1);
      newBlocks.splice(result.destination.index, 0, reorderedItem);

      setBlocks(newBlocks);
      onChange?.(newBlocks);
    },
    [blocks, onChange],
  );

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Editor Header */}
      <div className="flex items-center justify-between mb-6 p-4 bg-gradient-to-r from-purple-50 to-violet-50 rounded-xl border border-purple-100">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-purple-500 to-violet-600 rounded-lg">
            <Type className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">Gutenberg Editör</h3>
            <p className="text-sm text-gray-600">Modern blok tabanlı içerik editörü</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="bg-purple-100 text-purple-600">
            {blocks.length} blok
          </Badge>
          <Badge variant="outline" className="text-xs">
            WordPress Uyumlu
          </Badge>
        </div>
      </div>

      {/* Blocks Container */}
      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="blocks">
          {(provided, snapshot) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              className={`space-y-4 min-h-[200px] p-4 rounded-xl transition-colors ${
                snapshot.isDraggingOver
                  ? 'bg-purple-50 border-2 border-dashed border-purple-300'
                  : 'bg-gray-50'
              }`}
            >
              <AnimatePresence>
                {blocks.map((block, index) => (
                  <Draggable key={block.id} draggableId={block.id} index={index}>
                    {(provided, snapshot) => (
                      <motion.div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3 }}
                        className={`group relative ${snapshot.isDragging ? 'z-50' : ''}`}
                      >
                        <BlockComponent
                          block={block}
                          isSelected={selectedBlock === block.id}
                          onSelect={() => setSelectedBlock(block.id)}
                          onUpdate={(content, settings) => updateBlock(block.id, content, settings)}
                          onDelete={() => deleteBlock(block.id)}
                          onToggleVisibility={() => toggleBlockVisibility(block.id)}
                          dragHandleProps={provided.dragHandleProps}
                          mode={mode}
                        />
                      </motion.div>
                    )}
                  </Draggable>
                ))}
              </AnimatePresence>
              {provided.placeholder}

              {/* Add Block Button */}
              {mode === 'edit' && (
                <motion.div
                  className="flex justify-center py-8"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  <Button
                    onClick={() => setShowBlockSelector(true)}
                    className="bg-gradient-to-r from-purple-500 to-violet-600 hover:from-purple-600 hover:to-violet-700 text-white shadow-lg hover:shadow-xl transition-all duration-300"
                    size="lg"
                  >
                    <Plus className="h-5 w-5 mr-2" />
                    Blok Ekle
                  </Button>
                </motion.div>
              )}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      {/* Block Selector Modal */}
      <AnimatePresence>
        {showBlockSelector && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowBlockSelector(false)}
          >
            <motion.div
              className="bg-white rounded-2xl p-6 max-w-2xl w-full mx-4 shadow-2xl"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-6">
                <h3 className="text-xl font-bold text-gray-800 mb-2">Blok Türü Seçin</h3>
                <p className="text-gray-600">İçeriğinize eklemek istediğiniz blok türünü seçin</p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {blockTypes.map(({ type, icon: Icon, label, color }) => (
                  <motion.button
                    key={type}
                    onClick={() => addBlock(type as Block['type'])}
                    className="p-4 bg-gradient-to-br from-gray-50 to-gray-100 hover:from-purple-50 hover:to-violet-100 rounded-xl border border-gray-200 hover:border-purple-300 transition-all text-left group"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div
                      className={`w-10 h-10 ${color} rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}
                    >
                      <Icon className="h-5 w-5 text-white" />
                    </div>
                    <div className="font-medium text-gray-800">{label}</div>
                    <div className="text-xs text-gray-500 mt-1">
                      {getBlockDescription(type as Block['type'])}
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Block Component
function BlockComponent({
  block,
  isSelected,
  onSelect,
  onUpdate,
  onDelete,
  onToggleVisibility,
  dragHandleProps,
  mode,
}: {
  block: Block;
  isSelected: boolean;
  onSelect: () => void;
  onUpdate: (content: any, settings?: any) => void;
  onDelete: () => void;
  onToggleVisibility: () => void;
  dragHandleProps: any;
  mode: 'edit' | 'preview';
}) {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <Card
      className={`relative transition-all duration-300 ${
        isSelected ? 'ring-2 ring-purple-500 shadow-lg' : 'hover:shadow-md'
      } ${!block.visible ? 'opacity-50' : ''}`}
      onClick={onSelect}
    >
      {/* Block Toolbar */}
      {mode === 'edit' && isSelected && (
        <div className="absolute -top-3 left-4 flex items-center gap-1 bg-white rounded-lg shadow-lg border p-1 z-10">
          <div
            {...dragHandleProps}
            className="p-1 hover:bg-gray-100 rounded cursor-grab active:cursor-grabbing"
          >
            <Grip className="h-4 w-4 text-gray-500" />
          </div>
          <Button size="sm" variant="ghost" onClick={onToggleVisibility} className="h-6 w-6 p-0">
            {block.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setIsEditing(!isEditing)}
            className="h-6 w-6 p-0"
          >
            <Settings className="h-3 w-3" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={onDelete}
            className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      )}

      <CardContent className="p-4">
        {renderBlockContent(block, isEditing, onUpdate, mode)}
      </CardContent>
    </Card>
  );
}

// Block Content Renderer
function renderBlockContent(
  block: Block,
  isEditing: boolean,
  onUpdate: (content: any, settings?: any) => void,
  mode: 'edit' | 'preview',
) {
  if (mode === 'preview' && !block.visible) return null;

  switch (block.type) {
    case 'heading':
      return isEditing || mode === 'edit' ? (
        <div className="space-y-3">
          <Input
            value={block.content.text || ''}
            onChange={(e) => onUpdate({ ...block.content, text: e.target.value })}
            placeholder="Başlık yazın..."
            className="text-2xl font-bold"
          />
          <select
            value={block.content.level || 'h2'}
            onChange={(e) => onUpdate({ ...block.content, level: e.target.value })}
            className="px-3 py-1 border rounded"
          >
            <option value="h1">H1</option>
            <option value="h2">H2</option>
            <option value="h3">H3</option>
          </select>
        </div>
      ) : (
        React.createElement(
          block.content.level || 'h2',
          { className: 'text-2xl font-bold text-gray-800' },
          block.content.text || 'Başlık',
        )
      );

    case 'paragraph':
      return isEditing || mode === 'edit' ? (
        <Textarea
          value={block.content.text || ''}
          onChange={(e) => onUpdate({ text: e.target.value })}
          placeholder="Paragraf yazın..."
          className="min-h-[100px] resize-none"
        />
      ) : (
        <p className="text-gray-700 leading-relaxed">{block.content.text || 'Paragraf'}</p>
      );

    case 'calculation':
      return (
        <div className="bg-gradient-to-r from-orange-50 to-amber-50 p-4 rounded-lg border border-orange-200">
          <div className="flex items-center gap-2 mb-3">
            <Calculator className="h-5 w-5 text-orange-600" />
            <h4 className="font-semibold text-orange-800">Hesaplama Bloğu</h4>
          </div>
          {isEditing || mode === 'edit' ? (
            <div className="space-y-3">
              <Input
                value={block.content.title || ''}
                onChange={(e) => onUpdate({ ...block.content, title: e.target.value })}
                placeholder="Hesaplama başlığı..."
              />
              <Textarea
                value={block.content.formula || ''}
                onChange={(e) => onUpdate({ ...block.content, formula: e.target.value })}
                placeholder="Hesaplama formülü veya açıklaması..."
              />
            </div>
          ) : (
            <div>
              <h5 className="font-medium text-orange-800 mb-2">
                {block.content.title || 'Hesaplama'}
              </h5>
              <p className="text-orange-700">{block.content.formula || 'Hesaplama formülü'}</p>
            </div>
          )}
        </div>
      );

    case 'code':
      return (
        <div className="bg-gray-900 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <Code className="h-4 w-4 text-gray-400" />
            {isEditing && (
              <select
                value={block.content.language || 'javascript'}
                onChange={(e) => onUpdate({ ...block.content, language: e.target.value })}
                className="text-xs bg-gray-800 text-gray-300 border-gray-700 rounded px-2 py-1"
              >
                <option value="javascript">JavaScript</option>
                <option value="python">Python</option>
                <option value="html">HTML</option>
                <option value="css">CSS</option>
              </select>
            )}
          </div>
          {isEditing || mode === 'edit' ? (
            <Textarea
              value={block.content.code || ''}
              onChange={(e) => onUpdate({ ...block.content, code: e.target.value })}
              placeholder="Kod yazın..."
              className="bg-gray-800 text-gray-100 font-mono text-sm border-gray-700 min-h-[100px]"
            />
          ) : (
            <pre className="text-gray-100 font-mono text-sm overflow-x-auto">
              <code>{block.content.code || 'console.log("Merhaba Dünya!");'}</code>
            </pre>
          )}
        </div>
      );

    default:
      return (
        <div className="p-4 bg-gray-50 rounded-lg text-center text-gray-500">
          Bu blok türü henüz desteklenmiyor: {block.type}
        </div>
      );
  }
}

// Helper Functions
function getDefaultContent(type: Block['type']) {
  switch (type) {
    case 'heading':
      return { text: '', level: 'h2' };
    case 'paragraph':
      return { text: '' };
    case 'calculation':
      return { title: '', formula: '' };
    case 'code':
      return { code: '', language: 'javascript' };
    default:
      return {};
  }
}

function getBlockDescription(type: Block['type']) {
  switch (type) {
    case 'heading':
      return 'Başlık ekle';
    case 'paragraph':
      return 'Metin paragrafı';
    case 'calculation':
      return 'Matematik hesaplama';
    case 'code':
      return 'Kod bloğu';
    case 'image':
      return 'Resim ekle';
    case 'quote':
      return 'Alıntı metni';
    case 'list':
      return 'Liste oluştur';
    case 'video':
      return 'Video embed';
    case 'chart':
      return 'Grafik/Şema';
    case 'table':
      return 'Tablo ekle';
    default:
      return 'Blok';
  }
}
