import { Link } from 'wouter';
import { ArrowRight, FileText } from 'lucide-react';
import type { BlogPostData } from '@/lib/api';

interface HomeBlogProps {
  blogPosts?: BlogPostData[];
}

export function HomeBlog({ blogPosts }: HomeBlogProps) {
  const displayPosts = (blogPosts ?? []).slice(0, 3);

  if (displayPosts.length === 0) return null;

  return (
    <section className="py-16 sm:py-20 bg-neutral-50 dark:bg-neutral-900">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 mb-4 border border-neutral-200 dark:border-neutral-800 rounded-full">
              <FileText className="h-3.5 w-3.5 text-neutral-400" />
              <span className="text-xs font-medium text-neutral-500 tracking-wide">
                Finansal Rehberler
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-neutral-900 dark:text-white mb-3 tracking-tight">
              Blog Yazıları
            </h2>
            <p className="text-base sm:text-lg text-neutral-500 dark:text-neutral-400 max-w-2xl mx-auto leading-relaxed">
              Finansal dünyadan güncel haberler ve rehberler ile bilgilenin.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {displayPosts.map((post) => {
              const displayDate =
                post.updatedAt ?? post.updated_at ?? post.createdAt ?? post.created_at;
              const createdDate = post.createdAt ?? post.created_at;
              const date = displayDate ? new Date(displayDate) : null;
              const isUpdated = displayDate && createdDate && displayDate !== createdDate;

              return (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="group flex flex-col bg-white dark:bg-neutral-800 rounded-lg border border-neutral-200 dark:border-neutral-700 overflow-hidden hover:border-neutral-300 dark:hover:border-neutral-600 transition-all"
                >
                  <div className="relative h-44 overflow-hidden bg-gradient-to-br from-neutral-100 to-neutral-200 dark:from-neutral-700 dark:to-neutral-800">
                    {post.featuredImage ? (
                      <img
                        src={post.featuredImage}
                        alt={post.title}
                        width={400}
                        height={176}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <FileText className="h-10 w-10 text-neutral-300 dark:text-neutral-600" />
                      </div>
                    )}
                    <div className="absolute top-3 right-3">
                      <div className="flex flex-col items-center bg-white dark:bg-neutral-800 rounded-md overflow-hidden shadow-sm text-center min-w-[48px]">
                        <span className="w-full px-2 py-0.5 bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 text-[10px] font-semibold uppercase leading-tight">
                          {date ? date.toLocaleDateString('tr-TR', { month: 'short' }) : 'Oca'}
                        </span>
                        <span className="px-2 py-0.5 text-sm font-bold text-neutral-800 dark:text-neutral-200 leading-tight">
                          {date ? date.getDate() : '1'}
                        </span>
                        {isUpdated && (
                          <span className="w-full px-1 py-0.5 bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300 text-[8px] font-semibold uppercase leading-tight">
                            Güncel
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400 bg-neutral-100 dark:bg-neutral-700 px-2 py-0.5 rounded">
                        {post.category || 'Genel'}
                      </span>
                      {post.badge === 'new' && (
                        <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-0.5 rounded">
                          Yeni
                        </span>
                      )}
                    </div>

                    <h3 className="font-display text-base font-semibold text-neutral-800 dark:text-neutral-200 mb-2 leading-snug line-clamp-2 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                      {post.title}
                    </h3>

                    <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed line-clamp-2 mb-4 flex-1">
                      {post.excerpt}
                    </p>

                    <div className="flex items-center gap-1.5 text-sm font-medium text-neutral-400 dark:text-neutral-500 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors pt-3 border-t border-neutral-100 dark:border-neutral-700">
                      Devamını Oku
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="text-center mt-10">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-neutral-600 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-800 rounded-lg hover:border-neutral-300 dark:hover:border-neutral-700 hover:text-neutral-900 dark:hover:text-white transition-all"
            >
              Tüm Yazıları Görüntüle
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
