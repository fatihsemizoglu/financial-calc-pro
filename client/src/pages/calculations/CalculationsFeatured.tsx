import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, Calculator, Star, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Calculation } from "@shared/schema";

interface CalculationsFeaturedProps {
  featuredCalculation: Calculation;
}

export function CalculationsFeatured({ featuredCalculation }: CalculationsFeaturedProps) {
  return (
    <section className="relative py-12">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 shadow-2xl"
        >
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-500 via-transparent to-transparent" />
            <div className="absolute bottom-0 right-0 w-full h-full bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-cyan-500 via-transparent to-transparent" />
          </div>
          
          {/* Floating Icons */}
          <div className="absolute top-6 right-6 w-24 h-24 bg-white/10 backdrop-blur-xl rounded-2xl flex items-center justify-center">
            <Calculator className="h-12 w-12 text-white/80" />
          </div>
          <div className="absolute bottom-6 left-6 w-16 h-16 bg-white/10 backdrop-blur-xl rounded-xl flex items-center justify-center">
            <Star className="h-8 w-8 text-yellow-400" />
          </div>

          <div className="relative z-10 p-8 md:p-12 lg:p-16">
            <div className="max-w-3xl">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="flex items-center gap-3 mb-4"
              >
                <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30">
                  <Zap className="h-3 w-3 mr-1" />
                  Öne Çıkan Hesaplama
                </Badge>
              </motion.div>

              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-3xl md:text-4xl lg:text-5xl font-black text-white mb-4"
              >
                {featuredCalculation.title}
              </motion.h2>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-lg text-slate-300 mb-6 max-w-2xl"
              >
                {featuredCalculation.description}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <Link href={`/hesaplama/${featuredCalculation.slug}`}>
                  <Button 
                    size="lg" 
                    className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white border-0 shadow-lg shadow-blue-500/25"
                  >
                    Hesaplamaya Başla
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
