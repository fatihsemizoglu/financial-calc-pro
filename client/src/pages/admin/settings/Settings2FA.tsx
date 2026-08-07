import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, ShieldOff, Key, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { auth } from '@/lib/api';

export function Settings2FA() {
  const { toast } = useToast();
  const [status, setStatus] = useState<{ enabled: boolean } | null>(null);
  const [setupData, setSetupData] = useState<{
    secret: string;
    qrCode: string;
    backupCodes: string[];
  } | null>(null);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [isEnabling, setIsEnabling] = useState(false);
  const [isDisabling, setIsDisabling] = useState(false);
  const [setupMode, setSetupMode] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  useEffect(() => {
    auth
      .get2FAStatus()
      .then(setStatus)
      .catch(() => {});
  }, []);

  const handleSetup = async () => {
    try {
      const data = await auth.setup2FA();
      setSetupData(data);
      setSetupMode(true);
    } catch {
      toast({ title: 'Hata', description: '2FA kurulumu başlatılamadı.', variant: 'destructive' });
    }
  };

  const handleEnable = async () => {
    if (!code.trim()) return;
    setIsEnabling(true);
    try {
      await auth.enable2FA(code.trim());
      setStatus({ enabled: true });
      setSetupMode(false);
      setSetupData(null);
      setCode('');
      toast({ title: 'Başarılı', description: '2FA etkinleştirildi.' });
    } catch {
      toast({
        title: 'Hata',
        description: 'Geçersiz kod. Lütfen tekrar deneyin.',
        variant: 'destructive',
      });
    } finally {
      setIsEnabling(false);
    }
  };

  const handleDisable = async () => {
    if (!password.trim()) return;
    setIsDisabling(true);
    try {
      await auth.disable2FA(password.trim());
      setStatus({ enabled: false });
      setPassword('');
      toast({ title: 'Başarılı', description: '2FA devre dışı bırakıldı.' });
    } catch {
      toast({
        title: 'Hata',
        description: 'Şifre yanlış. Lütfen tekrar deneyin.',
        variant: 'destructive',
      });
    } finally {
      setIsDisabling(false);
    }
  };

  const handleCopyCode = async (code: string, index: number) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch {
      toast({ title: 'Hata', description: 'Kopyalanamadı.', variant: 'destructive' });
    }
  };

  return (
    <Card className="border-slate-200 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-800">
          {status?.enabled ? (
            <ShieldCheck className="h-5 w-5 text-green-500" />
          ) : (
            <ShieldOff className="h-5 w-5 text-slate-400" />
          )}
          İki Faktörlü Doğrulama (2FA)
        </CardTitle>
        <CardDescription>
          {status?.enabled
            ? '2FA aktif. Hesabınız ekstra güvende.'
            : '2FA henüz etkin değil. Hesabınızı daha güvenli hale getirin.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {setupMode && setupData ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="space-y-4"
          >
            <div className="flex flex-col items-center gap-3 p-4 bg-slate-50 rounded-xl">
              <img
                src={setupData.qrCode}
                alt="QR Code"
                className="w-48 h-48 rounded-lg"
                loading="lazy"
                decoding="async"
              />
              <p className="text-sm text-slate-500 text-center">
                Google Authenticator uygulaması ile QR kodu okutun
              </p>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-700 font-medium">Yedek Kodlar</Label>
              <p className="text-xs text-slate-500">
                Bu kodları güvenli bir yerde saklayın. Her kod yalnızca bir kez kullanılabilir.
              </p>
              <div className="grid grid-cols-2 gap-2">
                {setupData.backupCodes.map((bc, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-2 bg-slate-50 rounded-lg border border-slate-200"
                  >
                    <code className="text-sm font-mono text-slate-700">{bc}</code>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(bc, i)}
                      className="text-slate-400 hover:text-slate-600"
                    >
                      {copiedIndex === i ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="2fa-enable-code" className="text-slate-700 font-medium">
                Doğrulama Kodu
              </Label>
              <Input
                id="2fa-enable-code"
                type="text"
                inputMode="numeric"
                placeholder="000000"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                maxLength={6}
                className="border-slate-200 h-12 text-center text-2xl tracking-widest"
              />
            </div>

            <div className="flex gap-3">
              <Button
                type="button"
                onClick={() => {
                  setSetupMode(false);
                  setSetupData(null);
                  setCode('');
                }}
                variant="outline"
                className="flex-1"
              >
                İptal
              </Button>
              <Button
                type="button"
                onClick={handleEnable}
                disabled={isEnabling || !code.trim()}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                {isEnabling ? 'Etkinleştiriliyor...' : "2FA'yı Etkinleştir"}
              </Button>
            </div>
          </motion.div>
        ) : status?.enabled ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg border border-green-200">
              <ShieldCheck className="h-5 w-5 text-green-500 flex-shrink-0" />
              <p className="text-sm text-green-700">
                2FA etkin. Giriş yaparken doğrulama kodu gerekecektir.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="2fa-disable-password" className="text-slate-700 font-medium">
                Şifrenizi girerek 2FA\'yı devre dışı bırakın
              </Label>
              <Input
                id="2fa-disable-password"
                type="password"
                placeholder="Şifrenizi girin"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="border-slate-200 h-12"
              />
            </div>

            <Button
              type="button"
              onClick={handleDisable}
              disabled={isDisabling || !password.trim()}
              variant="outline"
              className="w-full border-red-300 text-red-600 hover:bg-red-50"
            >
              {isDisabling ? 'Devre Dışı Bırakılıyor...' : "2FA'yı Devre Dışı Bırak"}
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-2 p-3 bg-amber-50 rounded-lg border border-amber-200">
              <ShieldOff className="h-5 w-5 text-amber-500 flex-shrink-0" />
              <p className="text-sm text-amber-700">
                2FA henüz etkinleştirilmemiş. Hesabınızı korumak için etkinleştirin.
              </p>
            </div>

            <Button
              type="button"
              onClick={handleSetup}
              className="w-full bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700"
            >
              <Key className="h-4 w-4 mr-2" />
              2FA\'yı Kur
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
