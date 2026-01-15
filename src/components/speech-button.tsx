'use client';

import { useState, useEffect, useCallback } from 'react';
import { Mic, MicOff, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface SpeechButtonProps {
  onTranscript: (text: string) => void;
  disabled?: boolean;
}

export function SpeechButton({ onTranscript, disabled }: SpeechButtonProps) {
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognitionInstance = new SpeechRecognition();
      recognitionInstance.continuous = false;
      recognitionInstance.interimResults = false;
      recognitionInstance.lang = 'en-US';

      recognitionInstance.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          onTranscript(transcript.trim());
        }
      };

      recognitionInstance.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          toast.error('Microphone access denied');
        } else {
          toast.error('Speech recognition failed');
        }
      };

      recognitionInstance.onend = () => {
        setIsListening(false);
      };

      setRecognition(recognitionInstance);
    }
  }, [onTranscript]);

  const toggleListening = useCallback(() => {
    if (!recognition) {
      toast.error('Speech recognition not supported in this browser');
      return;
    }

    if (isListening) {
      recognition.stop();
    } else {
      try {
        recognition.start();
        setIsListening(true);
        toast.info('Listening...');
      } catch (err) {
        console.error('Failed to start recognition', err);
        recognition.stop();
        setIsListening(false);
      }
    }
  }, [recognition, isListening]);

  if (!recognition && typeof window !== 'undefined') {
    return null;
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleListening}
      disabled={disabled}
      className={`rounded-full transition-all ${
        isListening 
          ? 'text-primary bg-primary/10 animate-pulse' 
          : 'text-muted-foreground hover:text-foreground'
      }`}
      title={isListening ? 'Stop listening' : 'Start voice input'}
    >
      {isListening ? (
        <Mic className="w-4 h-4" />
      ) : (
        <MicOff className="w-4 h-4 opacity-50" />
      )}
    </Button>
  );
}
