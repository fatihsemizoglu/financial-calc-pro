import { motion, AnimatePresence } from "framer-motion";
import { Search, X, FileText, Clock, Calendar, User } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState, useMemo } from "react";
import type { BlogPost } from "@shared/schema";

interface BlogSearchBarProps {
  blogs: BlogPost[];
  value: string;
  onChange: (value: string) => void;
  onSelect: (blog: BlogPost) => void;
  placeholder?: string;
}

export function BlogSearchBar({ 
  blogs, 
  value, 
  onChange, 
  onSelect,
  placeholder = "Blog yazılarında ara..."
}: BlogSearchBarProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);

  // Filter blogs based on search query
  const filteredBlogs = useMemo(() => {
    if (!value.trim()) return [];
    const query = value.toLowerCase();
    return blogs.filter(blog => 
      blog.title.toLowerCase().includes(query) ||
      (blog.excerpt?.toLowerCase() || "").includes(query) ||
      (blog.category?.toLowerCase() || "").includes(query)
    ).slice(0, 6);
  }, [blogs, value]);

  const formatDate = (date: Date | string | null | undefined) => {
    if (!date) return "-";
    const dateObj = date instanceof Date ? date : new Date(date);
    return dateObj.toLocaleDateString("tr-TR", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const items = filteredBlogs.length;
    
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setFocusedIndex(prev => Math.min(prev + 1, items - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setFocusedIndex(prev => Math.max(prev - 1, 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (focusedIndex >= 0 && filteredBlogs[focusedIndex]) {
          onSelect(filteredBlogs[focusedIndex]);
          onChange("");
        }
        break;
      case 'Escape':
        setFocusedIndex(-1);
        setIsFocused(false);
        break;
    }
  };

  const dropdownVariants = {
    hidden: { opacity: 0, y: -10, scale: 0.95 },
    visible: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: { duration: 0.2, ease: "easeOut" }
    },
    exit: { 
      opacity: 0, 
      y: -10, 
      scale: 0.95,
      transition: { duration: 0.15, ease: "easeIn" }
    }
  };

  return (
    <div className="relative w-full max-w-2xl mx-auto mb-8">
      <motion.div
        className="relative"
        animate={isFocused ? { scale: 1.02 } : { scale: 1 }}
        transition={{ duration: 0.2 }}
      >
        <div className="absolute -inset-1 bg-gradient-to-r from-violet-400 via-purple-400 to-indigo-400 rounded-2xl blur opacity-15" />
        
        <div className="relative glass-card rounded-2xl p-2">
          <div className="relative flex items-center gap-2">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-violet-500" />
            
            <Input
              type="text"
              placeholder={placeholder}
              value={value}
              onChange={(e) => {
                onChange(e.target.value);
                setFocusedIndex(-1);
              }}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setTimeout(() => setIsFocused(false), 200)}
              onKeyDown={handleKeyDown}
              className="pl-12 pr-28 py-4 text-base bg-transparent border-0 focus:ring-0 placeholder:text-slate-400 rounded-xl"
            />
            
            <div className="absolute right-3 flex items-center gap-2">
              {value && (
                <motion.button
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  onClick={() => {
                    onChange("");
                    setFocusedIndex(-1);
                  }}
                  className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <X className="h-4 w-4" />
                </motion.button>
              )}
              
              <Button
                size="sm"
                className="bg-gradient-to-r from-violet-500 to-purple-600 text-white px-4 py-2 rounded-lg font-medium text-sm shadow-lg hover:shadow-xl transition-all"
                onClick={() => {
                  if (value.trim()) {
                    // Trigger search by setting focused index and pressing enter
                    const firstBlog = filteredBlogs[0];
                    if (firstBlog) {
                      onSelect(firstBlog);
                      onChange("");
                    }
                  }
                }}
              >
                Ara
              </Button>
            </div>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {isFocused && value && (
          <motion.div
            variants={dropdownVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="absolute top-full left-0 right-0 mt-2 mx-1 bg-white rounded-2xl shadow-2xl border border-violet-200/30 overflow-hidden z-50"
          >
            {filteredBlogs.length > 0 ? (
              <div className="p-2">
                <div className="flex items-center gap-2 mb-2 px-2">
                  <FileText className="h-4 w-4 text-violet-500" />
                  <span className="text-xs font-semibold text-violet-600">Blog Yazıları</span>
                  <span className="text-xs text-slate-400">({filteredBlogs.length} sonuç)</span>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {filteredBlogs.map((blog, idx) => (
                    <motion.button
                      key={blog.id}
                      className={`w-full flex items-start gap-3 p-3 rounded-xl transition-all ${
                        focusedIndex === idx 
                          ? 'bg-violet-100' 
                          : 'hover:bg-violet-50'
                      }`}
                      onMouseEnter={() => setFocusedIndex(idx)}
                      onClick={() => {
                        onSelect(blog);
                        onChange("");
                      }}
                    >
                      <div className={`w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 ${
                        focusedIndex === idx 
                          ? 'bg-violet-500' 
                          : 'bg-violet-100'
                      } flex items-center justify-center`}>
                        {blog.featuredImage ? (
                          <img 
                            src={blog.featuredImage} 
                            alt={blog.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <FileText className={`h-5 w-5 ${
                            focusedIndex === idx ? 'text-white' : 'text-violet-500'
                          }`} />
                        )}
                      </div>
                      <div className="flex-1 text-left min-w-0">
                        <p className={`font-medium line-clamp-1 ${
                          focusedIndex === idx 
                            ? 'text-violet-700' 
                            : 'text-slate-700'
                        }`}>
                          {blog.title}
                        </p>
                        <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {formatDate(blog.createdAt)}
                          </span>
                          {blog.category && (
                            <span className="px-2 py-0.5 bg-violet-100 text-violet-600 rounded-full">
                              {blog.category}
                            </span>
                          )}
                        </div>
                      </div>
                      {focusedIndex === idx && (
                        <motion.div
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                        >
                          <ArrowRight className="h-4 w-4 text-violet-500" />
                        </motion.div>
                      )}
                    </motion.button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-6 text-center text-slate-500">
                <FileText className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                <p>Sonuç bulunamadı</p>
                <p className="text-sm mt-1">Farklı anahtar kelimeler deneyin</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Helper import for ArrowRight
import { ArrowRight } from "lucide-react";
