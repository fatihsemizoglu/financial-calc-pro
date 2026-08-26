import { useState } from 'react';
import { motion } from 'framer-motion';
import { useMutation } from '@tanstack/react-query';
import { AlertCircle, CheckCircle2, Send, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { validateEmail, sanitizeInput } from '@/lib/sanitize';

/**
 * FeedbackDialog — hesaplama sayfasındaki "Hata / İstek Bildir" diyaloğu.
 * Kendi form state ve mutation'ını yönetir; sayfa bileşeni yalnızca
 * open/onOpenChange kontrol eder.
 */
export function FeedbackDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { toast } = useToast();
  const [feedbackForm, setFeedbackForm] = useState({
    category: 'genel',
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  // Feedback form mutation
  const feedbackMutation = useMutation({
    mutationFn: async (data: typeof feedbackForm) => {
      const feedbackData = {
        name: data.name,
        email: data.email,
        subject: data.subject,
        message: data.message,
        category: data.category,
        source: 'hesaplama',
      };
      return apiRequest('POST', '/api/feedback', feedbackData);
    },
    onSuccess: () => {
      toast({
        title: 'Mesajınız Gönderildi!',
        description: 'En kısa sürede size dönüş yapacağız. Teşekkür ederiz!',
        duration: 5000,
        variant: 'success',
      });
      setFeedbackForm({ category: 'genel', name: '', email: '', subject: '', message: '' });
      onOpenChange(false);
    },
    onError: () => {
      toast({
        title: 'Hata',
        description: 'Mesajınız gönderilemedi. Lütfen tekrar deneyin.',
        variant: 'destructive',
      });
    },
  });

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateEmail(feedbackForm.email)) {
      toast({
        title: 'Hata',
        description: 'Lütfen geçerli bir e-posta adresi girin.',
        variant: 'destructive',
      });
      return;
    }

    if (feedbackForm.message.length < 10) {
      toast({
        title: 'Hata',
        description: 'Mesajınız en az 10 karakter olmalıdır.',
        variant: 'destructive',
      });
      return;
    }

    feedbackMutation.mutate({
      category: feedbackForm.category,
      name: sanitizeInput(feedbackForm.name),
      email: feedbackForm.email.trim(),
      subject: sanitizeInput(feedbackForm.subject),
      message: sanitizeInput(feedbackForm.message),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto bg-white">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3 text-xl">
            <div className="p-2 bg-gradient-to-br from-red-500 to-pink-600 rounded-xl">
              <AlertCircle className="h-5 w-5 text-white" />
            </div>
            Hata / İstek Bildir
          </DialogTitle>
          <DialogDescription>
            Bu hesaplama aracı ile ilgili hata, öneri veya isteklerinizi bize bildirin.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleFeedbackSubmit} className="space-y-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="feedback-name" className="text-slate-700 font-medium">
                Adınız Soyadınız <span className="text-red-500">*</span>
              </Label>
              <Input
                id="feedback-name"
                value={feedbackForm.name}
                onChange={(e) => setFeedbackForm({ ...feedbackForm, name: e.target.value })}
                placeholder="Ahmet Yılmaz"
                required
                maxLength={100}
                className="bg-slate-50 border-slate-200 focus:border-red-500 focus:ring-red-500"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="feedback-email" className="text-slate-700 font-medium">
                E-posta Adresiniz <span className="text-red-500">*</span>
              </Label>
              <Input
                id="feedback-email"
                type="email"
                value={feedbackForm.email}
                onChange={(e) => setFeedbackForm({ ...feedbackForm, email: e.target.value })}
                placeholder="ahmet@example.com"
                required
                className="bg-slate-50 border-slate-200 focus:border-red-500 focus:ring-red-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="feedback-subject" className="text-slate-700 font-medium">
                Konu <span className="text-red-500">*</span>
              </Label>
              <Input
                id="feedback-subject"
                value={feedbackForm.subject}
                onChange={(e) => setFeedbackForm({ ...feedbackForm, subject: e.target.value })}
                placeholder="Hata / Öneri / İstek"
                required
                maxLength={200}
                className="bg-slate-50 border-slate-200 focus:border-red-500 focus:ring-red-500"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="feedback-category" className="text-slate-700 font-medium">
                Kategori
              </Label>
              <select
                id="feedback-category"
                value={feedbackForm.category}
                onChange={(e) => setFeedbackForm({ ...feedbackForm, category: e.target.value })}
                className="flex h-10 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-red-500 focus:ring-red-500 focus:outline-none focus:ring-2"
              >
                <option value="genel">Genel Soru</option>
                <option value="hata">Hata Bildirimi</option>
                <option value="oneri">Öneri</option>
                <option value="istek">Yeni Hesaplama İsteği</option>
                <option value="sikayet">Şikayet</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="feedback-message" className="text-slate-700 font-medium">
              Mesajınız <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="feedback-message"
              rows={4}
              value={feedbackForm.message}
              onChange={(e) => setFeedbackForm({ ...feedbackForm, message: e.target.value })}
              placeholder="Mesajınızı buraya yazın..."
              required
              maxLength={1000}
              className="bg-slate-50 border-slate-200 focus:border-red-500 focus:ring-red-500 resize-none"
            />
            <p className="text-xs text-slate-400 text-right">
              {feedbackForm.message.length}/1000 karakter
            </p>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
            >
              <X className="mr-2 h-4 w-4" />
              İptal
            </Button>
            <motion.div className="flex-1" whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
              <Button
                type="submit"
                disabled={feedbackMutation.isPending}
                className="w-full bg-gradient-to-r from-red-500 via-pink-500 to-rose-500 hover:from-red-600 hover:via-pink-600 hover:to-rose-600 text-white font-semibold shadow-lg shadow-red-500/25"
              >
                {feedbackMutation.isPending ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="mr-2 h-4 w-4 border-2 border-slate-300 border-t-slate-600 rounded-full"
                    />
                    Gönderiliyor...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Gönder
                  </>
                )}
              </Button>
            </motion.div>
          </div>

          <p className="text-xs text-slate-400 text-center flex items-center justify-center gap-1">
            <CheckCircle2 className="h-3 w-3" />
            Kişisel verileriniz gizli tutulacaktır.
          </p>
        </form>
      </DialogContent>
    </Dialog>
  );
}
