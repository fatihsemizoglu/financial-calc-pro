import { motion } from 'framer-motion';
import { Link } from 'wouter';
import type { BlogPost } from '@shared/schema';

interface BlogDetailRelatedProps {
  blog: BlogPost;
  relatedBlogs?: BlogPost[];
  calculateReadingTime: (content: string | undefined) => number;
}

export function BlogDetailRelated({
  blog: _blog,
  relatedBlogs,
  calculateReadingTime,
}: BlogDetailRelatedProps) {
  if (!relatedBlogs || relatedBlogs.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="border-t border-slate-100 pt-6">
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">
          İlgili Yazılar
        </h3>
        <div className="space-y-3">
          {relatedBlogs.map((relatedBlog) => (
            <Link key={relatedBlog.id} href={`/blog/${relatedBlog.slug}`}>
              <div className="group flex items-center justify-between py-2 border-b border-slate-50 last:border-b-0 cursor-pointer">
                <span className="text-sm text-slate-700 group-hover:text-[#0277bd] transition-colors leading-snug pr-4">
                  {relatedBlog.title}
                </span>
                <span className="text-xs text-slate-400 shrink-0">
                  {calculateReadingTime(relatedBlog.content)} dk
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
