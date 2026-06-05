import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Feedback } from "@shared/schema";
import { FeedbackHeader } from "./feedback/FeedbackHeader";
import { FeedbackStats } from "./feedback/FeedbackStats";
import { FeedbackList } from "./feedback/FeedbackList";

export default function FeedbackManagement() {
  const { toast } = useToast();
  const [selectedFeedback, setSelectedFeedback] = useState<Feedback | null>(null);

  const { data: feedbacks, isLoading } = useQuery<Feedback[]>({
    queryKey: ["/api/feedback"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      console.log('[Feedback Delete] Deleting feedback:', id);
      const response = await fetch(`/api/feedback/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || error.message || "Delete failed");
      }
      return response.json();
    },
    onSuccess: () => {
      console.log('[Feedback Delete] Successfully deleted');
      toast({
        title: "Mesaj Silindi",
        description: "Mesaj başarıyla silindi.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/feedback"] });
    },
    onError: (error: Error) => {
      console.error('[Feedback Delete] Error:', error);
      toast({
        title: "Hata",
        description: error.message || "Mesaj silinirken hata oluştu",
        variant: "destructive",
      });
    },
  });

  // Bulk delete mutation
  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      console.log('[Feedback Bulk Delete] Deleting feedbacks:', ids);
      const promises = ids.map(id => 
        fetch(`/api/feedback/${id}`, {
          method: "DELETE",
          credentials: "include",
        }).then(async (response) => {
          if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || error.message || `Delete failed for ${id}`);
          }
          return response.json();
        })
      );
      return Promise.all(promises);
    },
    onSuccess: (_, ids) => {
      console.log('[Feedback Bulk Delete] Successfully deleted', ids.length, 'messages');
      toast({
        title: "🗑️ Toplu Silme Tamamlandı",
        description: `${ids.length} mesaj silindi`,
        variant: "destructive",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/feedback"] });
    },
    onError: (error: Error) => {
      console.error('[Feedback Bulk Delete] Error:', error);
      toast({
        title: "Hata",
        description: error.message || "Mesajlar silinirken hata oluştu",
        variant: "destructive",
      });
    },
  });

  const markReadMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("PATCH", `/api/feedback/${id}/read`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/feedback"] });
    },
    onError: () => {
      toast({
        title: "Hata",
        description: "İşlem başarısız oldu",
        variant: "destructive",
      });
    },
  });

  const handleDelete = (id: string) => {
    if (confirm("Bu geri bildirimi silmek istediğinizden emin misiniz?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleBulkDelete = (ids: string[]) => {
    if (ids.length === 0) return;
    bulkDeleteMutation.mutate(ids);
  };

  const handleViewDetails = (feedback: Feedback) => {
    setSelectedFeedback(feedback);

    if (!feedback.isRead) {
      markReadMutation.mutate(feedback.id);
    }
  };

  const unreadCount = feedbacks?.filter(f => !f.isRead).length || 0;
  const totalCount = feedbacks?.length || 0;

  return (
    <div className="space-y-8">
      <FeedbackHeader unreadCount={unreadCount} />

      <FeedbackStats
        totalCount={totalCount}
        unreadCount={unreadCount}
        bugCount={0}
        suggestionCount={0}
      />

      <FeedbackList
        feedbacks={feedbacks}
        isLoading={isLoading}
        onViewDetails={handleViewDetails}
        onDelete={handleDelete}
        onBulkDelete={handleBulkDelete}
        deleteMutation={deleteMutation}
        bulkDeleteMutation={bulkDeleteMutation}
      />
    </div>
  );
}
