import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Calculator, Lightbulb, Sparkles } from "lucide-react";

interface Category {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

interface CalculationsHeroProps {
  categoriesList: Category[];
  selectedCategory: string;
  onCategorySelect: (categoryId: string) => void;
}

export function CalculationsHero({
  categoriesList,
  selectedCategory,
  onCategorySelect,
}: CalculationsHeroProps) {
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
            className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-gradient-to-br from-blue-400/20 via-cyan-400/15 to-emerald-400/10 rounded-full blur-3xl"
          />
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-gradient-to-tl from-cyan-400/20 via-teal-400/15 to-emerald-400/10 rounded-full blur-3xl"
          />
          {/* Floating Elements */}
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="absolute top-1/3 right-12 w-20 h-20 bg-white/60 backdrop-blur-xl rounded-2xl flex items-center justify-center shadow-xl"
          >
            <Calculator className="h-10 w-10 text-blue-500" />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.7 }}
            className="absolute bottom-1/3 left-12 w-16 h-16 bg-white/60 backdrop-blur-xl rounded-xl flex items-center justify-center shadow-xl"
          >
            <Lightbulb className="h-8 w-8 text-amber-500" />
          </motion.div>
        </div>

        <div className="relative container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-4xl mx-auto"
          >
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="inline-block mb-6"
            >
              <Badge className="px-6 py-2 bg-gradient-to-r from-blue-100 to-cyan-100 border-2 border-blue-300 text-blue-900 text-sm font-semibold rounded-full">
                <Calculator className="h-4 w-4 mr-2" />
                Hesaplama Araçları
              </Badge>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-5xl md:text-7xl font-black mb-6"
            >
              <span className="bg-gradient-to-r from-blue-500 via-cyan-400 to-purple-500 bg-clip-text text-transparent drop-shadow-lg">
                Finansal Hesaplamalar
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-xl md:text-2xl text-slate-600 leading-relaxed max-w-2xl mx-auto"
            >
              Kredi, yatırım, vergi ve muhasebe hesaplamaları için
              <span className="font-semibold text-blue-600"> profesyonel araçlar</span> ve
              <span className="font-semibold text-blue-600"> detaylı açıklamalar</span>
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
                          : "bg-white border-slate-200 hover:border-blue-300"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="font-medium">{category.name}</span>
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
