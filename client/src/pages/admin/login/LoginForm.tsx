import { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, User, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

interface LoginFormProps {
  onLoginSuccess: () => void;
}

export function LoginForm({ onLoginSuccess }: LoginFormProps) {
  const { toast } = useToast();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isSubmitting) return;

    setIsSubmitting(true);

    try {
      await login(formData.username, formData.password);
      toast({
        title: 'Giriş Başarılı',
        description: 'Yönetim paneline yönlendiriliyorsunuz...',
      });
      onLoginSuccess();
    } catch (error: any) {
      toast({
        title: 'Giriş Başarısız',
        description: error?.message || 'E-posta veya şifre hatalı.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Username */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="space-y-2"
      >
        <Label htmlFor="username" className="text-slate-700 font-medium flex items-center gap-2">
          <User className="h-4 w-4 text-violet-500" />
          Kullanıcı adı veya e-posta
        </Label>
        <div className="relative group">
          <Input
            id="username"
            type="text"
            placeholder="Kullanıcı adınızı veya e-postanızı girin"
            value={formData.username}
            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
            required
            autoComplete="username"
            data-testid="input-username"
            className="border-slate-200 focus:border-violet-500 focus:ring-violet-500 h-12 bg-white transition-all duration-300 group-hover:shadow-lg group-hover:shadow-purple-500/10"
          />
        </div>
      </motion.div>

      {/* Password */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="space-y-2"
      >
        <Label htmlFor="password" className="text-slate-700 font-medium flex items-center gap-2">
          <Lock className="h-4 w-4 text-violet-500" />
          Şifre
        </Label>
        <div className="relative group">
          <Input
            id="password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Şifrenizi girin"
            autoComplete="current-password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required
            data-testid="input-password"
            className="border-slate-200 focus:border-violet-500 focus:ring-violet-500 h-12 pr-10 bg-white transition-all duration-300 group-hover:shadow-lg group-hover:shadow-purple-500/10"
          />
          <motion.button
            type="button"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-violet-500 transition-colors"
          >
            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </motion.button>
        </div>
      </motion.div>

      {/* Remember Me */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="flex items-center space-x-2"
      >
        <Checkbox
          id="remember"
          checked={rememberMe}
          onCheckedChange={(checked) => setRememberMe(checked as boolean)}
          className="border-violet-500 data-[state=checked]:bg-violet-500"
        />
        <Label htmlFor="remember" className="text-slate-600 font-medium cursor-pointer">
          Beni Hatırla
        </Label>
      </motion.div>

      {/* Login Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
      >
        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          <Button
            type="submit"
            className="w-full bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-600 hover:from-violet-600 hover:via-purple-600 hover:to-indigo-700 text-white h-12 font-semibold rounded-xl shadow-lg shadow-purple-500/30 transition-all duration-300"
            disabled={isSubmitting}
            data-testid="button-login"
          >
            {isSubmitting ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="h-5 w-5 border-2 border-white border-t-transparent rounded-full mr-2"
              />
            ) : null}
            {isSubmitting ? 'Giriş Yapılıyor...' : 'Giriş Yap'}
          </Button>
        </motion.div>
      </motion.div>
    </form>
  );
}
