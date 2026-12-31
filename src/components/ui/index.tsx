import React, { useState, useEffect, useRef } from 'react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { useToastStore } from '../../store';

// Toast Notifications
export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useToastStore();
  const icons = { success: CheckCircle, error: AlertCircle, info: Info, warning: AlertTriangle };
  const colors = {
    success: 'bg-green-50 border-green-200 text-green-800',
    error: 'bg-red-50 border-red-200 text-red-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
  };

  return (
    <div aria-live="polite" aria-atomic="false" className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 max-w-[calc(100vw-2rem)]">
      {toasts.map(toast => {
        const Icon = icons[toast.type];
        return (
          <div
            key={toast.id}
            role={toast.type === "error" ? "alert" : "status"} className={`flex items-center gap-3 px-4 py-3 rounded-lg border shadow-lg animate-slide-in ${colors[toast.type]}`}
          >
            <Icon size={18} />
            <span className="text-sm font-medium">{toast.message}</span>
            <button type="button" aria-label="Dismiss notification" onClick={() => removeToast(toast.id)} className="ml-2 p-1 hover:opacity-70 focus:outline-none focus-visible:ring-2 focus-visible:ring-current rounded">
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
};

// Modal
export const Modal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}> = ({ isOpen, onClose, title, children, size = 'md' }) => {
  if (!isOpen) return null;
  const sizes = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-2xl', xl: 'max-w-4xl' };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4" onClick={onClose}>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
      <div
        role="dialog" aria-modal="true" aria-label={title} className={`relative bg-white rounded-2xl shadow-2xl w-full ${sizes[size]} max-h-[90vh] overflow-hidden`}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          <button type="button" aria-label="Close dialog" onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
            <X size={20} />
          </button>
        </div>
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">{children}</div>
      </div>
    </div>
  );
};

// Confirm Dialog
export const ConfirmDialog: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
}> = ({ isOpen, onClose, onConfirm, title, message }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
        <p className="text-gray-600 text-sm mb-6">{message}</p>
        <div className="flex gap-3 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};

// Button
export const Button: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  className?: string;
  type?: 'button' | 'submit';
}> = ({ children, onClick, variant = 'primary', size = 'md', disabled, className = '', type = 'button' }) => {
  const variants = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm',
    secondary: 'bg-gray-100 text-gray-700 hover:bg-gray-200',
    danger: 'bg-red-600 text-white hover:bg-red-700',
    ghost: 'text-gray-600 hover:bg-gray-100',
  };
  const sizes = { sm: 'px-3 py-1.5 text-xs', md: 'px-4 py-2 text-sm', lg: 'px-6 py-3 text-base' };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </button>
  );
};

// Badge
export const Badge: React.FC<{
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
}> = ({ children, variant = 'default' }) => {
  const variants = {
    default: 'bg-gray-100 text-gray-700',
    success: 'bg-green-100 text-green-700',
    warning: 'bg-yellow-100 text-yellow-700',
    danger: 'bg-red-100 text-red-700',
    info: 'bg-blue-100 text-blue-700',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant]}`}>
      {children}
    </span>
  );
};

// Card
export const Card: React.FC<{ children: React.ReactNode; className?: string; onClick?: () => void }> = ({
  children,
  className = '',
  onClick,
}) => (
  <div
    onClick={onClick}
    className={`bg-white rounded-xl border border-gray-100 shadow-sm ${
      onClick ? 'cursor-pointer hover:shadow-md transition-shadow' : ''
    } ${className}`}
  >
    {children}
  </div>
);

// Skeleton Loader
export const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`animate-pulse bg-gray-200 rounded ${className}`} />
);

// Empty State
export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
    <div className="w-16 h-16 flex items-center justify-center rounded-full bg-gray-100 text-gray-400 mb-4">{icon}</div>
    <h3 className="text-lg font-semibold text-gray-900 mb-1">{title}</h3>
    <p className="text-sm text-gray-500 mb-4 max-w-sm">{description}</p>
    {action}
  </div>
);

// Search Input
export const SearchInput: React.FC<{
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}> = ({ value, onChange, placeholder = 'Search...' }) => (
  <div className="relative">
    <input
      type="text"
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
    />
    <svg
      className="absolute left-3 top-2.5 w-4 h-4 text-gray-400"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  </div>
);

// Select
export const Select: React.FC<{
  value: string;
  onChange: (val: string) => void;
  options: { value: string; label: string }[];
  className?: string;
}> = ({ value, onChange, options, className = '' }) => (
  <select
    value={value}
    onChange={e => onChange(e.target.value)}
    aria-label="Select option" className={`px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white min-w-0 ${className}`}
  >
    {options.map(opt => (
      <option key={opt.value} value={opt.value}>
        {opt.label}
      </option>
    ))}
  </select>
);

// Audio Player
export const AudioPlayer: React.FC<{ src: string; duration?: number }> = ({ src, duration = 0 }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalDuration, setTotalDuration] = useState(duration);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [hasError, setHasError] = useState(false);

  const [waveform, setWaveform] = useState<number[]>([]);
  const [waveformLoading, setWaveformLoading] = useState(true);

  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    setTotalDuration(duration);
    setCurrentTime(0);
    setIsPlaying(false);
    setHasError(false);
  }, [src, duration]);

  useEffect(() => {
    let cancelled = false;
    let audioContext: AudioContext | null = null;

    const generateWaveform = async () => {
      setWaveform([]);
      setWaveformLoading(true);

      try {
        const response = await fetch(src);

        if (!response.ok) {
          throw new Error('Unable to load audio');
        }

        const audioData = await response.arrayBuffer();

        audioContext = new AudioContext();

        const decodedAudio = await audioContext.decodeAudioData(
          audioData.slice(0)
        );

        const channelData = decodedAudio.getChannelData(0);

        const barCount = 64;
        const samplesPerBar = Math.max(
          1,
          Math.floor(channelData.length / barCount)
        );

        const peaks: number[] = [];

        for (let bar = 0; bar < barCount; bar++) {
          const start = bar * samplesPerBar;
          const end = Math.min(
            start + samplesPerBar,
            channelData.length
          );

          let peak = 0;

          for (let i = start; i < end; i++) {
            peak = Math.max(peak, Math.abs(channelData[i]));
          }

          peaks.push(peak);
        }

        if (!cancelled) {
          setWaveform(peaks);
        }
      } catch (error) {
        if (!cancelled) {
          setWaveform([]);
        }
      } finally {
        if (!cancelled) {
          setWaveformLoading(false);
        }

        if (audioContext && audioContext.state !== 'closed') {
          await audioContext.close();
        }
      }
    };

    if (src) {
      generateWaveform();
    }

    return () => {
      cancelled = true;
    };
  }, [src]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTime = () => setCurrentTime(audio.currentTime || 0);
    const handleLoaded = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setTotalDuration(Math.round(audio.duration));
      }
    };
    const handleEnd = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };
    const handlePause = () => setIsPlaying(false);
    const handlePlay = () => {
      setIsPlaying(true);
      document.querySelectorAll('audio').forEach(el => {
        if (el !== audio && !el.paused) el.pause();
      });
    };
    const handleError = () => {
      setHasError(true);
      setIsPlaying(false);
    };

    audio.addEventListener('timeupdate', handleTime);
    audio.addEventListener('loadedmetadata', handleLoaded);
    audio.addEventListener('ended', handleEnd);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('timeupdate', handleTime);
      audio.removeEventListener('loadedmetadata', handleLoaded);
      audio.removeEventListener('ended', handleEnd);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('error', handleError);
    };
  }, [src]);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio || !src) return;
    setHasError(false);
    if (isPlaying) {
      audio.pause();
    } else {
      try {
        audio.playbackRate = playbackRate;
        await audio.play();
      } catch {
        setHasError(true);
      }
    }
  };

  const formatTime = (t: number) => {
    const safe = Number.isFinite(t) && t > 0 ? Math.floor(t) : 0;
    return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
  };

  if (!src || hasError) {
    return (
      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg text-xs text-gray-500">
        <span>{hasError ? 'Unable to play audio recording.' : 'No audio attached.'}</span>
      </div>
    );
  }

  const effectiveDuration = totalDuration > 0 ? totalDuration : 1;

  return (
    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
      <audio ref={audioRef} src={src} preload="metadata" />
      <button
        type="button"
        onClick={togglePlay}
        aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
        className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 transition-colors shrink-0"
      >
        {isPlaying ? (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
          </svg>
        ) : (
          <svg className="w-4 h-4 ml-0.5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" />
          </svg>
        )}
      </button>
      <div className="flex-1">
        <div
          role="slider"
          aria-label="Audio playback position"
          aria-valuemin={0}
          aria-valuemax={effectiveDuration}
          aria-valuenow={currentTime}
          aria-valuetext={`${formatTime(currentTime)} of ${formatTime(totalDuration)}`}
          tabIndex={0}
          className="flex items-center gap-[3px] h-10 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded"
          onClick={e => {
            const rect = e.currentTarget.getBoundingClientRect();
            const pct = Math.min(
              1,
              Math.max(0, (e.clientX - rect.left) / rect.width)
            );
            const targetTime = pct * effectiveDuration;
            if (audioRef.current) {
              audioRef.current.currentTime = targetTime;
            }
            setCurrentTime(targetTime);
          }}
          onKeyDown={e => {
            const audio = audioRef.current;
            if (!audio) return;

            let targetTime = audio.currentTime;

            if (e.key === 'ArrowRight') {
              targetTime += 5;
            } else if (e.key === 'ArrowLeft') {
              targetTime -= 5;
            } else if (e.key === 'Home') {
              targetTime = 0;
            } else if (e.key === 'End') {
              targetTime = effectiveDuration;
            } else {
              return;
            }

            e.preventDefault();

            targetTime = Math.max(
              0,
              Math.min(effectiveDuration, targetTime)
            );

            audio.currentTime = targetTime;
            setCurrentTime(targetTime);
          }}
        >
          {waveformLoading ? (
            <div className="w-full h-1.5 bg-gray-200 rounded-full animate-pulse" />
          ) : waveform.length > 0 ? (
            waveform.map((peak, index) => {
              const progress = currentTime / effectiveDuration;
              const barProgress = index / waveform.length;
              const isPlayed = barProgress <= progress;

              return (
                <div
                  key={index}
                  className={`flex-1 rounded-full transition-colors ${
                    isPlayed ? 'bg-indigo-600' : 'bg-indigo-200'
                  }`}
                  style={{
                    height: `${Math.max(15, peak * 100)}%`,
                    minHeight: '4px',
                  }}
                />
              );
            })
          ) : (
            <input
              type="range"
              min={0}
              max={effectiveDuration}
              step={0.1}
              value={currentTime}
              aria-label="Audio playback position"
              onChange={e => {
                const targetTime = Number(e.target.value);
                if (audioRef.current) {
                  audioRef.current.currentTime = targetTime;
                }
                setCurrentTime(targetTime);
              }}
              className="w-full accent-indigo-600"
            />
          )}
        </div>
        <div className="flex justify-between items-center mt-1">
          <span className="text-xs text-gray-500">{formatTime(currentTime)}</span>
          <select
            aria-label="Playback speed"
            value={playbackRate}
            onChange={e => {
              const rate = Number(e.target.value);
              setPlaybackRate(rate);
              if (audioRef.current) audioRef.current.playbackRate = rate;
            }}
            className="text-xs text-gray-500 bg-transparent border-none focus:outline-none cursor-pointer"
          >
            <option value={0.75}>0.75x</option>
            <option value={1}>1x</option>
            <option value={1.25}>1.25x</option>
            <option value={1.5}>1.5x</option>
            <option value={2}>2x</option>
          </select>
          <span className="text-xs text-gray-500">{formatTime(totalDuration)}</span>
        </div>
      </div>
    </div>
  );
};

// Read Aloud - Browser Native Text-to-Speech
export const ReadAloudButton: React.FC<{
  text: string;
  lang?: string;
}> = ({ text, lang }) => {
  const [isSpeaking, setIsSpeaking] = useState(false);

  const cleanText = text.trim();
  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const handleReadAloud = () => {
    if (!isSupported || !cleanText) return;

    // Stop the current speech if already speaking
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    // Stop any previous announcement
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(cleanText);

    if (lang) {
      utterance.lang = lang;
    }

    utterance.rate = 0.9;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  return (
    <button
      type="button"
      onClick={handleReadAloud}
      disabled={!cleanText || !isSupported}
      aria-pressed={isSpeaking}
      className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
    >
      <span aria-hidden="true">{isSpeaking ? '■' : '▶'}</span>
      {isSpeaking ? 'Stop Reading' : 'Read Aloud'}
    </button>
  );
};

// Voice Recorder
export type RecorderState = 'idle' | 'recording' | 'paused' | 'stopped' | 'accepted';

export interface VoiceRecorderProps {
  onRecordingComplete: (blob: Blob, duration: number) => void;
  onStateChange?: (state: RecorderState) => void;
  onClearAccepted?: () => void;
  hasExistingAudio?: boolean;
  maxDurationSec?: number;
}

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({
  onRecordingComplete,
  onStateChange,
  onClearAccepted,
  hasExistingAudio = false,
  maxDurationSec = 180,
}) => {
  const [state, setState] = useState<RecorderState>('idle');
  const [duration, setDuration] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const intervalRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const accumulatedMsRef = useRef<number>(0);
  const cancelledRef = useRef<boolean>(false);

  const transition = (next: RecorderState) => {
    setState(next);
    onStateChange?.(next);
  };

  const clearTimer = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const stopStream = () => {
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;
  };

  const revokePreview = () => {
    setPreviewUrl(prev => {
      if (prev) URL.revokeObjectURL(prev);
      return '';
    });
  };

  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      clearTimer();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // Ignore stop errors during unmount
        }
      }
      stopStream();
      revokePreview();
    };
  }, []);

  const startTimer = () => {
    clearTimer();
    startTimeRef.current = Date.now();
    intervalRef.current = window.setInterval(() => {
      const elapsedSec = Math.floor((accumulatedMsRef.current + (Date.now() - startTimeRef.current)) / 1000);
      setDuration(elapsedSec);
      if (elapsedSec >= maxDurationSec) {
        stopRecording();
      }
    }, 250);
  };

  const startRecording = async () => {
    setErrorMsg('');
    revokePreview();
    setRecordedBlob(null);
    accumulatedMsRef.current = 0;
    setDuration(0);
    cancelledRef.current = false;

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setErrorMsg('Voice recording is not supported in this browser.');
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : undefined;

      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = e => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onerror = () => {
        clearTimer();
        stopStream();
        setErrorMsg('Recording was interrupted by an audio device error. Please try again.');
        transition('idle');
      };

      recorder.onstop = () => {
        clearTimer();
        stopStream();
        if (cancelledRef.current) return;

        const finalSec = Math.max(1, Math.round(accumulatedMsRef.current / 1000));
        const blob = new Blob(chunksRef.current, { type: mimeType || 'audio/webm' });

        if (blob.size < 256) {
          setErrorMsg('Recording was empty or too short. Please speak clearly and record again.');
          setRecordedBlob(null);
          transition('idle');
          return;
        }

        setDuration(finalSec);
        setRecordedBlob(blob);
        setPreviewUrl(URL.createObjectURL(blob));
        transition('stopped');
      };

      recorder.start(250);
      transition('recording');
      startTimer();
    } catch (err: any) {
      stopStream();
      transition('idle');
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setErrorMsg('Microphone permission denied. Allow microphone access in your browser settings and try again.');
      } else if (err?.name === 'NotFoundError') {
        setErrorMsg('No microphone detected. Connect a microphone and try again.');
      } else {
        setErrorMsg('Unable to start recording. Please check your microphone and try again.');
      }
    }
  };

  const pauseRecording = () => {
    if (!mediaRecorderRef.current || mediaRecorderRef.current.state !== 'recording') return;
    mediaRecorderRef.current.pause();
    accumulatedMsRef.current += Date.now() - startTimeRef.current;
    clearTimer();
    transition('paused');
  };

  const resumeRecording = () => {
    if (!mediaRecorderRef.current || mediaRecorderRef.current.state !== 'paused') return;
    mediaRecorderRef.current.resume();
    transition('recording');
    startTimer();
  };

  const stopRecording = () => {
    clearTimer();
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      if (mediaRecorderRef.current.state === 'recording') {
        accumulatedMsRef.current += Date.now() - startTimeRef.current;
      }
      mediaRecorderRef.current.stop();
    } else {
      stopStream();
      transition('idle');
    }
  };

  const handleReRecord = () => {
    revokePreview();
    setRecordedBlob(null);
    setDuration(0);
    setErrorMsg('');
    onClearAccepted?.();
    transition('idle');
  };

  const handleUseRecording = () => {
    if (!recordedBlob || recordedBlob.size === 0) {
      setErrorMsg('No valid recording available. Please record again.');
      transition('idle');
      return;
    }
    transition('accepted');
    onRecordingComplete(recordedBlob, duration);
  };

  const formatDuration = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-700">
          {hasExistingAudio && state === 'idle' ? 'Replace Voice Recording (Optional)' : 'Voice Recording'}
        </span>
        {(state === 'recording' || state === 'paused') && (
          <span className="flex items-center gap-1.5 text-sm font-medium text-red-600" aria-live="polite">
            <span className={`w-2 h-2 rounded-full bg-red-500 ${state === 'paused' ? '' : 'animate-pulse'}`} />
            {state === 'paused' ? 'Paused · ' : 'Recording · '}
            {formatDuration(duration)} / {formatDuration(maxDurationSec)}
          </span>
        )}
        {state === 'stopped' && (
          <span className="text-xs font-medium text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
            Preview &amp; confirm below
          </span>
        )}
        {state === 'accepted' && (
          <span className="text-xs font-medium text-green-700 bg-green-100 px-2 py-0.5 rounded-full">
            Attached &amp; Ready
          </span>
        )}
      </div>

      {errorMsg && (
        <div role="alert" className="p-2.5 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
          {errorMsg}
        </div>
      )}

      {state === 'idle' && (
        <button
          type="button"
          onClick={startRecording}
          className="w-full py-3 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
            <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
          </svg>
          {hasExistingAudio ? 'Record Replacement Audio' : 'Start Recording'}
        </button>
      )}

      {(state === 'recording' || state === 'paused') && (
        <div className="flex items-center gap-3">
          {state === 'paused' ? (
            <button
              type="button"
              onClick={resumeRecording}
              className="flex-1 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
            >
              Resume
            </button>
          ) : (
            <button
              type="button"
              onClick={pauseRecording}
              className="flex-1 py-3 bg-yellow-600 text-white rounded-lg font-medium hover:bg-yellow-700 transition-colors"
            >
              Pause
            </button>
          )}
          <button
            type="button"
            onClick={stopRecording}
            className="flex-1 py-3 bg-gray-800 text-white rounded-lg font-medium hover:bg-gray-900 transition-colors"
          >
            Stop
          </button>
        </div>
      )}

      {(state === 'stopped' || state === 'accepted') && recordedBlob && (
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200">
            <div className="flex items-center gap-3">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                  state === 'accepted' ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600'
                }`}
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {state === 'accepted' ? 'Voice recording accepted' : 'Recording complete — listen before accepting'}
                </p>
                <p className="text-xs text-gray-500">{formatDuration(duration)} • WebM/Opus</p>
              </div>
            </div>
          </div>

          {previewUrl && <AudioPlayer src={previewUrl} duration={duration} />}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleReRecord}
              className="flex-1 py-2 text-sm bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Re-record
            </button>
            {state === 'stopped' && (
              <button
                type="button"
                onClick={handleUseRecording}
                className="flex-1 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
              >
                Use Recording
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Pagination
export const Pagination: React.FC<{
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}> = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  const visiblePages = pages.filter(p => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1);

  return (
    <div className="flex flex-wrap items-center justify-center gap-1 mt-4 px-2" aria-label="Pagination">
      <button
        type="button"
        aria-label="Go to previous page"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="px-3 py-1.5 text-sm rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Prev
      </button>
      {visiblePages.map((p, i) => (
        <React.Fragment key={p}>
          {i > 0 && p - visiblePages[i - 1] > 1 && <span className="px-1 text-gray-400">...</span>}
          <button
            type="button"
            aria-label={`Go to page ${p}`}
            aria-current={p === currentPage ? 'page' : undefined}
            onClick={() => onPageChange(p)}
            className={`px-3 py-1.5 text-sm rounded-lg ${
              p === currentPage ? 'bg-indigo-600 text-white' : 'hover:bg-gray-100'
            }`}
          >
            {p}
          </button>
        </React.Fragment>
      ))}
      <button
        type="button"
        aria-label="Go to next page"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="px-3 py-1.5 text-sm rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Next
      </button>
    </div>
  );
};

// Stat Card
export const StatCard: React.FC<{
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: string;
  color?: string;
}> = ({ title, value, icon, trend, color = 'indigo' }) => {
  const colors: Record<string, string> = {
    indigo: 'bg-indigo-50 text-indigo-600',
    green: 'bg-green-50 text-green-600',
    yellow: 'bg-yellow-50 text-yellow-600',
    blue: 'bg-blue-50 text-blue-600',
    red: 'bg-red-50 text-red-600',
  };
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 font-medium">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {trend && <p className="text-xs text-green-600 mt-1">{trend}</p>}
        </div>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${colors[color]}`}>{icon}</div>
      </div>
    </Card>
  );
};

