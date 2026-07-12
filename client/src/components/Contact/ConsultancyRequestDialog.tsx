import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Building2, Send, CheckCircle2, Phone, ShieldCheck } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { sanitizeInput, validateEmail } from '@/lib/sanitize';
import { apiRequest } from '@/lib/queryClient';

interface ConsultancyFormData {
  name: string;
  phone: string;
  email: string;
  serviceCategory: string;
  message: string;
}

const SERVICE_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: 'Lütfen size uygun olanı seçiniz...' },
  {
    value: 'sirket-kuritusu',
    label: 'Şirket Kuruluşu (Şahıs, Limited, A.Ş.)',
  },
  {
    value: 'aylik-mali',
    label: 'Aylık Mali Müşavirlik ve Muhasebe Hizmeti',
  },
  {
    value: 'kurumsal-vergi',
    label: 'Kurumsal Vergi ve Finansal Danışmanlık',
  },
  {
    value: 'birlesme',
    label: 'Şirket Birleşmesi, Bölünme ve Satın Alma',
  },
  {
    value: 'eticaret',
    label: 'E-Ticaret, Teknokent ve Bilişim Hukuku',
  },
  {
    value: 'sgk',
    label: 'SGK, Bordro ve Teşvik Danışmanlığı',
  },
  {
    value: 'diger',
    label: 'Diğer / Sadece Bilgi Almak İstiyorum',
  },
];

interface ConsultancyRequestDialogProps {
  trigger?: React.ReactNode;
}

export function ConsultancyRequestDialog({ trigger }: ConsultancyRequestDialogProps) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState<ConsultancyFormData>({
    name: '',
    phone: '',
    email: '',
    serviceCategory: '',
    message: '',
  });

  const consultancyMutation = useMutation({
    mutationFn: async (data: ConsultancyFormData) => {
      const selectedService = SERVICE_OPTIONS.find((opt) => opt.value === data.serviceCategory);
      return apiRequest('POST', '/api/feedback', {
        name: data.name,
        phone: data.phone,
        email: data.email || '',
        subject: selectedService?.label || data.serviceCategory || 'genel',
        message: data.message,
        category: 'danismanlik',
        source: 'danismanlik-talep',
      }).then(() => selectedService?.label);
    },
    onSuccess: () => {
      toast({
        title: 'Talebiniz Alındı!',
        description:
          'Kurumsal danışmanlık talebiniz bize ulaştı. En kısa sürede sizinle iletişime geçeceğiz.',
        duration: 5000,
        variant: 'success',
      });
      setFormData({
        name: '',
        phone: '',
        email: '',
        serviceCategory: '',
        message: '',
      });
      setOpen(false);
    },
    onError: () => {
      toast({
        title: 'Hata',
        description:
          'Talebiniz gönderilemedi. Lütfen tekrar deneyin veya WhatsApp üzerinden bize ulaşın.',
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast({
        title: 'Eksik Bilgi',
        description: 'Lütfen adınızı veya firma ünvanınızı girin.',
        variant: 'destructive',
      });
      return;
    }

    if (!formData.phone.trim()) {
      toast({
        title: 'Eksik Bilgi',
        description: 'Lütfen telefon numaranızı girin.',
        variant: 'destructive',
      });
      return;
    }

    if (formData.email && !validateEmail(formData.email)) {
      toast({
        title: 'Hata',
        description: 'Lütfen geçerli bir e-posta adresi girin.',
        variant: 'destructive',
      });
      return;
    }

    if (!formData.serviceCategory) {
      toast({
        title: 'Eksik Bilgi',
        description: 'Lütfen ilgilendiğiniz hizmet kategorisini seçin.',
        variant: 'destructive',
      });
      return;
    }

    const sanitizedData: ConsultancyFormData = {
      name: sanitizeInput(formData.name),
      phone: formData.phone.trim(),
      email: formData.email.trim(),
      serviceCategory: formData.serviceCategory,
      message: sanitizeInput(formData.message),
    };

    consultancyMutation.mutate(sanitizedData);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button className="w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-600 hover:via-teal-600 hover:to-cyan-600 text-white">
            <Building2 className="mr-2 h-4 w-4" />
            Danışmanlık Talebi Oluştur
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[640px] max-h-[90vh] p-0 gap-0 bg-white">
        <div className="h-2 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500" />

        <div className="flex flex-col h-full max-h-[calc(90vh-8px)]">
          <DialogHeader className="sticky top-0 z-10 bg-white px-6 py-4 border-b border-slate-100 shrink-0">
            <div className="flex items-center gap-3 mb-1">
              <div className="p-2 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl shadow-lg">
                <Building2 className="h-5 w-5 text-white" />
              </div>
              <DialogTitle className="text-xl text-slate-900">
                Kurumsal Danışmanlık ve Hizmet Talep Formu
              </DialogTitle>
            </div>
            <DialogDescription className="text-slate-600 leading-relaxed">
              Size nasıl yardımcı olabiliriz? İhtiyacınız olan hizmeti seçin, uzman ekibimiz en kısa
              sürede sizinle iletişime geçsin.
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto px-6 py-4">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="c-name" className="text-slate-700 font-medium">
                  Adınız Soyadınız / Firma Ünvanı <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="c-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ahmet Yılmaz / ABC Ltd. Şti."
                  required
                  maxLength={150}
                  className="bg-slate-50 border-slate-200 focus:border-emerald-500 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="c-phone" className="text-slate-700 font-medium">
                    Telefon Numarası <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="c-phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="0 5XX XXX XX XX"
                    required
                    maxLength={20}
                    className="bg-slate-50 border-slate-200 focus:border-emerald-500 focus:ring-emerald-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="c-email" className="text-slate-700 font-medium">
                    E-Posta Adresi{' '}
                    <span className="text-slate-400 font-normal text-xs ml-1">(İsteğe Bağlı)</span>
                  </Label>
                  <Input
                    id="c-email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="ornek@firma.com"
                    maxLength={150}
                    className="bg-slate-50 border-slate-200 focus:border-emerald-500 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="c-service" className="text-slate-700 font-medium">
                  İlgilendiğiniz Hizmet Kategorisi <span className="text-red-500">*</span>
                </Label>
                <select
                  id="c-service"
                  value={formData.serviceCategory}
                  onChange={(e) => setFormData({ ...formData, serviceCategory: e.target.value })}
                  required
                  className="flex h-11 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30 focus:outline-none"
                >
                  {SERVICE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value} disabled={opt.value === ''}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="c-message" className="text-slate-700 font-medium">
                  Talebiniz Hakkında Detaylı Bilgi
                </Label>
                <Textarea
                  id="c-message"
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="İhtiyacınızı, mevcut durumunuzu ve varsa hedeflerinizi kısaca açıklayın..."
                  maxLength={1500}
                  className="bg-slate-50 border-slate-200 focus:border-emerald-500 focus:ring-emerald-500 resize-none"
                />
                <p className="text-xs text-slate-400 text-right">
                  {formData.message.length}/1500 karakter
                </p>
              </div>

              <div className="flex items-start gap-2 text-xs text-slate-500 bg-slate-50 rounded-lg p-3 border border-slate-100">
                <ShieldCheck className="h-4 w-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <p>Kişisel verileriniz KVKK Aydınlatma Metni kapsamında korunmaktadır.</p>
              </div>
            </form>
          </div>

          <div className="sticky bottom-0 z-10 bg-white border-t border-slate-100 px-6 py-4 space-y-4 shrink-0">
            <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
              <Button
                type="button"
                size="lg"
                disabled={consultancyMutation.isPending}
                onClick={handleSubmit}
                className="w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-600 hover:via-teal-600 hover:to-cyan-600 text-white font-semibold shadow-lg shadow-emerald-500/25 h-12 text-lg"
              >
                {consultancyMutation.isPending ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="mr-2 h-5 w-5 border-2 border-white/30 border-t-white rounded-full"
                    />
                    Gönderiliyor...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-5 w-5" />
                    Talebi Gönder
                  </>
                )}
              </Button>
            </motion.div>

            <div className="flex items-center justify-center gap-2 text-xs text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Talebiniz uzman kadromuza iletilecektir.
            </div>

            <div className="flex items-start gap-3 bg-emerald-50/60 rounded-xl p-3">
              <div className="p-2 bg-emerald-100 rounded-lg shrink-0">
                <Phone className="h-4 w-4 text-emerald-700" />
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                Acil aksiyon gerektiren durumlar için{' '}
                <a
                  href="https://wa.me/905322915255"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-emerald-700 hover:underline"
                >
                  WhatsApp
                </a>{' '}
                üzerinden bize ulaşabilirsiniz.
              </p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
