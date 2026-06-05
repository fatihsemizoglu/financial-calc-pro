import { useState, useRef, useCallback, useEffect } from 'react';
import { Volume2, Square } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface CalcResultSpeechProps {
  results: Record<string, number | string>;
  title?: string;
}

/**
 * Speech synthesis button for calculation results (accessibility feature).
 * Uses the Web Speech API (SpeechSynthesis).
 */
export function CalcResultSpeech({ results, title }: CalcResultSpeechProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Stop speech on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const formatNumber = (value: number | string): string => {
    if (typeof value === 'string') return value;
    return value.toLocaleString('tr-TR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const speak = useCallback(() => {
    if (isSpeaking) {
      // Stop current speech
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    if (!('speechSynthesis' in window)) {
      return;
    }

    // Build the text to read
    const lines: string[] = [];
    if (title) {
      lines.push(`${title} sonuçları.`);
    }

    Object.entries(results).forEach(([key, value]) => {
      const label = key.replace(/_/g, ' ');
      const formattedValue = formatNumber(value);
      lines.push(`${label}: ${formattedValue}`);
    });

    const text = lines.join('. ');
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'tr-TR';
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;

    // Try to find Turkish voice
    const voices = window.speechSynthesis.getVoices();
    const turkishVoice = voices.find((v) => v.lang.startsWith('tr'));
    if (turkishVoice) {
      utterance.voice = turkishVoice;
    }

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    utteranceRef.current = utterance;
    window.speechSynthesis.cancel(); // Cancel any existing
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  }, [isSpeaking, results, title]);

  // Check if speech synthesis is supported
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          onClick={speak}
          className={`
            flex items-center gap-2 rounded-lg transition-colors
            ${isSpeaking
              ? 'bg-red-50 text-red-600 hover:bg-red-100'
              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
            }
          `}
          aria-label={isSpeaking ? 'Okumayı durdur' : 'Sonuçları sesli oku'}
        >
          {isSpeaking ? (
            <Square className="h-4 w-4 fill-current" />
          ) : (
            <Volume2 className="h-4 w-4" />
          )}
          <span className="text-xs font-medium">
            {isSpeaking ? 'Durdur' : 'Sesli Oku'}
          </span>
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        <p className="text-xs">
          {isSpeaking ? 'Sesli okumayı durdur' : 'Sonuçları sesli olarak dinle'}
        </p>
      </TooltipContent>
    </Tooltip>
  );
}
