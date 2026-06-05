import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Send, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { sanitizeInput, validateEmail } from "@/lib/sanitize";
import { apiRequest } from "@/lib/queryClient";

interface FormData {
  name: string;
  email: string;
  subject: string;
  category: string;
  message: string;
  source?: string;
}

interface ContactFormProps {
  onSuccess?: () => void;
  source?: string;
}

export function ContactForm({ onSuccess, source = "iletisim" }: ContactFormProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    subject: "",
    category: "genel",
    message: "",
    source,
  });

  const contactMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const feedbackData = {
        name: data.name,
        email: data.email,
        subject: data.subject,
        message: data.message,
        category: data.category,
        source: data.source,
      };
      return apiRequest("POST", "/api/feedback", feedbackData);
    },
    onSuccess: () => {
      toast({
        title: "Mesajınız Gönderildi!",
        description: "En kısa sürede size dönüş yapacağız. Teşekkür ederiz!",
        duration: 5000,
        variant: "success",
      });
      setFormData({ name: "", email: "", subject: "", category: "genel", message: "" });
      onSuccess?.();
    },
    onError: () => {
      toast({
        title: "Hata",
        description: "Mesajınız gönderilemedi. Lütfen tekrar deneyin.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateEmail(formData.email)) {
      toast({
        title: "Hata",
        description: "Lütfen geçerli bir e-posta adresi girin.",
        variant: "destructive",
      });
      return;
    }

    if (formData.message.length < 10) {
      toast({
        title: "Hata",
        description: "Mesajınız en az 10 karakter olmalıdır.",
        variant: "destructive",
      });
      return;
    }

    const sanitizedData = {
      name: sanitizeInput(formData.name),
      email: formData.email.trim(),
      subject: sanitizeInput(formData.subject),
      category: formData.category,
      message: sanitizeInput(formData.message),
    };

    contactMutation.mutate(sanitizedData);
  };

  return (
    <Card className="bg-white/90 backdrop-blur-xl shadow-2xl border-0 overflow-hidden h-full">
      <div className="h-2 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500" />
      <CardHeader className="pb-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl shadow-lg shadow-green-500/20">
            <Send className="h-6 w-6 text-white" />
          </div>
          <div>
            <CardTitle className="text-2xl text-slate-900">Mesaj Gönderin</CardTitle>
            <CardDescription className="text-slate-500">
              Formu doldurun, size en kısa sürede dönüş yapalım
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-2 flex flex-col h-full">
        <form onSubmit={handleSubmit} className="space-y-5 flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-slate-700 font-medium">
                Adınız Soyadınız <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ahmet Yılmaz"
                required
                maxLength={100}
                className="bg-slate-50 border-slate-200 focus:border-green-500 focus:ring-green-500"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-slate-700 font-medium">
                E-posta Adresiniz <span className="text-red-500">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="ahmet@example.com"
                required
                className="bg-slate-50 border-slate-200 focus:border-green-500 focus:ring-green-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="subject" className="text-slate-700 font-medium">
                Konu <span className="text-red-500">*</span>
              </Label>
              <Input
                id="subject"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="Destek / Öneri / Şikayet"
                required
                maxLength={200}
                className="bg-slate-50 border-slate-200 focus:border-green-500 focus:ring-green-500"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category" className="text-slate-700 font-medium">
                Kategori
              </Label>
              <select
                id="category"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="flex h-10 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-green-500 focus:ring-green-500 focus:outline-none focus:ring-2"
              >
                <option value="genel">Genel Soru</option>
                <option value="yardim">Yardım</option>
                <option value="oneri">Öneri</option>
                <option value="istek">İstek</option>
                <option value="sikayet">Şikayet</option>
                <option value="reklam">İş Birliği</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="message" className="text-slate-700 font-medium">
              Mesajınız <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="message"
              rows={5}
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              placeholder="Mesajınızı buraya yazın..."
              required
              maxLength={1000}
              className="bg-slate-50 border-slate-200 focus:border-green-500 focus:ring-green-500 resize-none"
            />
            <p className="text-xs text-slate-400 text-right">
              {formData.message.length}/1000 karakter
            </p>
          </div>

          <motion.div
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
          >
            <Button
              type="submit"
              size="lg"
              disabled={contactMutation.isPending}
              className="w-full bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 hover:from-green-600 hover:via-emerald-600 hover:to-teal-600 text-white font-semibold shadow-lg shadow-green-500/25 h-12 text-lg"
            >
              {contactMutation.isPending ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="mr-2 h-5 w-5 border-2 border-white/30 border-t-white rounded-full"
                  />
                  Gönderiliyor...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-5 w-5" />
                  Mesaj Gönder
                </>
              )}
            </Button>
          </motion.div>

          <p className="text-xs text-slate-400 text-center">
            <CheckCircle2 className="h-3 w-3 inline mr-1" />
            Kişisel verileriniz gizli tutulacaktır.
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
