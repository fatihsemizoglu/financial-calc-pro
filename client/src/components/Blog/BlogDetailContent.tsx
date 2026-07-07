import { motion } from 'framer-motion';
import { useState, useRef } from 'react';
import { sanitizeHtml } from '@/lib/sanitize';
import { MessageSquare, Send, User, ChevronDown, ChevronUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ShareCard } from '@/components/ShareCard';
import { ReadingToolbar, ReadingProgressBar } from '@/components/Blog/ReadingToolbar';
import type { BlogPost, Comment } from '@shared/schema';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';

interface BlogDetailContentProps {
  blog: BlogPost;
  comments?: Comment[];
  onFeedbackClick: () => void;
  focusMode?: boolean;
  onToggleFocus?: () => void;
}

export function BlogDetailContent({
  blog,
  onFeedbackClick,
  focusMode,
  onToggleFocus,
}: BlogDetailContentProps) {
  const articleRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => window.print();
  const handleEmail = () => {
    const subject = encodeURIComponent(blog.title || 'Blog Yazısı');
    const body = encodeURIComponent(`${blog.title}\n\n${window.location.href}`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="mt-6"
      >
        <ReadingProgressBar />
        <Card className="bg-white shadow-xl border-0 overflow-hidden rounded-2xl">
          <div className="h-1.5 bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-500" />
          <CardContent className="py-8 sm:py-12 px-5 sm:px-10">
            {/* Reading Toolbar */}
            <div className="sticky top-0 z-40 flex items-center justify-center mb-6 py-2 bg-white/80 backdrop-blur-sm border-b border-slate-100 -mx-5 sm:-mx-10 px-5 sm:px-10">
              <ReadingToolbar
                articleRef={articleRef}
                focusMode={focusMode}
                onToggleFocus={onToggleFocus}
              />
            </div>

            {blog.featuredImage && (
              <div className="mb-8">
                <div className="relative rounded-2xl overflow-hidden shadow-lg">
                  <img
                    src={blog.featuredImage}
                    alt={blog.title}
                    width={1200}
                    height={450}
                    loading="lazy"
                    decoding="async"
                    className="w-full max-h-[450px] object-cover"
                  />
                </div>
              </div>
            )}

            <article
              ref={articleRef}
              className="prose prose-base max-w-3xl mx-auto text-slate-800"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(blog.content) }}
            />
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.5 }}
        className="mt-8"
      >
        <ShareCard
          title={blog.title}
          description={blog.excerpt || `Bu blog yazısını okuyun: ${blog.title}`}
          onPrint={handlePrint}
          onEmail={handleEmail}
          onFeedback={onFeedbackClick}
        />
      </motion.div>
    </>
  );
}

interface BlogCommentsProps {
  blog: BlogPost;
  comments?: Comment[];
  onFeedbackClick: () => void;
}

export function BlogComments({ blog, comments }: BlogCommentsProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [commentForm, setCommentForm] = useState({ authorName: '', authorEmail: '', content: '' });
  const [pendingComments, setPendingComments] = useState<Comment[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const commentMutation = useMutation({
    mutationFn: async (data: {
      authorName: string;
      authorEmail: string;
      content: string;
      blogPostId: string;
    }) => {
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        credentials: 'include',
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || errorData.error || 'Failed to submit comment');
      }
      return response.json();
    },
    onSuccess: () => {
      setShowSuccess(true);
      toast({
        title: 'Yorum gönderildi!',
        description: 'Yorumunuz onaylandıktan sonra görünecektir.',
      });
      setCommentForm({ authorName: '', authorEmail: '', content: '' });
      queryClient.invalidateQueries({ queryKey: [`/api/comments/${blog?.id}`] });

      const newComment: Comment = {
        id: `temp-${Date.now()}`,
        blogPostId: blog!.id,
        authorName: commentForm.authorName,
        authorEmail: commentForm.authorEmail,
        content: commentForm.content,
        approved: false,
        createdAt: new Date(),
      };
      setPendingComments((prev) => [...prev, newComment]);
      setTimeout(() => setShowSuccess(false), 5000);
    },
    onError: (error: any) => {
      toast({
        title: 'Hata',
        description: error?.message || 'Yorum gönderilirken bir hata oluştu.',
        variant: 'destructive',
      });
    },
  });

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blog?.id) return;
    if (!commentForm.authorName || !commentForm.authorEmail || !commentForm.content) {
      toast({
        title: 'Eksik Bilgi',
        description: 'Lütfen tüm alanları doldurun',
        variant: 'destructive',
      });
      return;
    }
    commentMutation.mutate({ ...commentForm, blogPostId: blog.id });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.6 }}
      className="mt-8"
    >
      <Card className="bg-white shadow-xl border-0 overflow-hidden rounded-2xl">
        <div className="h-1.5 bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-500" />
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <motion.div
                whileHover={{ scale: 1.1, rotate: 5 }}
                className="p-2.5 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl"
              >
                <MessageSquare className="h-5 w-5 text-white" />
              </motion.div>
              <div>
                <span className="text-slate-900">Yorumlar</span>
                <span className="ml-2 text-sm font-normal text-slate-500">
                  ({(comments?.length || 0) + pendingComments.length})
                </span>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowForm(!showForm)}
              className="gap-2"
            >
              {showForm ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              {showForm ? 'İptal' : 'Yorum Yaz'}
            </Button>
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-5 pb-6">
          {showSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-amber-50 border border-amber-200 rounded-xl"
            >
              <p className="text-amber-800 text-sm">
                ✓ Yorumunuz başarıyla gönderildi! Admin onayından sonra yayınlanacaktır.
              </p>
            </motion.div>
          )}

          {showForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="p-5 bg-slate-50 rounded-xl border border-slate-100"
            >
              <h3 className="font-bold text-base text-slate-900 mb-4 flex items-center gap-2">
                <Send className="h-4 w-4 text-violet-500" />
                Yorum Yazın
              </h3>
              <form onSubmit={handleCommentSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label
                      htmlFor="authorName"
                      className="text-slate-700 font-medium text-sm flex items-center gap-1.5"
                    >
                      <User className="h-3.5 w-3.5" /> İsim *
                    </Label>
                    <Input
                      id="authorName"
                      placeholder="Adınız Soyadınız"
                      value={commentForm.authorName}
                      onChange={(e) =>
                        setCommentForm({ ...commentForm, authorName: e.target.value })
                      }
                      required
                      className="bg-white border-slate-200 focus:border-violet-500 focus:ring-violet-500 h-10"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="authorEmail" className="text-slate-700 font-medium text-sm">
                      E-posta *
                    </Label>
                    <Input
                      id="authorEmail"
                      type="email"
                      placeholder="ornek@email.com"
                      value={commentForm.authorEmail}
                      onChange={(e) =>
                        setCommentForm({ ...commentForm, authorEmail: e.target.value })
                      }
                      required
                      className="bg-white border-slate-200 focus:border-violet-500 focus:ring-violet-500 h-10"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="content" className="text-slate-700 font-medium text-sm">
                    Yorum *
                  </Label>
                  <Textarea
                    id="content"
                    placeholder="Yorumunuzu yazın..."
                    rows={4}
                    value={commentForm.content}
                    onChange={(e) => setCommentForm({ ...commentForm, content: e.target.value })}
                    required
                    className="bg-white border-slate-200 focus:border-violet-500 focus:ring-violet-500 resize-none"
                  />
                </div>
                <p className="text-xs text-slate-500">
                  Yorumunuz onaylandıktan sonra yayınlanacaktır.
                </p>
                <Button
                  type="submit"
                  disabled={commentMutation.isPending}
                  className="bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-500 hover:from-violet-600 hover:via-purple-600 hover:to-indigo-600 text-white font-semibold shadow-lg shadow-violet-500/25"
                >
                  {commentMutation.isPending ? 'Gönderiliyor...' : 'Yorum Gönder'}
                </Button>
              </form>
            </motion.div>
          )}

          {(comments && comments.length > 0) || pendingComments.length > 0 ? (
            <div className="space-y-4">
              {pendingComments.map((comment) => (
                <motion.div
                  key={comment.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-5 bg-amber-50 rounded-xl border border-amber-200"
                >
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-500 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                      {comment.authorName?.charAt(0) || 'A'}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{comment.authorName}</p>
                      <p className="text-xs text-amber-600 flex items-center gap-1">
                        <span className="w-2 h-2 bg-amber-500 rounded-full" />
                        Onay bekliyor
                      </p>
                    </div>
                  </div>
                  <p className="text-slate-600 leading-relaxed">{comment.content}</p>
                </motion.div>
              ))}

              {comments?.map((comment) => (
                <motion.div
                  key={comment.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-5 bg-slate-50 rounded-xl border border-slate-100"
                >
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                      {comment.authorName?.charAt(0) || 'A'}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{comment.authorName}</p>
                      <p className="text-xs text-slate-500">
                        {comment.createdAt
                          ? new Date(comment.createdAt).toLocaleDateString('tr-TR', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            })
                          : '-'}
                      </p>
                    </div>
                  </div>
                  <p className="text-slate-600 leading-relaxed">{comment.content}</p>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <MessageSquare className="h-12 w-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500">Henüz yorum yapılmamış. İlk yorumu siz yapın!</p>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
