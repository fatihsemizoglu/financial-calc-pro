import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface MediaSearchProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
}

export function MediaSearch({ searchTerm, onSearchChange }: MediaSearchProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-xl shadow-violet-500/5 overflow-hidden">
        <CardContent className="pt-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Görsel ara..." 
              className="pl-10 bg-white/50" 
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
