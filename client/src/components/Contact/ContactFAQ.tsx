import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Zap } from "lucide-react";

interface FAQ {
  question: string;
  answer: string;
}

interface ContactFAQProps {
  faqs?: FAQ[];
}

const defaultFAQs: FAQ[] = [
  {
    question: "Hesaplama araçlarını nasıl kullanabilirim?",
    answer: "Hesaplama araçlarımızı kullanmak için kategoriler sayfasından ihtiyacınız olan aracı seçmeniz yeterlidir. Gerekli bilgileri girdikten sonra hesapla butonuna basarak sonuçları anında görüntüleyebilirsiniz.",
  },
  {
    question: "Kredi hesaplama sonuçları güvenilir mi?",
    answer: "Evet, tüm hesaplama araçlarımız güncel finansal formüller ve bankaların güncel faiz oranları kullanılarak hazırlanmıştır. Ancak resmi banka onayları için lütfen ilgili bankanızla iletişime geçin.",
  },
  {
    question: "Mobil uyumlu mu?",
    answer: "Evet, tüm hesaplama araçlarımız ve web sitemiz tamamen mobil uyumludur. Telefon veya tabletinizden rahatlıkla kullanabilirsiniz.",
  },
  {
    question: "Ücretsiz mi?",
    answer: "Evet, tüm hesaplama araçlarımız tamamen ücretsizdir. Herhangi bir ücret ödemeden tüm özelliklerimizi kullanabilirsiniz.",
  },
];

export function ContactFAQ({ faqs = defaultFAQs }: ContactFAQProps) {
  return (
    <Card className="bg-white/90 backdrop-blur-xl shadow-2xl border-0 h-full">
      <div className="h-2 bg-gradient-to-r from-purple-500 via-violet-500 to-indigo-500" />
      <CardHeader className="pb-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl shadow-lg shadow-purple-500/20">
            <Zap className="h-6 w-6 text-white" />
          </div>
          <div>
            <CardTitle className="text-2xl text-slate-900">Sık Sorulan Sorular</CardTitle>
            <CardDescription className="text-slate-500">
              Hızlıca cevapları bulun
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-2 space-y-4 flex flex-col h-full">
        {faqs.map((faq, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.5 + index * 0.1 }}
            className="group"
          >
            <div className="p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-all cursor-pointer border border-transparent hover:border-purple-200">
              <div className="flex items-start gap-3">
                <div className="p-1.5 bg-purple-100 rounded-lg mt-0.5">
                  <ChevronRight className="h-4 w-4 text-purple-600 group-hover:translate-x-1 transition-transform" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-slate-900 mb-1">
                    {faq.question}
                  </h4>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </CardContent>
    </Card>
  );
}
