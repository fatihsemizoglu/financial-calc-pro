import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { BookOpen } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

interface BlogHeroProps {
  categoriesList: Category[];
  selectedCategory: string;
  onCategorySelect: (categoryId: string) => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
}

export function BlogHero({
  categoriesList,
  selectedCategory,
  onCategorySelect,
  onSearchChange: _onSearchChange,
}: BlogHeroProps) {
  return (
    <>
      {/* Hero Section */}
      <section className="relative py-20 lg:py-28 overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
            className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-gradient-to-br from-violet-400/20 via-purple-400/15 to-pink-400/10 rounded-full blur-3xl"
          />
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-gradient-to-tl from-pink-400/20 via-rose-400/15 to-orange-400/10 rounded-full blur-3xl"
          />
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: 'radial-gradient(circle at 1px 1px, gray 1px, transparent 0)',
              backgroundSize: '40px 40px',
            }}
          />
        </div>

        <div className="relative container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-4xl mx-auto"
          >
            <motion.div whileHover={{ scale: 1.05 }} className="inline-block mb-6">
              <Badge className="px-6 py-2 bg-gradient-to-r from-violet-100 to-purple-100 border-2 border-violet-300 text-violet-900 text-sm font-semibold rounded-full">
                <BookOpen className="h-4 w-4 mr-2" />
                Finansal Rehberler
              </Badge>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-5xl md:text-7xl font-black mb-6"
            >
              <span className="bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent drop-shadow-lg">
                Blog Yazıları
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-xl md:text-2xl text-slate-600 leading-relaxed max-w-2xl mx-auto"
            >
              Muhasebe, finans, kredi ve yatırım konularında
              <span className="font-semibold text-violet-600"> uzman görüşleri</span> ve
              <span className="font-semibold text-violet-600"> pratik ipuçları</span>
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section className="relative py-8 -mt-8">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-5xl mx-auto"
          >
            <div className="flex flex-wrap justify-center gap-3">
              {categoriesList.map((category, index) => {
                const Icon = category.icon;
                return (
                  <motion.div
                    key={category.id}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <button
                      onClick={() => onCategorySelect(category.id)}
                      className={`group flex items-center gap-2 px-5 py-2.5 rounded-full border-2 transition-all duration-300 ${
                        selectedCategory === category.id
                          ? `bg-gradient-to-r ${category.color} text-white border-transparent shadow-lg scale-105`
                          : 'bg-white/90 backdrop-blur-sm border-slate-200 hover:border-violet-300 hover:shadow-md'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 ${selectedCategory === category.id ? 'text-white' : 'text-slate-600 group-hover:text-violet-600'}`}
                      />
                      <span
                        className={`font-medium ${selectedCategory === category.id ? 'text-white' : 'text-slate-700'}`}
                      >
                        {category.name}
                      </span>
                    </button>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
