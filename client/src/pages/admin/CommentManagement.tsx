import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import type { Comment } from "@shared/schema";
import { CommentHeader } from "./comment-management/CommentHeader";
import { CommentStats } from "./comment-management/CommentStats";
import { CommentList } from "./comment-management/CommentList";
import { useState } from "react";

export default function CommentManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: comments, isLoading } = useQuery<Comment[]>({
    queryKey: ["/api/comments"],
  });

  const { data: blogPosts } = useQuery({
    queryKey: ["/api/blog"],
  });

  const approveMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/comments/${id}/approve`, {
        method: "PATCH",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to approve comment");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/comments"] });
      toast({
        title: "Başarılı",
        description: "Yorum onaylandı",
      });
    },
    onError: () => {
      toast({
        title: "Hata",
        description: "Yorum onaylanırken bir hata oluştu",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/comments/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to delete comment");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/comments"] });
      setDeleteId(null);
      toast({
        title: "Başarılı",
        description: "Yorum silindi",
      });
    },
    onError: () => {
      toast({
        title: "Hata",
        description: "Yorum silinirken bir hata oluştu",
        variant: "destructive",
      });
    },
  });

  const getBlogTitle = (blogPostId: string) => {
    const blog = (blogPosts as any[])?.find((b: any) => b.id === blogPostId);
    return blog?.title || "Bilinmeyen Blog";
  };

  const formatDate = (date: Date | string | null | undefined) => {
    if (!date) return "Tarih yok";
    return new Date(date).toLocaleDateString("tr-TR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const pendingComments = comments?.filter((c) => !c.approved) || [];
  const approvedComments = comments?.filter((c) => c.approved) || [];

  return (
    <div className="space-y-8">
      <CommentHeader
        pendingCount={pendingComments.length}
        approvedCount={approvedComments.length}
      />

      <CommentStats
        totalComments={comments?.length || 0}
        pendingCount={pendingComments.length}
        approvedCount={approvedComments.length}
      />

      {pendingComments.length > 0 && (
        <CommentList
          title="Onay Bekleyen Yorumlar"
          description="Bu yorumlar henüz blog yazısında görünmüyor"
          comments={pendingComments}
          isLoading={isLoading}
          icon="clock"
          onApprove={(id) => approveMutation.mutate(id)}
          onDelete={(id) => setDeleteId(id)}
          getBlogTitle={getBlogTitle}
          formatDate={formatDate}
          approveMutationIsPending={approveMutation.isPending}
        />
      )}

      <CommentList
        title="Onaylanmış Yorumlar"
        description="Bu yorumlar blog yazılarında görünüyor"
        comments={approvedComments}
        isLoading={isLoading}
        icon="check"
        onDelete={(id) => setDeleteId(id)}
        getBlogTitle={getBlogTitle}
        formatDate={formatDate}
      />

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Yorumu sil?</AlertDialogTitle>
            <AlertDialogDescription>
              Bu işlem geri alınamaz. Yorum kalıcı olarak silinecektir.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>İptal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && deleteMutation.mutate(deleteId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Sil
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
