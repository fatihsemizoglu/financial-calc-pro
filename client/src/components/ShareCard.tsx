import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Share2,
  Printer,
  Mail,
  Facebook,
  Linkedin,
  Check,
  QrCode,
  AlertCircle,
  Link2,
  Sparkles,
  Star,
  FileDown,
  Heart,
  Bookmark,
} from 'lucide-react';
import { FaWhatsapp, FaXTwitter, FaTelegram, FaReddit, FaPinterest } from 'react-icons/fa6';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface ShareCardProps {
  title?: string;
  description?: string;
  onPrint?: () => void;
  onEmail?: () => void;
  onFeedback?: () => void;
  onPdfExport?: () => void;
  onExcelExport?: () => void;
  onShareUrl?: () => void;
  className?: string;
  slug?: string;
}

export function ShareCard({
  title,
  description,
  onPrint,
  onEmail,
  onFeedback,
  onPdfExport,
  onExcelExport,
  onShareUrl,
  className = '',
  slug,
}: ShareCardProps) {
  const { toast } = useToast();
  const [showQR, setShowQR] = useState(false);
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [saved, setSaved] = useState(false);

  // LocalStorage-backed like/save state (slug-scoped if available)
  const storageKey = slug ? `share:${slug}` : null;
  useEffect(() => {
    if (!storageKey || typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const data = JSON.parse(raw) as { liked?: boolean; likes?: number; saved?: boolean };
        setLiked(Boolean(data.liked));
        setLikeCount(data.likes ?? 0);
        setSaved(Boolean(data.saved));
      }
    } catch {
      // Ignore storage read errors
    }
  }, [storageKey]);

  const persistInteraction = (data: { liked?: boolean; likes?: number; saved?: boolean }) => {
    if (!storageKey || typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(data));
    } catch {
      // Ignore storage write errors
    }
  };

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

  // Native Web Share API (mobile)
  const nativeShare = async () => {
    if (!navigator.share) {
      // Fallback to clipboard when Web Share API is unavailable (desktop browsers)
      await copyToClipboard();
      return;
    }
    try {
      await navigator.share({
        title: title || 'FinancialCalcPro',
        text: description || '',
        url: currentUrl,
      });
    } catch {
      // User cancelled or share failed; no-op
    }
  };

  const handleLike = () => {
    const nextLiked = !liked;
    const nextCount = likeCount + (nextLiked ? 1 : -1);
    setLiked(nextLiked);
    setLikeCount(Math.max(0, nextCount));
    persistInteraction({ liked: nextLiked, likes: Math.max(0, nextCount), saved });
    toast({
      title: nextLiked ? 'Beğenildi!' : 'Beğeni kaldırıldı',
      duration: 1500,
    });
  };

  const handleSave = () => {
    const nextSaved = !saved;
    setSaved(nextSaved);
    persistInteraction({ liked, likes: likeCount, saved: nextSaved });
    toast({
      title: nextSaved ? 'Kaydedildi' : 'Kayıt kaldırıldı',
      description: nextSaved ? 'Daha sonra kolayca erişebilirsiniz.' : undefined,
      duration: 1500,
    });
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      toast({
        title: 'Bağlantı Kopyalandı!',
        description: 'Paylaşmak için yapıştırabilirsiniz.',
        duration: 3000,
      });
      setTimeout(() => setCopied(false), 3000);
    } catch {
      toast({
        title: 'Hata',
        description: 'Bağlantı kopyalanamadı.',
        variant: 'destructive',
      });
    }
  };

  const shareOnTelegram = () => {
    const text = encodeURIComponent(description || title || '');
    const url = encodeURIComponent(currentUrl);
    window.open(`https://t.me/share/url?url=${url}&text=${text}`, '_blank', 'width=600,height=400');
  };

  const shareOnFacebook = () => {
    const url = encodeURIComponent(currentUrl);
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      '_blank',
      'width=600,height=400',
    );
  };

  const shareOnTwitter = () => {
    const text = encodeURIComponent(title || '');
    const url = encodeURIComponent(currentUrl);
    window.open(
      `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
      '_blank',
      'width=600,height=400',
    );
  };

  const shareOnLinkedIn = () => {
    const url = encodeURIComponent(currentUrl);
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      '_blank',
      'width=600,height=400',
    );
  };

  const shareOnReddit = () => {
    const text = encodeURIComponent(title || '');
    const url = encodeURIComponent(currentUrl);
    window.open(
      `https://reddit.com/submit?url=${url}&title=${text}`,
      '_blank',
      'width=600,height=400',
    );
  };

  const shareOnPinterest = () => {
    const text = encodeURIComponent(title || '');
    const url = encodeURIComponent(currentUrl);
    window.open(
      `https://pinterest.com/pin/create/button/?url=${url}&description=${text}`,
      '_blank',
      'width=600,height=400',
    );
  };

  const shareOnWhatsApp = () => {
    const text = encodeURIComponent(`${title || ''} - ${currentUrl}`);
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  const socialButtons = [
    {
      name: 'WhatsApp',
      icon: FaWhatsapp,
      color:
        'bg-gradient-to-br from-green-400 to-green-500 hover:from-green-500 hover:to-green-600',
      hoverShadow: 'hover:shadow-[0_6px_20px_rgba(34,197,94,0.4)]',
      onClick: shareOnWhatsApp,
    },
    {
      name: 'Telegram',
      icon: FaTelegram,
      color: 'bg-gradient-to-br from-blue-400 to-blue-500 hover:from-blue-500 hover:to-blue-600',
      hoverShadow: 'hover:shadow-[0_6px_20px_rgba(59,130,246,0.4)]',
      onClick: shareOnTelegram,
    },
    {
      name: 'X (Twitter)',
      icon: FaXTwitter,
      color: 'bg-gradient-to-br from-gray-800 to-black hover:from-black hover:to-gray-900',
      hoverShadow: 'hover:shadow-[0_6px_20px_rgba(0,0,0,0.4)]',
      onClick: shareOnTwitter,
    },
    {
      name: 'Facebook',
      icon: Facebook,
      color: 'bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700',
      hoverShadow: 'hover:shadow-[0_6px_20px_rgba(59,130,246,0.4)]',
      onClick: shareOnFacebook,
    },
    {
      name: 'LinkedIn',
      icon: Linkedin,
      color: 'bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800',
      hoverShadow: 'hover:shadow-[0_6px_20px_rgba(37,99,235,0.4)]',
      onClick: shareOnLinkedIn,
    },
    {
      name: 'Reddit',
      icon: FaReddit,
      color:
        'bg-gradient-to-br from-orange-400 to-orange-500 hover:from-orange-500 hover:to-orange-600',
      hoverShadow: 'hover:shadow-[0_6px_20px_rgba(249,115,22,0.4)]',
      onClick: shareOnReddit,
    },
    {
      name: 'Pinterest',
      icon: FaPinterest,
      color: 'bg-gradient-to-br from-red-400 to-red-500 hover:from-red-500 hover:to-red-600',
      hoverShadow: 'hover:shadow-[0_6px_20px_rgba(239,68,68,0.4)]',
      onClick: shareOnPinterest,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`max-w-full overflow-hidden space-y-4 ${className}`}
    >
      {/* Top Action Buttons: Beğen | Kaydet | Paylaş — same row as title */}
      <div className="flex flex-col gap-3 rounded-xl border border-violet-100 bg-gradient-to-r from-violet-50/60 via-purple-50/60 to-pink-50/60 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <motion.div
            whileHover={{ rotate: 180, scale: 1.1 }}
            transition={{ duration: 0.3 }}
            className="p-2 bg-gradient-to-br from-violet-500 via-purple-500 to-pink-500 rounded-xl shadow-lg shadow-purple-500/30 relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-white/20 rounded-xl" />
            <Share2 className="h-4 w-4 text-white relative z-10" />
          </motion.div>
          <div className="flex flex-col">
            <span className="text-sm sm:text-base font-bold bg-gradient-to-r from-violet-600 via-purple-600 to-pink-600 bg-clip-text text-transparent whitespace-nowrap">
              Paylaş & Araçlar
            </span>
            <span className="text-[10px] sm:text-xs text-slate-500 font-normal flex items-center gap-1 whitespace-nowrap">
              <Sparkles className="h-3 w-3 text-purple-400" />
              Beğen, kaydet, paylaş
            </span>
          </div>
          <Badge
            variant="secondary"
            className="hidden sm:inline-flex bg-gradient-to-r from-violet-100 to-pink-100 text-violet-700 border-0 shadow-sm ml-1"
          >
            <Star className="h-3 w-3 mr-1 text-amber-400 fill-amber-400" />
            Ücretsiz
          </Badge>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <motion.div whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="sm"
                  onClick={handleLike}
                  className={`
                  ${
                    liked
                      ? 'bg-gradient-to-br from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600'
                      : 'bg-white/90 text-slate-700 hover:bg-rose-50 border border-slate-200'
                  }
                  ${liked ? 'hover:shadow-[0_6px_20px_rgba(244,63,94,0.4)]' : ''}
                  h-10 w-full flex items-center justify-center gap-2 px-2 rounded-lg shadow-sm sm:w-auto sm:px-3
                  transition-all duration-300
                `}
                >
                  <Heart
                    className={`h-4 w-4 relative z-10 ${liked ? 'fill-white text-white' : 'text-rose-500'}`}
                  />
                  <span
                    className={`text-xs font-medium whitespace-nowrap ${liked ? 'text-white' : 'text-slate-700'}`}
                  >
                    Beğen{likeCount > 0 ? ` (${likeCount})` : ''}
                  </span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs">{liked ? 'Beğeniyi kaldır' : 'Beğen'}</p>
              </TooltipContent>
            </Tooltip>
          </motion.div>

          <motion.div whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="sm"
                  onClick={handleSave}
                  className={`
                  ${
                    saved
                      ? 'bg-gradient-to-br from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600'
                      : 'bg-white/90 text-slate-700 hover:bg-amber-50 border border-slate-200'
                  }
                  ${saved ? 'hover:shadow-[0_6px_20px_rgba(245,158,11,0.4)]' : ''}
                  h-10 w-full flex items-center justify-center gap-2 px-2 rounded-lg shadow-sm sm:w-auto sm:px-3
                  transition-all duration-300
                `}
                >
                  <Bookmark
                    className={`h-4 w-4 relative z-10 ${saved ? 'fill-white text-white' : 'text-amber-500'}`}
                  />
                  <span
                    className={`text-xs font-medium whitespace-nowrap ${saved ? 'text-white' : 'text-slate-700'}`}
                  >
                    {saved ? 'Kaydedildi' : 'Kaydet'}
                  </span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs">
                  {saved ? 'Kayıttan çıkar' : 'Daha sonra erişmek için kaydet'}
                </p>
              </TooltipContent>
            </Tooltip>
          </motion.div>

          <motion.div whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="sm"
                  onClick={nativeShare}
                  className="
                  bg-gradient-to-br from-violet-500 to-fuchsia-500
                  hover:from-violet-600 hover:to-fuchsia-600
                  hover:shadow-[0_6px_20px_rgba(139,92,246,0.4)]
                   text-white h-10 w-full flex items-center justify-center gap-2 px-2 sm:w-auto sm:px-3
                  rounded-lg shadow-sm
                  transition-all duration-300
                "
                >
                  <Share2 className="h-4 w-4 relative z-10" />
                  <span className="text-xs font-medium whitespace-nowrap">Paylaş</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs">Cihazınızdan paylaş</p>
              </TooltipContent>
            </Tooltip>
          </motion.div>
        </div>
      </div>

      <Card className="bg-white/95 backdrop-blur-xl shadow-2xl border-0 overflow-hidden relative">
        {/* Animated Background Gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-violet-50 via-purple-50 to-pink-50" />

        {/* Decorative Pattern */}
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-4 right-4 w-24 h-24 bg-gradient-to-br from-violet-200 to-pink-200 rounded-full blur-2xl" />
          <div className="absolute bottom-4 left-4 w-32 h-32 bg-gradient-to-br from-purple-200 to-violet-200 rounded-full blur-3xl" />
        </div>

        {/* Top Gradient Border with Glow */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-violet-300 to-transparent opacity-50" />

        <CardContent className="relative min-w-0 space-y-5 px-4 pb-5 pt-6 sm:px-6 sm:pb-6">
          {/* Social Media Section */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="flex items-center gap-2 mb-4">
              <div className="p-1.5 bg-gradient-to-r from-violet-500 to-pink-500 rounded-lg">
                <Sparkles className="h-3 w-3 text-white" />
              </div>
              <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide">
                Sosyal Medya
              </h3>
              <div className="h-px flex-1 bg-gradient-to-r from-violet-200 to-transparent ml-2" />
            </div>

            <div className="grid grid-cols-4 gap-2 sm:flex sm:flex-wrap sm:items-center sm:justify-center">
              {socialButtons.map((social, index) => (
                <Tooltip key={social.name}>
                  <TooltipTrigger asChild>
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{ delay: 0.1 + index * 0.05, duration: 0.3 }}
                      whileHover={{ scale: 1.1, y: -2 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex-shrink-0"
                    >
                      <Button
                        size="sm"
                        onClick={social.onClick}
                        className={`
                          ${social.color} ${social.hoverShadow}
                           text-white h-10 w-full flex items-center justify-center gap-2 px-2 sm:w-auto sm:px-3
                          rounded-lg shadow-lg border border-white/20
                          transition-all duration-300 relative overflow-hidden group
                        `}
                      >
                        <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-colors duration-300" />
                        <social.icon className="h-5 w-5 relative z-10 flex-shrink-0 sm:h-8 sm:w-8" />
                        <span className="relative z-10 font-medium text-xs whitespace-nowrap hidden sm:inline">
                          {social.name}
                        </span>
                      </Button>
                    </motion.div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-xs">{social.name} ile paylaş</p>
                  </TooltipContent>
                </Tooltip>
              ))}
            </div>
          </motion.div>

          <Separator className="bg-gradient-to-r from-transparent via-violet-200 to-transparent" />

          {/* Copy Link & Tools Section */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            {/* Title aligned to the left, buttons below */}
            <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-gradient-to-r from-pink-50 to-rose-50 border border-pink-100 self-start w-fit mb-3">
              <div className="p-1 bg-gradient-to-r from-pink-500 to-rose-500 rounded">
                <Link2 className="h-3 w-3 text-white" />
              </div>
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide whitespace-nowrap">
                Hızlı İşlemler
              </h3>
            </div>

            {/* Action Tools Row */}
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:justify-center">
              {/* Kopyala Button */}
              <motion.div whileHover={{ scale: 1.1, y: -2 }} whileTap={{ scale: 0.95 }}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="sm"
                      onClick={copyToClipboard}
                      className={`
                        ${
                          copied
                            ? 'bg-gradient-to-br from-green-400 to-green-500 hover:from-green-500 hover:to-green-600'
                            : 'bg-gradient-to-br from-violet-400 to-violet-500 hover:from-violet-500 hover:to-violet-600'
                        }
                        ${copied ? 'hover:shadow-[0_6px_20px_rgba(34,197,94,0.4)]' : 'hover:shadow-[0_6px_20px_rgba(139,92,246,0.4)]'}
                         text-white h-10 w-full flex items-center justify-center gap-2 px-2 sm:w-auto sm:px-3
                        rounded-lg shadow-lg border border-white/20
                        transition-all duration-300 relative overflow-hidden group
                      `}
                    >
                      <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-colors duration-300" />
                      {copied ? (
                        <Check className="h-5 w-5 relative z-10" />
                      ) : (
                        <Link2 className="h-5 w-5 relative z-10" />
                      )}
                      <span className="relative z-10 font-medium text-xs whitespace-nowrap">
                        {copied ? 'Kopyalandı' : 'Kopyala'}
                      </span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-xs">Bağlantıyı kopyala</p>
                  </TooltipContent>
                </Tooltip>
              </motion.div>

              {/* QR Kod Button */}
              <motion.div whileHover={{ scale: 1.1, y: -2 }} whileTap={{ scale: 0.95 }}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="sm"
                      onClick={() => setShowQR(!showQR)}
                      className={`
                        ${
                          showQR
                            ? 'bg-gradient-to-br from-cyan-400 to-cyan-500 hover:from-cyan-500 hover:to-cyan-600'
                            : 'bg-gradient-to-br from-sky-400 to-sky-500 hover:from-sky-500 hover:to-sky-600'
                        }
                        ${showQR ? 'hover:shadow-[0_6px_20px_rgba(34,211,238,0.4)]' : 'hover:shadow-[0_6px_20px_rgba(14,165,233,0.4)]'}
                         text-white h-10 w-full flex items-center justify-center gap-2 px-2 sm:w-auto sm:px-3
                        rounded-lg shadow-lg border border-white/20
                        transition-all duration-300 relative overflow-hidden group
                      `}
                    >
                      <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-colors duration-300" />
                      <QrCode className="h-5 w-5 relative z-10" />
                      <span className="relative z-10 font-medium text-xs whitespace-nowrap">
                        QR Kod
                      </span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-xs">QR Kodu göster/gizle</p>
                  </TooltipContent>
                </Tooltip>
              </motion.div>

              {/* Yazdır Button */}
              <motion.div whileHover={{ scale: 1.1, y: -2 }} whileTap={{ scale: 0.95 }}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="sm"
                      onClick={onPrint}
                      className="
                        bg-gradient-to-br from-blue-400 to-blue-500 hover:from-blue-500 hover:to-blue-600
                        hover:shadow-[0_6px_20px_rgba(59,130,246,0.4)]
                         text-white h-10 w-full flex items-center justify-center gap-2 px-2 sm:w-auto sm:px-3
                        rounded-lg shadow-lg border border-white/20
                        transition-all duration-300 relative overflow-hidden group
                      "
                    >
                      <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-colors duration-300" />
                      <Printer className="h-5 w-5 relative z-10" />
                      <span className="relative z-10 font-medium text-xs whitespace-nowrap">
                        Yazdır
                      </span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-xs">Bu sayfayı yazdır</p>
                  </TooltipContent>
                </Tooltip>
              </motion.div>

              {/* PDF İndir Button */}
              {onPdfExport && (
                <motion.div whileHover={{ scale: 1.1, y: -2 }} whileTap={{ scale: 0.95 }}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        size="sm"
                        onClick={onPdfExport}
                        className="
                          bg-gradient-to-br from-emerald-400 to-emerald-500 hover:from-emerald-500 hover:to-emerald-600
                          hover:shadow-[0_6px_20px_rgba(16,185,129,0.4)]
                           text-white h-10 w-full flex items-center justify-center gap-2 px-2 sm:w-auto sm:px-3
                          rounded-lg shadow-lg border border-white/20
                          transition-all duration-300 relative overflow-hidden group
                        "
                      >
                        <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-colors duration-300" />
                        <FileDown className="h-5 w-5 relative z-10" />
                        <span className="relative z-10 font-medium text-xs whitespace-nowrap">
                          PDF
                        </span>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="text-xs">PDF olarak indir</p>
                    </TooltipContent>
                  </Tooltip>
                </motion.div>
              )}

              {onExcelExport && (
                <motion.div whileHover={{ scale: 1.1, y: -2 }} whileTap={{ scale: 0.95 }}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        size="sm"
                        onClick={onExcelExport}
                        className="
                          bg-gradient-to-br from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600
                          hover:shadow-[0_6px_20px_rgba(16,185,129,0.4)]
                           text-white h-10 w-full flex items-center justify-center gap-2 px-2 sm:w-auto sm:px-3
                          rounded-lg shadow-lg border border-white/20
                          transition-all duration-300 relative overflow-hidden group
                        "
                      >
                        <FileDown className="h-5 w-5 relative z-10" />
                        <span className="relative z-10 font-medium text-xs whitespace-nowrap">
                          Excel
                        </span>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="text-xs">Excel olarak indir</p>
                    </TooltipContent>
                  </Tooltip>
                </motion.div>
              )}

              {onShareUrl && (
                <motion.div whileHover={{ scale: 1.1, y: -2 }} whileTap={{ scale: 0.95 }}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        size="sm"
                        onClick={onShareUrl}
                        className="
                          bg-gradient-to-br from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700
                          hover:shadow-[0_6px_20px_rgba(139,92,246,0.4)]
                           text-white h-10 w-full flex items-center justify-center gap-2 px-2 sm:w-auto sm:px-3
                          rounded-lg shadow-lg border border-white/20
                          transition-all duration-300 relative overflow-hidden group
                        "
                      >
                        <Link2 className="h-5 w-5 relative z-10" />
                        <span className="relative z-10 font-medium text-xs whitespace-nowrap">
                          Bağlantı
                        </span>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="text-xs">Durumu URL ile paylaş</p>
                    </TooltipContent>
                  </Tooltip>
                </motion.div>
              )}

              {/* E-posta Button */}
              <motion.div whileHover={{ scale: 1.1, y: -2 }} whileTap={{ scale: 0.95 }}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="sm"
                      onClick={onEmail}
                      className="
                        bg-gradient-to-br from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600
                        hover:shadow-[0_6px_20px_rgba(245,158,11,0.4)]
                         text-white h-10 w-full flex items-center justify-center gap-2 px-2 sm:w-auto sm:px-3
                        rounded-lg shadow-lg border border-white/20
                        transition-all duration-300 relative overflow-hidden group
                      "
                    >
                      <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-colors duration-300" />
                      <Mail className="h-5 w-5 relative z-10" />
                      <span className="relative z-10 font-medium text-xs whitespace-nowrap">
                        E-posta
                      </span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-xs">E-posta ile gönder</p>
                  </TooltipContent>
                </Tooltip>
              </motion.div>

              {/* Bildir Button */}
              <motion.div whileHover={{ scale: 1.1, y: -2 }} whileTap={{ scale: 0.95 }}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="sm"
                      onClick={onFeedback}
                      className="
                        bg-gradient-to-br from-red-400 to-red-500 hover:from-red-500 hover:to-red-600
                        hover:shadow-[0_6px_20px_rgba(239,68,68,0.4)]
                         text-white h-10 w-full flex items-center justify-center gap-2 px-2 sm:w-auto sm:px-3
                        rounded-lg shadow-lg border border-white/20
                        transition-all duration-300 relative overflow-hidden group
                      "
                    >
                      <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-colors duration-300" />
                      <AlertCircle className="h-5 w-5 relative z-10" />
                      <span className="relative z-10 font-medium text-xs whitespace-nowrap">
                        Bildir
                      </span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-xs">Hata veya istek bildirin</p>
                  </TooltipContent>
                </Tooltip>
              </motion.div>
            </div>
          </motion.div>

          {/* QR Code Display */}
          <AnimatePresence>
            {showQR && (
              <motion.div
                initial={{ opacity: 0, height: 0, y: -10 }}
                animate={{ opacity: 1, height: 'auto', y: 0 }}
                exit={{ opacity: 0, height: 0, y: -10 }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                className="overflow-hidden"
              >
                <div className="py-6 px-4 bg-gradient-to-br from-violet-50 via-purple-50 to-pink-50 rounded-2xl border border-violet-200/50 relative overflow-hidden">
                  {/* Background decoration */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-violet-200/30 to-pink-200/30 rounded-full blur-2xl" />
                  <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-br from-purple-200/30 to-violet-200/30 rounded-full blur-2xl" />

                  <div className="flex flex-col items-center gap-4 relative z-10">
                    <motion.div
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.1, duration: 0.3 }}
                      className="relative"
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-violet-400/30 via-purple-400/30 to-pink-400/30 rounded-2xl blur-xl" />
                      <div className="relative bg-white p-4 rounded-2xl shadow-xl border border-violet-100">
                        <img
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(currentUrl)}`}
                          alt="QR Code"
                          className="h-40 w-40 rounded-lg sm:h-48 sm:w-48"
                          loading="lazy"
                        />
                      </div>
                    </motion.div>
                    <div className="text-center">
                      <p className="text-sm font-semibold text-slate-700 mb-1 flex items-center justify-center gap-2">
                        <QrCode className="h-4 w-4 text-violet-500" />
                        QR Kodu Tara
                      </p>
                      <p className="text-xs text-slate-500">Bu sayfaya hızlı erişim için</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </motion.div>
  );
}
