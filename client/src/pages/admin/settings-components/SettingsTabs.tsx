import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Palette, 
  LayoutTemplate, 
  Link, 
  Globe 
} from "lucide-react";

interface SettingsTabsProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function SettingsTabs({ activeTab, onTabChange }: SettingsTabsProps) {
  return (
    <TabsTrigger 
      value={activeTab} 
      onClick={() => onTabChange(activeTab)}
      className="hidden"
    />
  );
}

export function SettingsTabsList({ onTabChange }: { onTabChange: (tab: string) => void }) {
  return (
    <TabsList>
      <TabsTrigger 
        value="theme" 
        onClick={() => onTabChange("theme")}
      >
        <Palette className="mr-2 h-4 w-4" />
        Tema
      </TabsTrigger>
      <TabsTrigger 
        value="hero" 
        onClick={() => onTabChange("hero")}
      >
        <LayoutTemplate className="mr-2 h-4 w-4" />
        Hero
      </TabsTrigger>
      <TabsTrigger 
        value="footer" 
        onClick={() => onTabChange("footer")}
      >
        <Link className="mr-2 h-4 w-4" />
        Footer
      </TabsTrigger>
      <TabsTrigger 
        value="site" 
        onClick={() => onTabChange("site")}
      >
        <Globe className="mr-2 h-4 w-4" />
        Site
      </TabsTrigger>
    </TabsList>
  );
}
