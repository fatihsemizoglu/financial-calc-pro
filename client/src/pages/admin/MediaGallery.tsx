import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { MediaHeader } from "./media-components/MediaHeader";
import { MediaStats } from "./media-components/MediaStats";
import { MediaSearch } from "./media-components/MediaSearch";
import { MediaGrid } from "./media-components/MediaGrid";

export default function MediaGallery() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isUploading, setIsUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const { data: media, isLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/media"],
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      return apiRequest("POST", "/api/admin/media", formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/media"] });
      toast({ title: "Başarılı", description: "Görsel yüklendi." });
      setIsUploading(false);
    },
    onError: () => {
      toast({ title: "Hata", description: "Yükleme başarısız.", variant: "destructive" });
      setIsUploading(false);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/admin/media/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/media"] });
      toast({ title: "Başarılı", description: "Görsel silindi." });
    }
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      uploadMutation.mutate(file);
    }
  };

  const copyUrl = (url: string) => {
    const fullUrl = `${window.location.origin}${url}`;
    navigator.clipboard.writeText(fullUrl);
    toast({ title: "Kopyalandı", description: "Görsel URL'si panoya kopyalandı." });
  };

  const filteredMedia = media?.filter(m => 
    m.filename.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <MediaHeader 
        mediaCount={media?.length || 0}
        isUploading={isUploading}
        onFileUpload={handleFileUpload}
      />
      
      <MediaStats mediaCount={media?.length || 0} />
      
      <MediaSearch 
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
      />
      
      <MediaGrid 
        media={filteredMedia}
        isLoading={isLoading}
        onCopyUrl={copyUrl}
        onDelete={(id) => deleteMutation.mutate(id)}
      />
    </div>
  );
}
