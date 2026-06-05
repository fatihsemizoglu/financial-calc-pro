import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useSEO } from "@/hooks/useSEO";
import { useToast } from "@/hooks/use-toast";
import { LoginForm } from "./login/LoginForm";
import { LoginHeader } from "./login/LoginHeader";
import { LoginBackground } from "./login/LoginBackground";

export default function AdminLogin() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useSEO({
    title: "Admin Giriş | FinancialCalcPro",
    description: "FinancialCalcPro yönetim paneli giriş sayfası. Sadece yetkili kişiler için.",
    keywords: ["admin", "giriş", "yönetim paneli", "login"],
    noindex: true,
    nofollow: true
  });

  const handleLoginSuccess = () => {
    setLocation("/admin/dashboard");
  };

  const handleForgotPassword = () => {
    toast({
      title: "Şifre Sıfırlama",
      description: "Lütfen sistem yöneticisi ile iletişime geçin.",
    });
  };

  return (
    <div className="min-h-screen flex">
      {/* Sol Taraf - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 md:px-12 bg-gradient-to-br from-slate-50 to-slate-100">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md"
        >
          {/* Logo ve Başlık */}
          <LoginHeader />
          
          {/* Login Form */}
          <LoginForm onLoginSuccess={handleLoginSuccess} />

          {/* Links */}



        </motion.div>
      </div>

      {/* Sağ Taraf - Hesaplama Temalı Dekorasyon */}
      <LoginBackground />
    </div>
  );
}
