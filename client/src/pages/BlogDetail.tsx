import { useRoute, Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { FileText, ArrowLeft } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { ArticleSEO } from '@/components/EnhancedSEO';
import type { BlogPost, Comment } from '@shared/schema';
import { BlogDetailHeader } from '@/components/Blog/BlogDetailHeader';
import { BlogDetailContent, BlogComments } from '@/components/Blog/BlogDetailContent';
import { BlogDetailRelated } from '@/components/Blog/BlogDetailRelated';
import { BlogDetailCalculations } from '@/components/Blog/BlogDetailCalculations';
import { BlogDetailFeedback } from '@/components/Blog/BlogDetailFeedback';
import { useState } from 'react';

export default function BlogDetail() {
  const [, routeParams] = useRoute('/blog/:slug');
  const params = routeParams as { slug: string } | null;
  const slug = params?.slug;
  const [feedbackDialogOpen, setFeedbackDialogOpen] = useState(false);
  const [focusMode, setFocusMode] = useState(false);

  const { data: blog, isLoading } = useQuery<BlogPost>({
    queryKey: slug ? [`/api/blog/${slug}`] : [],
    enabled: !!slug,
  });

  const { data: relatedBlogs } = useQuery<BlogPost[]>({
    queryKey: slug ? [`/api/blog/related/${slug}`] : [],
    enabled: !!slug,
  });

  const { data: relatedCalculations } = useQuery<any[]>({
    queryKey: slug ? [`/api/blog/${slug}/related-calculators`] : [],
    enabled: !!slug,
  });

  const { data: comments } = useQuery<Comment[]>({
    queryKey: [`/api/comments/${blog?.id}`],
    enabled: !!blog?.id,
  });

  const calculateReadingTime = (content: string | undefined) => {
    if (!content) return 1;
    const text = content.replace(/<[^>]*>/g, '');
    const words = text.trim().split(/\s+/).length;
    const minutes = Math.ceil(words / 200);
    return minutes || 1;
  };

  const formatDate = (date: Date | string | null | undefined) => {
    if (!date) return '-';
    const dateObj = date instanceof Date ? date : new Date(date);
    return dateObj.toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <div className="bg-gradient-to-b from-slate-50 to-white min-h-screen">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <Skeleton className="h-6 w-48 mb-6" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <Skeleton className="h-96 w-full mb-6 rounded-2xl" />
              <Skeleton className="h-10 w-3/4 mb-4" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="bg-gradient-to-b from-slate-50 to-white min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-slate-100 to-slate-200 rounded-full flex items-center justify-center">
            <FileText className="h-12 w-12 text-slate-300" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-4">Blog Yazısı Bulunamadı</h1>
          <p className="text-slate-500 mb-8">Aradığınız blog yazısı mevcut değil.</p>
          <Link href="/blog">
            <Button size="lg" className="bg-gradient-to-r from-violet-500 to-purple-600 text-white">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Blog sayfasına dön
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <ArticleSEO
        title={blog.seoTitle || blog.metaTitle || blog.title}
        description={
          blog.seoDescription ||
          blog.metaDescription ||
          blog.excerpt ||
          (blog.content ? blog.content.replace(/<[^>]*>/g, '').substring(0, 160) + '...' : blog.title)
        }
        keywords={
          blog.seoKeywords
            ? blog.seoKeywords
                .split(',')
                .map((k) => k.trim())
                .filter(Boolean)
            : Array.isArray(blog.tags)
              ? blog.tags
              : typeof blog.tags === 'string' && blog.tags
                ? blog.tags
                    .split(',')
                    .map((t) => t.trim())
                    .filter(Boolean)
                : ['finansal blog', 'hesaplama rehberi']
        }
        image={blog.featuredImage || undefined}
        author={blog.author || 'FinancialCalcPro'}
        publishedTime={
          blog.createdAt ? new Date(blog.createdAt).toISOString() : new Date().toISOString()
        }
        modifiedTime={
          blog.updatedAt ? new Date(blog.updatedAt).toISOString() : undefined
        }
        tags={
          Array.isArray(blog.tags)
            ? blog.tags
            : typeof blog.tags === 'string' && blog.tags
              ? blog.tags
                  .split(',')
                  .map((t) => t.trim())
                  .filter(Boolean)
              : undefined
        }
        section={blog.category || undefined}
      />

      <div className={`bg-white ${focusMode ? 'min-h-screen flex flex-col' : ''}`}>
        {/* Hero Header - hidden in focus mode */}
        <div className={focusMode ? 'hidden' : ''}>
          <BlogDetailHeader
            blog={blog}
            calculateReadingTime={calculateReadingTime}
            formatDate={formatDate}
          />
        </div>

        {/* Main Content */}
        <div
          className={`container mx-auto px-4 pb-20 ${focusMode ? 'flex-1 flex items-start pt-8' : ''}`}
        >
          <div className={`mx-auto space-y-8 ${focusMode ? 'max-w-3xl w-full' : 'max-w-4xl'}`}>
            {/* Blog Content */}
            <BlogDetailContent
              blog={blog}
              comments={comments}
              onFeedbackClick={() => setFeedbackDialogOpen(true)}
              focusMode={focusMode}
              onToggleFocus={() => setFocusMode(!focusMode)}
            />

            {/* İlgili Hesaplamalar */}
            <div className={focusMode ? 'hidden' : ''}>
              <BlogDetailCalculations calculations={relatedCalculations} />
            </div>

            {/* İlgili Yazılar */}
            <div className={focusMode ? 'hidden' : ''}>
              <BlogDetailRelated
                blog={blog}
                relatedBlogs={relatedBlogs}
                calculateReadingTime={calculateReadingTime}
              />
            </div>

            {/* Yorumlar */}
            <div className={focusMode ? 'hidden' : ''}>
              <BlogComments
                blog={blog}
                comments={comments}
                onFeedbackClick={() => setFeedbackDialogOpen(true)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Feedback Dialog */}
      <BlogDetailFeedback open={feedbackDialogOpen} onOpenChange={setFeedbackDialogOpen} />
    </>
  );
}
