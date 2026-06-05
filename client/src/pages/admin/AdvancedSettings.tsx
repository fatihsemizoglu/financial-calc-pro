import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { 
  SettingsTabsList, 
  SettingsThemeEnhanced, 
  SettingsSiteEnhanced,
  SettingsHeroEnhanced,
  SettingsFooterEnhanced
} from "./settings-components";
import { RotateCcw, Save, Settings2, AlertCircle } from "lucide-react";
import { useSettings } from "@/contexts/SettingsContext";
import { useToast } from "@/hooks/use-toast";
import { ConfirmDialog } from "@/components/ConfirmDialog";

export default function AdvancedSettings() {
  const [activeTab, setActiveTab] = useState("theme");
  const [showResetDialog, setShowResetDialog] = useState(false);
  
  const { toast } = useToast();
  const { 
    saveSettings, 
    resetAllSettings, 
    hasChanges, 
    isSaving 
  } = useSettings();

  const handleSave = async () => {
    try {
      await saveSettings();
      toast({ 
        title: "Ayarlar kaydedildi", 
        description: "Tüm değişiklikler başarıyla kaydedildi." 
      });
    } catch (error) {
      toast({ 
        title: "Kaydetme hatası", 
        description: "Ayarlar kaydedilirken bir hata oluştu.", 
        variant: "destructive" 
      });
    }
  };

  const handleReset = () => {
    resetAllSettings();
    setShowResetDialog(false);
    toast({ 
      title: "Ayarlar sıfırlandı", 
      description: "Tüm ayarlar varsayılan değerlere döndürüldü." 
    });
  };

  // Fetch settings from server to check loading state
  const { isLoading: isSettingsLoading } = useQuery({
    queryKey: ["/api/settings"],
    staleTime: 5 * 60 * 1000,
  });

  if (isSettingsLoading) {
    return (
      <div className="space-y-8 p-6">
        <div className="h-32 bg-slate-200 animate-pulse rounded-3xl" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 bg-slate-100 animate-pulse rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="bg-gradient-to-r from-violet-600 to-purple-600 rounded-3xl p-6 text-white shadow-xl">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white/20 backdrop-blur rounded-2xl">
              <Settings2 className="h-8 w-8" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Site Ayarları</h2>
              <p className="text-white/80 flex items-center gap-2">
                Site görünümünü ve içeriğini özelleştirin
                {hasChanges && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-400/20 text-amber-200 text-xs rounded-full">
                    <AlertCircle className="h-3 w-3" />
                    Kaydedilmemiş değişiklikler
                  </span>
                )}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button 
              variant="secondary" 
              onClick={() => setShowResetDialog(true)}
              className="bg-white/20 hover:bg-white/30 text-white border-white/30"
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Varsayılana Dön
            </Button>
            <Button 
              onClick={handleSave} 
              disabled={!hasChanges || isSaving}
              className="bg-white text-purple-600 hover:bg-white/90"
            >
              <Save className="mr-2 h-4 w-4" />
              {isSaving ? "Kaydediliyor..." : "Değişiklikleri Kaydet"}
            </Button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border-0 overflow-hidden">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <div className="border-b px-6 pt-4">
            <SettingsTabsList onTabChange={setActiveTab} />
          </div>

          <div className="px-6 pb-6">
            <TabsContent value="theme" className="mt-6">
              <SettingsThemeEnhanced />
            </TabsContent>

            <TabsContent value="hero" className="mt-6">
              <SettingsHeroEnhanced />
            </TabsContent>

            <TabsContent value="footer" className="mt-6">
              <SettingsFooterEnhanced />
            </TabsContent>

            <TabsContent value="site" className="mt-6">
              <SettingsSiteEnhanced />
            </TabsContent>
          </div>
        </Tabs>
      </div>

      <ConfirmDialog
        open={showResetDialog}
        onOpenChange={setShowResetDialog}
        title="Ayarları Sıfırla"
        description="Tüm tema ve site ayarları varsayılan değerlere döndürülecek. Bu işlem geri alınamaz. Emin misiniz?"
        confirmLabel="Sıfırla"
        variant="destructive"
        icon={RotateCcw}
        onConfirm={handleReset}
      />
    </div>
  );
}
