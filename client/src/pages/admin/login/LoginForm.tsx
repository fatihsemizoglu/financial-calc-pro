import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Lock, User, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

interface LoginFormProps {
  onLoginSuccess: () => void;
}

const loginFormSchema = z.object({
  username: z.string().trim().min(1, 'Kullanıcı adı veya e-posta zorunludur.'),
  password: z.string().min(1, 'Şifre zorunludur.'),
});

type LoginFormValues = z.infer<typeof loginFormSchema>;

export function LoginForm({ onLoginSuccess }: LoginFormProps) {
  const { toast } = useToast();
  const { login, verify2FA } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [show2FA, setShow2FA] = useState(false);
  const [tempToken, setTempToken] = useState<string | null>(null);
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [isVerifying2FA, setIsVerifying2FA] = useState(false);
  const [twoFactorError, setTwoFactorError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const result = await login(values.username, values.password);
      if (result?.requires2FA) {
        setTempToken(result.tempToken);
        setShow2FA(true);
        return;
      }
      toast({
        title: 'Giriş Başarılı',
        description: 'Yönetim paneline yönlendiriliyorsunuz...',
      });
      onLoginSuccess();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'E-posta veya şifre hatalı.';
      toast({
        title: 'Giriş Başarısız',
        description: message,
        variant: 'destructive',
      });
    }
  };

  const handleVerify2FA = async () => {
    if (!tempToken || !twoFactorCode.trim()) {
      setTwoFactorError('Doğrulama kodu zorunludur.');
      return;
    }
    setIsVerifying2FA(true);
    setTwoFactorError(null);
    try {
      await verify2FA(tempToken, twoFactorCode.trim());
      toast({
        title: 'Giriş Başarılı',
        description: 'Yönetim paneline yönlendiriliyorsunuz...',
      });
      onLoginSuccess();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Geçersiz doğrulama kodu.';
      setTwoFactorError(message);
      toast({
        title: 'Doğrulama Başarısız',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setIsVerifying2FA(false);
    }
  };

  const handleBackToLogin = () => {
    setShow2FA(false);
    setTempToken(null);
    setTwoFactorCode('');
    setTwoFactorError(null);
  };

  if (show2FA) {
    return (
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="mx-auto w-16 h-16 bg-violet-100 rounded-full flex items-center justify-center mb-4">
            <ShieldCheck className="h-8 w-8 text-violet-600" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">İki Faktörlü Doğrulama</h3>
          <p className="text-sm text-slate-500">
            Google Authenticator veya benzeri bir uygulamadaki kodu girin.
          </p>
        </motion.div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="2fa-code" className="text-slate-700 font-medium">
              Doğrulama Kodu
            </Label>
            <Input
              id="2fa-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="000000"
              value={twoFactorCode}
              onChange={(e) => {
                setTwoFactorCode(e.target.value);
                setTwoFactorError(null);
              }}
              maxLength={6}
              className="border-slate-200 focus:border-violet-500 focus:ring-violet-500 h-12 text-center text-2xl tracking-widest bg-white"
              aria-invalid={!!twoFactorError}
            />
            {twoFactorError && (
              <p className="text-sm text-red-600" role="alert">
                {twoFactorError}
              </p>
            )}
          </div>

          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button
              type="button"
              onClick={handleVerify2FA}
              disabled={isVerifying2FA || !twoFactorCode.trim()}
              className="w-full bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-600 hover:from-violet-600 hover:via-purple-600 hover:to-indigo-700 text-white h-12 font-semibold rounded-xl shadow-lg shadow-purple-500/30 transition-all duration-300"
            >
              {isVerifying2FA ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="h-5 w-5 border-2 border-white border-t-transparent rounded-full mr-2"
                />
              ) : null}
              {isVerifying2FA ? 'Doğrulanıyor...' : 'Doğrula'}
            </Button>
          </motion.div>

          <div className="text-center">
            <button
              type="button"
              onClick={handleBackToLogin}
              className="text-sm text-slate-500 hover:text-slate-700 underline"
            >
              Geri dön
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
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
            autoComplete="username"
            data-testid="input-username"
            aria-invalid={!!errors.username}
            {...register('username')}
            className="border-slate-200 focus:border-violet-500 focus:ring-violet-500 h-12 bg-white transition-all duration-300 group-hover:shadow-lg group-hover:shadow-purple-500/10"
          />
        </div>
        {errors.username && (
          <p className="text-sm text-red-600" role="alert">
            {errors.username.message}
          </p>
        )}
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
            data-testid="input-password"
            aria-invalid={!!errors.password}
            {...register('password')}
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
        {errors.password && (
          <p className="text-sm text-red-600" role="alert">
            {errors.password.message}
          </p>
        )}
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
