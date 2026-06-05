import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Check, Trash2, Clock, CheckCircle2, ArrowUpRight } from "lucide-react";
import type { Comment } from "@shared/schema";

interface CommentListProps {
  title: string;
  description: string;
  comments: Comment[];
  isLoading: boolean;
  icon: "clock" | "check";
  onApprove?: (id: string) => void;
  onDelete: (id: string) => void;
  getBlogTitle: (blogPostId: string) => string;
  formatDate: (date: Date | string | null | undefined) => string;
  approveMutationIsPending?: boolean;
}

export function CommentList({
  title,
  description,
  comments,
  isLoading,
  icon,
  onApprove,
  onDelete,
  getBlogTitle,
  formatDate,
  approveMutationIsPending,
}: CommentListProps) {
  const isPending = icon === "clock";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: isPending ? 0.2 : 0.3 }}
    >
      <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-xl shadow-orange-500/5 overflow-hidden">
        <CardHeader className="pb-4 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div
                className={`p-3 rounded-xl shadow-lg ${
                  isPending
                    ? "bg-gradient-to-br from-yellow-500 to-orange-600"
                    : "bg-gradient-to-br from-green-500 to-emerald-600"
                }`}
              >
                {icon === "clock" ? (
                  <Clock className="h-6 w-6 text-white" />
                ) : (
                  <CheckCircle2 className="h-6 w-6 text-white" />
                )}
              </div>
              <div>
                <CardTitle className="text-xl">{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
              </div>
            </div>
            <Badge
              variant="secondary"
              className={`px-3 py-1 ${
                isPending
                  ? "bg-yellow-100 text-yellow-700"
                  : "bg-green-100 text-green-700"
              }`}
            >
              {comments.length}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-32" />
              ))}
            </div>
          ) : comments.length === 0 ? (
            <div className="text-center py-16">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-slate-100 mb-4">
                <CheckCircle2 className="h-10 w-10 text-slate-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                Henüz {isPending ? "Onay Bekleyen" : "Onaylanmış"} Yorum Yok
              </h3>
              <p className="text-slate-500 max-w-sm mx-auto">
                {isPending
                  ? "Blog yazılarına yapılan yorumlar onay bekliyor."
                  : "Blog yazılarına yapılan yorumlar onaylandığında burada görünecek."}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {comments.map((comment, index) => (
                <motion.div
                  key={comment.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  whileHover={{ scale: 1.01 }}
                  className={`p-4 rounded-xl border transition-all ${
                    isPending
                      ? "border-yellow-100 bg-yellow-50/30 hover:bg-yellow-50/50"
                      : "border-green-100 bg-green-50/30 hover:bg-green-50/50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge
                          variant="outline"
                          className={
                            isPending
                              ? "bg-yellow-100 text-yellow-700 border-yellow-300"
                              : "bg-green-100 text-green-700 border-green-300"
                          }
                        >
                          {isPending ? (
                            <Clock className="h-3 w-3 mr-1" />
                          ) : (
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                          )}
                          {isPending ? "Onay Bekliyor" : "Onaylanmış"}
                        </Badge>
                        <span className="text-sm text-muted-foreground flex items-center gap-1">
                          <ArrowUpRight className="h-3 w-3" />
                          Blog: {getBlogTitle(comment.blogPostId)}
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-slate-900">
                            {comment.authorName}
                          </span>
                          <span className="text-sm text-muted-foreground">
                            {comment.authorEmail}
                          </span>
                        </div>
                        <p className="text-sm text-slate-700">{comment.content}</p>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(comment.createdAt)}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {isPending && onApprove && (
                        <motion.div
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <Button
                            size="sm"
                            variant="default"
                            className="bg-green-600 hover:bg-green-700"
                            onClick={() => onApprove(comment.id)}
                            disabled={approveMutationIsPending}
                          >
                            <Check className="h-4 w-4 mr-1" />
                            Onayla
                          </Button>
                        </motion.div>
                      )}
                      <motion.div
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => onDelete(comment.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </motion.div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
