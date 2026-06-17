import { motion } from 'framer-motion';
import { Image as ImageIcon, Copy, Trash2, FileImage, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface MediaItem {
  id: number;
  url: string;
  filename: string;
}

interface MediaGridProps {
  media: MediaItem[] | undefined;
  isLoading: boolean;
  onCopyUrl: (url: string) => void;
  onDelete: (id: number) => void;
}

export function MediaGrid({ media, isLoading, onCopyUrl, onDelete }: MediaGridProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
    >
      <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-xl shadow-violet-500/5 overflow-hidden">
        <CardHeader className="pb-4 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl shadow-lg shadow-violet-500/20">
                <FileImage className="h-6 w-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-xl">Tüm Görseller</CardTitle>
                <p className="text-sm text-muted-foreground">{media?.length || 0} görsel bulundu</p>
              </div>
            </div>
            <Badge variant="secondary" className="px-3 py-1 bg-violet-100 text-violet-700">
              {media?.length || 0} Toplam
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          {isLoading ? (
            <div className="flex justify-center p-12">
              <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {media?.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  whileHover={{ y: -5 }}
                >
                  <Card className="group relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                    <CardContent className="p-0 aspect-square">
                      <img
                        src={item.url}
                        alt={item.filename}
                        className="w-full h-full object-cover transition-transform group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-end justify-end p-3 gap-2">
                        <div className="flex gap-2">
                          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                            <Button
                              size="icon"
                              variant="secondary"
                              className="h-8 w-8"
                              onClick={() => onCopyUrl(item.url)}
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                          </motion.div>
                          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                            <Button
                              size="icon"
                              variant="destructive"
                              className="h-8 w-8"
                              onClick={() => onDelete(item.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </motion.div>
                        </div>
                      </div>
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Badge className="bg-white/90 text-slate-700 text-xs">
                          {item.filename.split('.').pop()?.toUpperCase()}
                        </Badge>
                      </div>
                    </CardContent>
                    <div className="p-2 text-xs truncate bg-white border-t">
                      <p className="font-medium text-slate-700">{item.filename}</p>
                    </div>
                  </Card>
                </motion.div>
              ))}
              {media?.length === 0 && (
                <div className="col-span-full py-20 text-center">
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-slate-100 mb-4">
                    <ImageIcon className="h-10 w-10 text-slate-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">Görsel Bulunamadı</h3>
                  <p className="text-slate-500 max-w-sm mx-auto">
                    Aradığınız kriterlere uygun görsel bulunamadı.
                  </p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
