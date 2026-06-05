import { motion } from "framer-motion";
import { Link } from "wouter";
import { Calculator, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface RelatedCalculation {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  category?: string | null;
  badge?: string | null;
}

interface BlogDetailCalculationsProps {
  calculations: RelatedCalculation[] | undefined;
}

const badgeColors: Record<string, string> = {
  new: "bg-emerald-100 text-emerald-700 border-emerald-200",
  popular: "bg-amber-100 text-amber-700 border-amber-200",
  editor_pick: "bg-violet-100 text-violet-700 border-violet-200",
};

const badgeLabels: Record<string, string> = {
  new: "Yeni",
  popular: "Popüler",
  editor_pick: "Editörün Seçimi",
};

export function BlogDetailCalculations({ calculations }: BlogDetailCalculationsProps) {
  // Ensure calculations is always an array
  const calcArray = Array.isArray(calculations) ? calculations : [];
  if (calcArray.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-0 overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500" />
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-lg">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl">
              <Calculator className="h-5 w-5 text-white" />
            </div>
            İlgili Hesaplamalar
          </CardTitle>
          <CardDescription>
            Bu yazıyla ilgili finansal hesaplama araçları
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 space-y-3">
          {calcArray.map((calc, index) => (
            <Link key={calc.id} href={`/hesaplama/${calc.slug}`}>
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="group cursor-pointer flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 transition-all duration-300 border border-slate-100 hover:border-blue-200"
              >
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-md">
                  <Calculator className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-semibold text-slate-800 group-hover:text-blue-700 transition-colors line-clamp-1">
                      {calc.title}
                    </h4>
                    {calc.badge && badgeColors[calc.badge] && (
                      <Badge variant="outline" className={`text-xs ${badgeColors[calc.badge]}`}>
                        {badgeLabels[calc.badge]}
                      </Badge>
                    )}
                  </div>
                  {calc.description && (
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                      {calc.description}
                    </p>
                  )}
                  <div className="flex items-center gap-1 mt-1 text-xs text-blue-600 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                    Hesaplamaya Git
                    <ArrowRight className="h-3 w-3" />
                  </div>
                </div>
                <div className="flex-shrink-0 self-center text-xs text-slate-400 font-medium">
                  {index + 1}
                </div>
              </motion.div>
            </Link>
          ))}
        </CardContent>
      </Card>
    </motion.div>
  );
}
