import { motion } from "framer-motion";

interface VoiceWaveformProps {
  isListening?: boolean;
  className?: string;
}

export function VoiceWaveform({ isListening = true, className = "" }: VoiceWaveformProps) {
  return (
    <div className={`flex items-center justify-center gap-1 h-8 ${className}`}>
      {[...Array(12)].map((_, i) => (
        <motion.div
          key={i}
          className="w-1 rounded-full"
          style={{
            background: 'linear-gradient(to top, #6b7280, #9ca3af)',
            minHeight: '8px',
          }}
          animate={{
            height: isListening ? [8, 36, 12, 32, 8] : 8,
          }}
          transition={{
            duration: 0.6,
            repeat: Infinity,
            delay: i * 0.07,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

export function GradientVoiceButton({ 
  isListening, 
  onClick, 
  size = "md" 
}: { 
  isListening: boolean; 
  onClick: () => void;
  size?: "sm" | "md" | "lg";
}) {
  const sizeClasses = {
    sm: "p-2",
    md: "p-3",
    lg: "p-4",
  };

  const iconSizes = {
    sm: "h-4 w-4",
    md: "h-5 w-5",
    lg: "h-6 w-6",
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`${sizeClasses[size]} rounded-xl transition-all duration-300 ${
        isListening 
          ? 'bg-red-500 text-white shadow-lg' 
          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
      }`}
    >
      <motion.div
        animate={isListening ? { scale: [1, 1.2, 1] } : { scale: 1 }}
        transition={{ duration: 0.5, repeat: Infinity }}
      >
        <svg 
          className={`${iconSizes[size]}`} 
          fill="none" 
          viewBox="0 0 24 24" 
          stroke="currentColor"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth={2} 
            d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" 
          />
        </svg>
      </motion.div>
      {isListening && (
        <motion.div
          className="absolute inset-0 rounded-xl border-2 border-violet-400"
          animate={{ scale: [1, 1.2, 1], opacity: [1, 0, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      )}
    </motion.button>
  );
}

export function VoiceStatusIndicator({ 
  isListening, 
  transcript 
}: { 
  isListening: boolean; 
  transcript?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: isListening ? 1 : 0, y: isListening ? 0 : -10 }}
      className="absolute top-full left-0 right-0 mt-2 mx-1 p-3 bg-gray-800 rounded-xl text-white text-center"
    >
      <div className="flex items-center justify-center gap-2 mb-1">
        <VoiceWaveform />
        <span className="text-sm font-medium">Dinliyorum...</span>
      </div>
      {transcript && (
        <p className="text-xs opacity-80">{transcript}</p>
      )}
    </motion.div>
  );
}
