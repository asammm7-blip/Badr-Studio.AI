import React, { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';
import { Model, LlamaOptions, Attachment } from '../types';
import { normalizeArabicStreamText } from '../utils/arabicText';
import { LanguageCode, translationDict } from '../utils/translations';

// AI State interface matching exactly
interface AIState {
  isGenerating: boolean;
  currentResponse: string;
  currentModel: Model | null;
  isModelLoaded: boolean;
  error: string | null;
}

// Context functions matching exactly
interface AIContextValue extends AIState {
  sendMessage: (text: string, attachments?: Attachment[], history?: Array<{ role: string; text: string }>) => void;
  stopGeneration: () => void;
  configureModel: (model: Model, options: LlamaOptions, lang: string) => void;
  resetSession: () => void;
  clearResponse: () => void;
  addResponseChunk: (chunk: string) => void;
  onResponseChunk: (callback: (chunk: string) => void) => () => void;
  onGenerationComplete: (callback: () => void) => () => void;
  onError: (callback: (error: string) => void) => () => void;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string) => string;
}

const AIContext = createContext<AIContextValue | null>(null);

export const useAI = () => {
  const context = useContext(AIContext);
  if (!context) {
    throw new Error('useAI must be used within AIProvider');
  }
  return context;
};

interface AIProviderProps {
  children: ReactNode;
}

export const AIProvider: React.FC<AIProviderProps> = ({ children }) => {
  const [state, setState] = useState<AIState>({
    isGenerating: false,
    currentResponse: '',
    currentModel: null,
    isModelLoaded: false,
    error: null,
  });

  const [language, setLanguageState] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem('badr-language');
    return (saved === 'en' || saved === 'tr' || saved === 'fa' || saved === 'ar') ? (saved as LanguageCode) : 'ar';
  });

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    localStorage.setItem('badr-language', lang);
  };

  const t = (key: string): string => {
    const dict = translationDict[language] || translationDict['ar'];
    return dict[key] || translationDict['ar'][key] || key;
  };

  // Listener collections
  const chunkCallbacks = useRef<Set<(chunk: string) => void>>(new Set());
  const completeCallbacks = useRef<Set<() => void>>(new Set());
  const errorCallbacks = useRef<Set<(error: string) => void>>(new Set());

  // Generation controls
  const isGeneratingRef = useRef(false);
  const responseBufferRef = useRef('');
  const abortControllerRef = useRef<AbortController | null>(null);

  // Model selection options and default values
  const llamaOptionsRef = useRef<LlamaOptions>({
    systemPrompt: 'أنت مساعد ذكاء اصطناعي ودود ومفيد للغاية ومطور بواسطة Badr.Ai لتلبي الطلبات باللغتين العربية والإنجليزية بدقة متناهية.',
    temp: 0.7,
    topK: 40,
    topP: 0.9,
    repeatPenalty: 1.1,
    nPredict: 1024,
    threads: 4,
    contextSize: 8192,
  });

  // Notifiers
  const notifyChunk = (chunk: string) => {
    chunkCallbacks.current.forEach(callback => {
      try { callback(chunk); } catch (e) { console.error(e); }
    });
  };

  const notifyComplete = () => {
    completeCallbacks.current.forEach(callback => {
      try { callback(); } catch (e) { console.error(e); }
    });
  };

  const notifyError = (error: string) => {
    errorCallbacks.current.forEach(callback => {
      try { callback(error); } catch (e) { console.error(e); }
    });
  };

  // Configure model
  const configureModel = (model: Model, options: LlamaOptions, lang: string) => {
    llamaOptionsRef.current = { ...llamaOptionsRef.current, ...options };
    setState(prev => ({
      ...prev,
      currentModel: model,
      isModelLoaded: true,
      error: null,
    }));
  };

  const resetSession = () => {
    stopGeneration();
    clearResponse();
    setState(prev => ({
      ...prev,
      isGenerating: false,
      error: null,
    }));
  };

  const stopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    isGeneratingRef.current = false;
    setState(prev => ({
      ...prev,
      isGenerating: false,
    }));
    notifyComplete();
  };

  const clearResponse = () => {
    responseBufferRef.current = '';
    setState(prev => ({
      ...prev,
      currentResponse: '',
    }));
  };

  const addResponseChunk = (chunk: string) => {
    responseBufferRef.current += chunk;
    const normalized = normalizeArabicStreamText(responseBufferRef.current);
    setState(prev => ({
      ...prev,
      currentResponse: normalized,
    }));
    notifyChunk(chunk);
  };

  // Send Message using modern fetch SSE stream API (compatible with server.ts)
  const sendMessage = async (
    text: string,
    attachments?: Attachment[],
    history?: Array<{ role: string; text: string }>
  ) => {
    // 1. Clean previous state
    stopGeneration();
    responseBufferRef.current = '';
    isGeneratingRef.current = true;
    setState(prev => ({
      ...prev,
      currentResponse: '',
      isGenerating: true,
      error: null,
    }));

    const controller = new AbortController();
    abortControllerRef.current = controller;

    // Default options
    const opts = llamaOptionsRef.current;
    
    // Construct full messages list for the conversation
    const historyList = history || [];
    const messagesToSend = [
      ...historyList.map(h => ({
        role: h.role,
        text: h.text,
        attachments: []
      })),
      {
        role: 'user',
        text: text,
        attachments: attachments || []
      }
    ];

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          modelId: state.currentModel?.id || 'badr-flash',
          messages: messagesToSend,
          options: opts
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`خطأ في الخادم: رمز الحالة ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('لا يمكن قراءة دفق استجابة الخادم.');
      }

      const decoder = new TextDecoder('utf-8');
      let leftover = '';

      while (isGeneratingRef.current) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunkString = decoder.decode(value, { stream: true });
        const lines = (leftover + chunkString).split('\n');
        
        // Keep the last incomplete block
        leftover = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) continue;

          if (trimmed.startsWith('data: ')) {
            const jsonPart = trimmed.slice(6).trim();
            if (jsonPart === '[DONE]') {
              isGeneratingRef.current = false;
              break;
            }

            try {
              const data = JSON.parse(jsonPart);
              if (data.error) {
                throw new Error(data.error);
              }

              if (data.chunk !== undefined) {
                responseBufferRef.current += data.chunk;
                
                // Keep the raw and normalized in state
                const cleanedText = normalizeArabicStreamText(responseBufferRef.current);
                
                setState(prev => ({
                  ...prev,
                  currentResponse: cleanedText,
                }));
                
                notifyChunk(data.chunk);
              }
            } catch (err) {
              // Ignore parse errors on incomplete lines, unless it is a fatal error
              console.warn('JSON parsing err in stream:', err, jsonPart);
            }
          }
        }
      }

      // Finalize normal stream end
      isGeneratingRef.current = false;
      setState(prev => ({
        ...prev,
        isGenerating: false,
      }));
      notifyComplete();

    } catch (err: any) {
      if (err.name === 'AbortError') {
        // Suppress user-triggered stopgeneration warnings
        return;
      }
      console.error('Chat error:', err);
      isGeneratingRef.current = false;
      setState(prev => ({
        ...prev,
        isGenerating: false,
        error: err.message || 'حدث خطأ غير متوقع أثناء توليد الرد.',
      }));
      notifyError(err.message || 'حدث خطأ غير متوقع أثناء توليد الرد.');
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
    }
  };

  // Dynamic registers
  const onResponseChunk = (callback: (chunk: string) => void): (() => void) => {
    chunkCallbacks.current.add(callback);
    return () => {
      chunkCallbacks.current.delete(callback);
    };
  };

  const onGenerationComplete = (callback: () => void): (() => void) => {
    completeCallbacks.current.add(callback);
    return () => {
      completeCallbacks.current.delete(callback);
    };
  };

  const onError = (callback: (error: string) => void): (() => void) => {
    errorCallbacks.current.add(callback);
    return () => {
      errorCallbacks.current.delete(callback);
    };
  };

  const value: AIContextValue = {
    ...state,
    sendMessage,
    stopGeneration,
    configureModel,
    resetSession,
    clearResponse,
    addResponseChunk,
    onResponseChunk,
    onGenerationComplete,
    onError,
    language,
    setLanguage,
    t,
  };

  return <AIContext.Provider value={value}>{children}</AIContext.Provider>;
};
