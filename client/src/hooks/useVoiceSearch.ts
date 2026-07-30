import { useState, useEffect, useCallback, useRef } from 'react';
import {
  SpeechRecognition,
  SpeechRecognitionEvent,
  SpeechRecognitionErrorEvent,
  getSpeechRecognition,
  isSpeechRecognitionSupported,
} from '@/types/webSpeechAPI';
import logger from '@/lib/logger';

interface UseVoiceSearchOptions {
  language?: string;
  continuous?: boolean;
  interimResults?: boolean;
  onResult?: (transcript: string, isFinal: boolean) => void;
  onError?: (error: string) => void;
  onStart?: () => void;
  onEnd?: () => void;
}

interface VoiceSearchState {
  isListening: boolean;
  isSupported: boolean;
  transcript: string;
  interimTranscript: string;
  error: string | null;
  confidence: number;
}

export function useVoiceSearch(options: UseVoiceSearchOptions = {}) {
  const {
    language = 'tr-TR',
    continuous = false,
    interimResults = true,
    onResult,
    onError,
    onStart,
    onEnd,
  } = options;

  const [state, setState] = useState<VoiceSearchState>({
    isListening: false,
    isSupported: false,
    transcript: '',
    interimTranscript: '',
    error: null,
    confidence: 0,
  });

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const isInitialized = useRef(false);
  const isStartingRef = useRef(false);
  const noSpeechRetryCountRef = useRef(0);
  const restartOnEndRef = useRef(false);
  const restartTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Store callbacks in refs so recognition handlers always use the latest
  // versions without needing to reinitialize the SpeechRecognition object.
  const onResultRef = useRef(onResult);
  const onErrorRef = useRef(onError);
  const onStartRef = useRef(onStart);
  const onEndRef = useRef(onEnd);

  useEffect(() => {
    onResultRef.current = onResult;
    onErrorRef.current = onError;
    onStartRef.current = onStart;
    onEndRef.current = onEnd;
  });

  // Check for browser support
  useEffect(() => {
    const checkSupport = () => {
      const supported = isSpeechRecognitionSupported();
      setState((prev) => ({ ...prev, isSupported: supported }));
    };

    checkSupport();

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore abort errors
        }
      }
      if (restartTimeoutRef.current) {
        clearTimeout(restartTimeoutRef.current);
      }
    };
  }, []);

  // Initialize recognition
  const initializeRecognition = useCallback(() => {
    if (isInitialized.current) return;

    const SpeechRecognitionClass = getSpeechRecognition();
    if (!SpeechRecognitionClass) {
      logger.error('SpeechRecognition not supported');
      return;
    }

    try {
      const recognition = new SpeechRecognitionClass();
      recognition.lang = language;
      recognition.continuous = continuous;
      recognition.interimResults = interimResults;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        isStartingRef.current = false;
        setState((prev) => ({ ...prev, isListening: true, error: null }));
        onStartRef.current?.();
      };

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        noSpeechRetryCountRef.current = 0;
        restartOnEndRef.current = false;
        let interimTranscript = '';
        let finalTranscript = '';
        let confidence = 0;

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          if (!result || result.length === 0) continue;

          const alternative = result[0];
          if (!alternative) continue;

          const transcript = alternative.transcript;

          if (result.isFinal) {
            finalTranscript += transcript;
            confidence = Math.max(confidence, alternative.confidence);
          } else {
            interimTranscript += transcript;
          }
        }

        setState((prev) => ({
          ...prev,
          transcript: prev.transcript + finalTranscript,
          interimTranscript,
          confidence,
        }));

        if (finalTranscript) {
          onResultRef.current?.(finalTranscript, true);
        } else if (interimTranscript) {
          onResultRef.current?.(interimTranscript, false);
        }
      };

      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        isStartingRef.current = false;
        const shouldRetryNoSpeech =
          event.error === 'no-speech' && noSpeechRetryCountRef.current < 1;

        if (shouldRetryNoSpeech) {
          noSpeechRetryCountRef.current += 1;
          restartOnEndRef.current = true;
          setState((prev) => ({
            ...prev,
            error: null,
          }));
          return;
        }

        restartOnEndRef.current = false;
        let errorMessage = 'Bilinmeyen bir hata oluştu';

        switch (event.error) {
          case 'no-speech':
            errorMessage = 'Konuşma algılanamadı. Tekrar deneyin.';
            break;
          case 'audio-capture':
            errorMessage = 'Mikrofon bulunamadı veya erişim reddedildi.';
            break;
          case 'not-allowed':
            errorMessage =
              'Mikrofon izni reddedildi. Lütfen tarayıcı ayarlarından mikrofon iznini etkinleştirin.';
            break;
          case 'network':
            errorMessage = 'Ağ hatası. İnternet bağlantınızı kontrol edin.';
            break;
          case 'aborted':
            errorMessage = 'Arama iptal edildi.';
            break;
          case 'language-not-supported':
            errorMessage = 'Türkçe dil desteği mevcut değil.';
            break;
          default:
            errorMessage = `Hata: ${event.error}`;
        }

        setState((prev) => ({
          ...prev,
          isListening: false,
          error: errorMessage,
        }));
        onErrorRef.current?.(errorMessage);
      };

      recognition.onend = () => {
        isStartingRef.current = false;
        const shouldRestart = restartOnEndRef.current;
        restartOnEndRef.current = false;

        setState((prev) => ({
          ...prev,
          isListening: false,
          interimTranscript: '',
        }));
        onEndRef.current?.();

        if (shouldRestart) {
          restartTimeoutRef.current = setTimeout(() => {
            if (!recognitionRef.current || isStartingRef.current) return;

            try {
              isStartingRef.current = true;
              recognitionRef.current.start();
            } catch (error) {
              isStartingRef.current = false;
              logger.error('Failed to restart speech recognition after no-speech:', error);
              setState((prev) => ({
                ...prev,
                error: 'Konuşma algılanamadı. Lütfen tekrar deneyin.',
              }));
            }
          }, 250);
        }
      };

      recognitionRef.current = recognition;
      isInitialized.current = true;
    } catch (error) {
      logger.error('Failed to initialize speech recognition:', error);
      setState((prev) => ({
        ...prev,
        isSupported: false,
        error: 'Ses tanıma başlatılamadı',
      }));
    }
  }, [language, continuous, interimResults]);

  // Start listening
  const startListening = useCallback(() => {
    if (state.isListening || isStartingRef.current) return;

    noSpeechRetryCountRef.current = 0;
    restartOnEndRef.current = false;

    // Reset state first
    setState((prev) => ({
      ...prev,
      transcript: '',
      interimTranscript: '',
      error: null,
    }));

    if (!isInitialized.current) {
      initializeRecognition();
    }

    if (restartTimeoutRef.current) {
      clearTimeout(restartTimeoutRef.current);
      restartTimeoutRef.current = null;
    }

    if (recognitionRef.current) {
      try {
        isStartingRef.current = true;
        recognitionRef.current.start();
      } catch (e) {
        isStartingRef.current = false;
        logger.error('Failed to start speech recognition:', e);
        setState((prev) => ({
          ...prev,
          error: 'Mikrofon başlatılamadı. Lütfen mikrofon iznini kontrol edin.',
          isListening: false,
        }));
      }
    } else {
      isStartingRef.current = false;
      setState((prev) => ({
        ...prev,
        error: 'Tarayıcınız sesli aramayı desteklemiyor.',
        isListening: false,
      }));
    }
  }, [initializeRecognition, state.isListening]);

  // Stop listening
  const stopListening = useCallback(() => {
    restartOnEndRef.current = false;
    noSpeechRetryCountRef.current = 0;

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
    }
    if (restartTimeoutRef.current) {
      clearTimeout(restartTimeoutRef.current);
      restartTimeoutRef.current = null;
    }
  }, []);

  // Toggle listening
  const toggleListening = useCallback(() => {
    if (state.isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [state.isListening, startListening, stopListening]);

  // Reset transcript
  const resetTranscript = useCallback(() => {
    setState((prev) => ({
      ...prev,
      transcript: '',
      interimTranscript: '',
      confidence: 0,
    }));
  }, []);

  return {
    ...state,
    startListening,
    stopListening,
    toggleListening,
    resetTranscript,
    isFinal: !!state.transcript,
  };
}

// Window interface for webkitAudioContext
declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}

// Hook for voice visualization
export function useVoiceVisualization(
  isListening: boolean,
  _audioContextRef?: React.RefObject<AudioContext>,
) {
  const [waveformData, setWaveformData] = useState<number[]>([]);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationRef = useRef<number>();

  useEffect(() => {
    if (!isListening) {
      setWaveformData([]);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      return;
    }

    // Create audio context and analyser
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    const audioContext = new AudioContextClass();
    analyserRef.current = audioContext.createAnalyser();
    analyserRef.current.fftSize = 64;

    // Get microphone stream
    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then((stream) => {
        const source = audioContext.createMediaStreamSource(stream);
        source.connect(analyserRef.current!);

        const bufferLength = analyserRef.current!.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const updateWaveform = () => {
          analyserRef.current!.getByteFrequencyData(dataArray);

          // Create normalized waveform data
          const normalizedData = Array.from(dataArray.slice(0, 12)).map((value) => value / 255);

          setWaveformData(normalizedData);
          animationRef.current = requestAnimationFrame(updateWaveform);
        };

        updateWaveform();
      })
      .catch((err) => {
        console.error('Error accessing microphone:', err);
      });

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      audioContext.close();
    };
  }, [isListening]);

  return waveformData;
}
