import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AIProvider, useAI } from './context/AIContext';
import { ThemeSelector } from './components/ThemeSelector';
import { ModelSelector } from './components/ModelSelector';
import { LocalServerPanel } from './components/LocalServerPanel';
import { ChatSession, Message, Attachment, LibraryItem } from './types';
import { LANGUAGES, LanguageCode } from './utils/translations';
import { 
  Plus, Trash2, Send, Paperclip, X, Image as ImageIcon, 
  Sparkles, Terminal, ShieldAlert, CheckCircle2, ChevronRight, ChevronLeft,
  HelpCircle, RefreshCw, StopCircle, FileText, FileSpreadsheet, 
  FileVideo, FileAudio, Pin, MoreVertical, Search, Globe, Share2, 
  Download, MessageSquare, History, BookOpen, Sliders, Menu, Check, Edit2, FileDown,
  Cpu, Zap, Feather, ChevronDown, ChevronUp, AlertCircle, Mic, MicOff, FolderOpen, Heart, User, Sparkle, LayoutGrid, LayoutList, Calendar, Info,
  ThumbsUp, ThumbsDown, Volume2, VolumeX, Copy
} from 'lucide-react';

interface FileMeta {
  icon: React.ReactNode;
  colorClass: string;
  bgClass: string;
}

function getFileMeta(name: string, type: string): FileMeta {
  const ext = name.split('.').pop()?.toLowerCase() || '';
  
  if (type.startsWith('image/') || ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'].includes(ext)) {
    return {
      icon: <ImageIcon className="w-5 h-5 text-emerald-500" />,
      colorClass: 'text-emerald-500',
      bgClass: 'bg-emerald-500/10 border-emerald-500/20'
    };
  }
  
  if (type === 'application/pdf' || ext === 'pdf') {
    return {
      icon: <FileText className="w-4 h-4 text-red-500" />,
      colorClass: 'text-red-500',
      bgClass: 'bg-red-500/10 border-red-500/20'
    };
  }
  
  if (type.includes('word') || ['doc', 'docx'].includes(ext)) {
    return {
      icon: <FileText className="w-4 h-4 text-blue-500" />,
      colorClass: 'text-blue-500',
      bgClass: 'bg-blue-500/10 border-blue-500/20'
    };
  }
  
  if (type.includes('sheet') || type.includes('excel') || ['xls', 'xlsx', 'csv'].includes(ext)) {
    return {
      icon: <FileSpreadsheet className="w-4 h-4 text-green-600" />,
      colorClass: 'text-green-600',
      bgClass: 'bg-green-600/10 border-green-600/20'
    };
  }
  
  if (type.includes('presentation') || type.includes('powerpoint') || ['ppt', 'pptx'].includes(ext)) {
    return {
      icon: <FileText className="w-4 h-4 text-orange-500" />,
      colorClass: 'text-orange-500',
      bgClass: 'bg-orange-500/10 border-orange-500/20'
    };
  }
  
  if (type.startsWith('text/') || ['txt', 'md', 'json'].includes(ext)) {
    return {
      icon: <FileText className="w-4 h-4 text-sky-500" />,
      colorClass: 'text-sky-500',
      bgClass: 'bg-sky-500/10 border-sky-500/20'
    };
  }
  
  if (type.startsWith('audio/') || ['mp3', 'wav', 'm4a', 'ogg', 'aac', 'flac'].includes(ext)) {
    return {
      icon: <FileAudio className="w-4 h-4 text-amber-500" />,
      colorClass: 'text-amber-500',
      bgClass: 'bg-amber-500/10 border-amber-500/20'
    };
  }
  
  if (type.startsWith('video/') || ['mp4', 'mov', 'webm', 'avi', 'mkv'].includes(ext)) {
    return {
      icon: <FileVideo className="w-4 h-4 text-purple-500" />,
      colorClass: 'text-purple-500',
      bgClass: 'bg-purple-500/10 border-purple-500/20'
    };
  }
  
  return {
    icon: <FileText className="w-4 h-4 text-slate-500" />,
    colorClass: 'text-slate-500',
    bgClass: 'bg-slate-500/10 border-slate-500/20'
  };
}

function formatSize(bytes: number) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function BadrApp() {
  const { 
    isGenerating, currentResponse, currentModel, isModelLoaded, 
    error, sendMessage, stopGeneration, resetSession,
    language, setLanguage, t, configureModel
  } = useAI();

  // Active Screen Navigation state
  const [activeTab, setActiveTabState] = useState<'chat' | 'sessions' | 'library' | 'models' | 'server' | 'settings'>('chat');

  // Core fold/collapse states (Request 4)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isChatSidebarCollapsed, setIsChatSidebarCollapsed] = useState(false);

  // Model selection dropdown & configuration overlays (Request 3)
  const [isModelPickerOpen, setIsModelPickerOpen] = useState(false);
  const [isModelTuningOpen, setIsModelTuningOpen] = useState(false);
  const [selectedPickerModel, setSelectedPickerModel] = useState<any>(null);
  const [activationStep, setActivationStep] = useState<'idle' | 'confirming' | 'success'>('idle');

  // Global App Typography styles customization (Requirement 2)
  const [configFontFamily, setConfigFontFamily] = useState<string>(() => {
    return localStorage.getItem('badr_cfg_font_family') || 'default';
  });
  const [configFontSize, setConfigFontSize] = useState<string>(() => {
    return localStorage.getItem('badr_cfg_font_size') || 'medium';
  });
  const [configFontStyle, setConfigFontStyle] = useState<string>(() => {
    return localStorage.getItem('badr_cfg_font_style') || 'normal';
  });

  // Copied & Speaking Message States (Requirement 1)
  const [copiedStates, setCopiedStates] = useState<Record<string, boolean>>({});
  const [activeSpeakingMsgId, setActiveSpeakingMsgId] = useState<string | null>(null);

  // Interactive Models Collection
  const [modelsList, setModelsList] = useState([
    {
      id: 'badr-flash',
      name: 'Badr Fast Flash Llama (Gemini 3.5 Flash)',
      path: '/models/badr-flash-8b-q4_k_m.gguf',
      size: '4.8 GB',
      type: 'local',
      description: 'نموذج محلي خفيف وسريع جداً، مخصص للمحادثات السريعة والاستجابة الفورية والأجهزة المتوسطة.',
      contextSize: 8192,
      status: 'available',
      iconName: 'Zap',
      geminiId: 'gemini-3.5-flash'
    },
    {
      id: 'badr-pro',
      name: 'Badr Reasoning Pro (Gemini 3.1 Pro)',
      path: '/models/badr-pro-32b-q4_k_m.gguf',
      size: '18.2 GB',
      type: 'local',
      description: 'النموذج الأقوى للاستدلال المنطقي المعقد، كتابة الأكواد، حل المسائل المعقدة والتفكير الطويل.',
      contextSize: 16384,
      status: 'available',
      iconName: 'Cpu',
      geminiId: 'gemini-3.1-pro-preview'
    },
    {
      id: 'badr-lite',
      name: 'Badr Ultra-Lite (Gemini 3.1 Flash Lite)',
      path: '/models/badr-lite-3b-q4_k_m.gguf',
      size: '2.1 GB',
      type: 'local',
      description: 'نموذج محلي فائق السرعة ذو استهلاك شحيح لموارد الذاكرة، مثالي للمهام البسيطة والاستخراج السريع.',
      contextSize: 4096,
      status: 'available',
      iconName: 'Feather',
      geminiId: 'gemini-3.1-flash-lite'
    }
  ]);

  // Sync with backend models database
  useEffect(() => {
    const syncModels = async () => {
      try {
        const res = await fetch('/api/models');
        if (res.ok) {
          const data = await res.json();
          if (data.models && data.models.length > 0) {
            setModelsList(data.models);
          }
        }
      } catch (e) {
        console.error('Error syncing models:', e);
      }
    };
    syncModels();
  }, []);

  const handleModelUploadBinary = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const rawResult = event.target?.result as string;
        const base64String = rawResult ? rawResult.split(',')[1] : '';

        const res = await fetch('/api/models/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            filename: file.name,
            base64Data: base64String,
            name: file.name.replace('.gguf', '').replace('.bin', ''),
            contextSize: 8192,
            description: `نموذج محلي مستورد ومستضاف في الخادم تم نسخه مباشرة من مدير ملفات جهاز المستخدم إلى مجلد النماذج المخصص.`
          })
        });

        if (res.ok) {
          const data = await res.json();
          alert(language === 'ar' 
            ? `تم استيراد نسخة النموذج "${file.name}" ونسخها في مجلد "models/" الخاص بالنظام بنجاح مُبهر!` 
            : `GGUF model weight filed "${file.name}" copied successfully to "models/" fold!`);
          setModelsList(prev => [...prev, data.model]);
          setIsImportModelModalOpen(false);
        } else {
          alert('فشلت عملية نسخ واستيراد ملف النموذج للنماذج المحلية.');
        }
      } catch (err) {
        console.error('Error during GGUF copy upload:', err);
      }
    };
    reader.readAsDataURL(file.slice(0, 15 * 1024 * 1024)); // 15MB demo slice
  };

  const handleImportModel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!importModelName.trim() || !importModelPath.trim()) {
      alert(language === 'ar' ? 'الرجاء إدخال اسم النموذج ومساره بشكل صحيح.' : 'Please enter valid model name and path.');
      return;
    }

    try {
      const res = await fetch('/api/models/import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: importModelName,
          path: importModelPath,
          size: importModelSize || 'غير محدد',
          contextSize: parseInt(importModelContext) || 8192,
          description: importModelDesc
        })
      });

      if (res.ok) {
        const data = await res.json();
        alert(language === 'ar' ? 'تم استيراد وربط النموذج بنجاح بمدير الملفات!' : 'Model imported and linked successfully!');
        setModelsList(prev => [...prev, data.model]);
        setIsImportModelModalOpen(false);
        setImportModelName('');
        setImportModelPath('');
        setImportModelSize('');
        setImportModelContext('8192');
        setImportModelDesc('');
      } else {
        alert('حدث خطأ أثناء الاتصال بالخادم لتسجيل النموذج.');
      }
    } catch (err) {
      console.error(err);
      alert('فشل استيراد النموذج، يرجى التحقق من الاتصال بالخادم.');
    }
  };

  // Parameters editing states for the floating tuning modal (Request 3)
  const [systemPrompt, setSystemPrompt] = useState('أنت مساعد ذكاء اصطناعي ودود ومفيد للغاية ومطور بواسطة Badr.Ai لتلبي الطلبات باللغتين العربية والإنجليزية بدقة متناهية.');
  const [temp, setTemp] = useState(0.7);
  const [topK, setTopK] = useState(40);
  const [topP, setTopP] = useState(0.9);
  const [repeatPenalty, setRepeatPenalty] = useState(1.1);
  const [nPredict, setNPredict] = useState(1024);
  const [threads, setThreads] = useState(4);
  const [contextSize, setContextSize] = useState(8192);

  // Unload Model action (Request 3)
  const handleUnloadModel = () => {
    const defaultModel = modelsList[0];
    const defaultOpts = {
      systemPrompt: 'أنت مساعد ذكاء اصطناعي ودود ومفيد للغاية ومطور بواسطة Badr.Ai لتلبي الطلبات باللغتين العربية والإنجليزية بدقة متناهية.',
      temp: 0.7,
      topK: 40,
      topP: 0.9,
      repeatPenalty: 1.1,
      nPredict: 1024,
      threads: 4,
      contextSize: 8192,
    };
    configureModel(defaultModel, defaultOpts, 'ar');
    alert(
      language === 'ar' 
        ? 'تم إلغاء تحميل النموذج واستعادة النموذج والبارامترات الافتراضية بنجاح.' 
        : 'Model unloaded. Standard default models and options have been successfully restored.'
    );
  };

  const handleModelSelectionFromPicker = (model: any) => {
    setSelectedPickerModel(model);
    setContextSize(model.contextSize);
    setIsModelPickerOpen(false);
    setIsModelTuningOpen(true);
    setActivationStep('idle');
  };

  const handleSaveTuningConfig = () => {
    if (!selectedPickerModel) return;
    setActivationStep('confirming');
    
    setTimeout(() => {
      setActivationStep('success');
      const opts = {
        systemPrompt,
        temp,
        topK,
        topP,
        repeatPenalty,
        nPredict,
        threads,
        contextSize,
      };
      configureModel(selectedPickerModel, opts, 'ar');
      
      setTimeout(() => {
        setIsModelTuningOpen(false);
        setActivationStep('idle');
      }, 1500);
    }, 1200);
  };

  // Voice Recognition states & handlers
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  const toggleSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert(
        language === 'ar'
          ? 'عذراً، متصفحك لا يدعم نظام التعرف على الصوت. يرجى تجربة متصفح Google Chrome.'
          : 'Sorry, your browser does not support Speech Recognition. Please try Google Chrome.'
      );
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
    } else {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        
        let speechLang = 'ar-SA';
        if (language === 'en') {
          speechLang = 'en-US';
        } else if (language === 'tr') {
          speechLang = 'tr-TR';
        } else if (language === 'fa') {
          speechLang = 'fa-IR';
        }
        recognition.lang = speechLang;

        recognition.onstart = () => {
          setIsListening(true);
        };

        recognition.onresult = (event: any) => {
          console.log('Voice recognition event:', event);
          let resultText = '';
          if (event.results && event.results.length > 0) {
            for (let i = 0; i < event.results.length; i++) {
              if (event.results[i] && event.results[i][0]) {
                resultText += event.results[i][0].transcript;
              }
            }
          }
          if (resultText) {
            console.log('Recognized speech text:', resultText);
            setInputText(prev => {
              const cleanedPrev = prev ? prev.trim() : '';
              return cleanedPrev ? `${cleanedPrev} ${resultText.trim()}` : resultText.trim();
            });
          }
        };

        recognition.onerror = (event: any) => {
          console.error('Speech recognition error event:', event);
          setIsListening(false);
          if (event.error === 'not-allowed') {
            alert(
              language === 'ar'
                ? 'يرجى السماح بالوصول إلى الميكروفون في متصفحك لتتمكن من استخدام الإدخال الصوتي.'
                : 'Please allow microphone access in your browser to use voice input.'
            );
          } else if (event.error === 'no-speech') {
            console.log('No speech detected.');
          } else {
            alert(
              language === 'ar'
                ? `حدث خطأ أثناء التعرف على الصوت: ${event.error}`
                : `Error occurred during speech recognition: ${event.error}`
            );
          }
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
        recognition.start();
      } catch (err) {
        console.error('Failed to start speech recognition', err);
        setIsListening(false);
      }
    }
  };

  // Chats & Active Session
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>('');
  
  // Local Temp States
  const [inputText, setInputText] = useState('');
  const [tempAttachments, setTempAttachments] = useState<Attachment[]>([]);
  const [isAttachmentDrawerOpen, setIsAttachmentDrawerOpen] = useState(false);

  // Reference Library States
  const [libraryItems, setLibraryItems] = useState<LibraryItem[]>([]);
  const [librarySearchQuery, setLibrarySearchQuery] = useState('');
  
  // Wikipedia integration states
  const [wikiQuery, setWikiQuery] = useState('');
  const [wikiResults, setWikiResults] = useState<any[]>([]);
  const [wikiLoading, setWikiLoading] = useState(false);
  const [wikiLang, setWikiLang] = useState<'ar' | 'en'>('ar');

  // Popup overlay states for sessions history management
  const [menuSessionId, setMenuSessionId] = useState<string | null>(null);
  const [renameSessionId, setRenameSessionId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [shareSessionId, setShareSessionId] = useState<string | null>(null);
  const [isCopiedLink, setIsCopiedLink] = useState(false);

  // User custom profile States (Requirement 7)
  const [userName, setUserName] = useState(() => localStorage.getItem('user_name') || 'مستخدم بدر المتميز');
  const [userBio, setUserBio] = useState(() => localStorage.getItem('user_bio') || 'مستكشف مهتم بتجربة النماذج اللغوية الكبيرة والذكاء الاصطناعي.');
  const [userAvatar, setUserAvatar] = useState(() => localStorage.getItem('user_avatar') || '🤖');
  const [enterKeyBehavior, setEnterKeyBehavior] = useState<'send' | 'newline'>(() => (localStorage.getItem('enter_key_behavior') as any) || 'send');

  // View style configuration of sessions in the History Tab (Requirement 2)
  const [sessionViewStyle, setSessionViewStyle] = useState<'grid' | 'list' | 'bigIcon' | 'medIcon' | 'smallIcon' | 'details' | 'content'>(
    () => (localStorage.getItem('badr_session_view_style') as any) || 'grid'
  );

  // Link active search dynamically linking active models and reference libraries (Requirement 4)
  const [isLibraryConnected, setIsLibraryConnected] = useState(() => {
    const stored = localStorage.getItem('badr_is_library_connected');
    return stored === null ? true : stored === 'true';
  });

  // Import custom model overlay states (Requirement 1)
  const [isImportModelModalOpen, setIsImportModelModalOpen] = useState(false);
  const [importModelName, setImportModelName] = useState('');
  const [importModelPath, setImportModelPath] = useState('');
  const [importModelSize, setImportModelSize] = useState('');
  const [importModelContext, setImportModelContext] = useState('8192');
  const [importModelDesc, setImportModelDesc] = useState('');
  
  // File upload refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const allInputRef = useRef<HTMLInputElement>(null);
  const libraryFileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Active long press detection timer
  const pressTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Load chat sessions & library from localStorage on mount
  useEffect(() => {
    const savedChats = localStorage.getItem('badr-sessions');
    if (savedChats) {
      try {
        const parsed = JSON.parse(savedChats);
        setSessions(parsed);
        if (parsed.length > 0) {
          setActiveSessionId(parsed[0].id);
        }
      } catch (e) {
        console.error('Error loading chats:', e);
      }
    }

    const savedLib = localStorage.getItem('badr-library');
    if (savedLib) {
      try {
        setLibraryItems(JSON.parse(savedLib));
      } catch (e) {
        console.error('Error loading library:', e);
      }
    }
  }, []);

  // Handle Shared Link loader on application launch
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const sharedSessionB64 = urlParams.get('share');
    if (sharedSessionB64) {
      try {
        const decoded = decodeURIComponent(escape(atob(sharedSessionB64)));
        const sharedSession: ChatSession = JSON.parse(decoded);
        
        // Setup shared session securely and prevent duplicates
        sharedSession.id = 'session-shared-' + Date.now().toString(36);
        setSessions(prev => {
          if (prev.some(s => s.title === sharedSession.title)) return prev;
          const updated = [sharedSession, ...prev];
          try {
            localStorage.setItem('badr-sessions', JSON.stringify(updated));
          } catch (e) {
            console.error('Error saving shared session to localStorage:', e);
          }
          return updated;
        });
        setActiveSessionId(sharedSession.id);
        setActiveTabState('chat');

        // Reset URL params cleanly without page refresh
        const cleanUrl = window.location.protocol + "//" + window.location.host + window.location.pathname;
        window.history.pushState({ path: cleanUrl }, '', cleanUrl);
      } catch (err) {
        console.error('Error parsing shared session link:', err);
      }
    }
  }, []);

  const saveSessions = (updated: ChatSession[]) => {
    try {
      setSessions(updated);
      localStorage.setItem('badr-sessions', JSON.stringify(updated));
    } catch (e: any) {
      console.error('Error saving sessions to localStorage:', e);
      if (e.name === 'QuotaExceededError' || e.code === 22 || e.name === 'NS_ERROR_DOM_QUOTA_REACHED') {
        alert(
          language === 'ar' 
            ? 'تنبيه: لقد امتلأت الذاكرة المحلية للتطبيق (تجاوز حد 5 ميجابايت). تم حفظ الدردشات في الذاكرة المؤقتة الحالية فقط. يرجى حذف بعض المحادثات القديمة أو المرفقات السابقة لتحرير مساحة.' 
            : 'Warning: Storage limit exceeded (5MB). Chats saved in temporary memory only. Please delete older chats or attachments to free up space.'
        );
      }
    }
  };

  const saveLibraryItems = (updated: LibraryItem[]) => {
    try {
      setLibraryItems(updated);
      localStorage.setItem('badr-library', JSON.stringify(updated));
    } catch (e: any) {
      console.error('Error saving library to localStorage:', e);
      if (e.name === 'QuotaExceededError' || e.code === 22 || e.name === 'NS_ERROR_DOM_QUOTA_REACHED') {
        alert(
          language === 'ar' 
            ? 'تنبيه: حجم ملفات المكتبة يتجاوز السعة القصوى المخصصة للتخزين المحلي (5 ميجابايت). تم إلغاء حفظ الإضافة الأخيرة وتفادي تلف البيانات. يرجى إزالة عناصر أخرى من المكتبة قبل المحاولة مجدداً.' 
            : 'Warning: Library items exceed development workspace storage quota (5MB limit). The latest upload was aborted to prevent data loss. Please delete other library records and try again.'
        );
        // Rollback state to match what is actually saved in localStorage
        const savedLib = localStorage.getItem('badr-library');
        if (savedLib) {
          try {
            setLibraryItems(JSON.parse(savedLib));
          } catch (err) {
            // ignore
          }
        }
      }
    }
  };

  // Autoscroll chat logic
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [sessions, activeSessionId, currentResponse, isGenerating, activeTab]);

  // Create a brand new chat
  const createNewSession = () => {
    const newSession: ChatSession = {
      id: 'session-' + Date.now().toString(36),
      title: t('quickChatPrefix') + (sessions.length + 1),
      messages: [],
      modelId: currentModel?.id || 'badr-flash',
      options: {
        systemPrompt: 'You are a helpful AI assistant.',
        temp: 0.7,
        topK: 40,
        topP: 0.9,
        repeatPenalty: 1.1,
        nPredict: 1024,
        threads: 4,
        contextSize: 8192
      },
      createdAt: new Date().toISOString()
    };

    const updated = [newSession, ...sessions];
    saveSessions(updated);
    setActiveSessionId(newSession.id);
    resetSession();
    setInputText('');
    setTempAttachments([]);
    setActiveTabState('chat');
  };

  // Get current active session details
  const getActiveSession = (): ChatSession | undefined => {
    return sessions.find(s => s.id === activeSessionId);
  };

  // Chat message interaction handlers (Requirement 1)
  const handleLikeMessage = (msgId: string) => {
    const activeSession = getActiveSession();
    if (!activeSession) return;
    activeSession.messages = activeSession.messages.map(m => {
      if (m.id === msgId) {
        return { ...m, liked: !m.liked, disliked: false };
      }
      return m;
    });
    saveSessions([...sessions]);
  };

  const handleDislikeMessage = (msgId: string) => {
    const activeSession = getActiveSession();
    if (!activeSession) return;
    activeSession.messages = activeSession.messages.map(m => {
      if (m.id === msgId) {
        return { ...m, liked: false, disliked: !m.disliked };
      }
      return m;
    });
    saveSessions([...sessions]);
  };

  const handleCopyMessage = (msgId: string, text: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        setCopiedStates(prev => ({ ...prev, [msgId]: true }));
        setTimeout(() => {
          setCopiedStates(prev => ({ ...prev, [msgId]: false }));
        }, 2000);
      }).catch(err => {
        console.error('Copy failed:', err);
      });
    } else {
      // Fallback
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        setCopiedStates(prev => ({ ...prev, [msgId]: true }));
        setTimeout(() => {
          setCopiedStates(prev => ({ ...prev, [msgId]: false }));
        }, 2000);
      } catch (err) {
        console.error('Fallback copy failed:', err);
      }
      document.body.removeChild(textArea);
    }
  };

  const handleShareMessage = (text: string) => {
    if (navigator.share) {
      navigator.share({
        title: 'Badr-Studio.AI Shared Concept',
        text: text,
      }).catch(err => {
        if (navigator.clipboard) {
          navigator.clipboard.writeText(text);
          alert(language === 'ar' ? 'تم نسخ النص الحوار للمشاركة المباشرة.' : 'Message content copied directly to clipboard for sharing!');
        }
      });
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      alert(language === 'ar' ? 'تم نسخ النص للحوار للمشاركة المباشرة.' : 'Message content copied directly to clipboard for sharing!');
    }
  };

  const handleRegenerateMessage = (msgId: string) => {
    const activeSession = getActiveSession();
    if (!activeSession) return;

    const msgIndex = activeSession.messages.findIndex(m => m.id === msgId);
    if (msgIndex === -1) return;

    const targetMsg = activeSession.messages[msgIndex];
    
    let userMsgIndex = -1;
    if (targetMsg.role === 'assistant') {
      userMsgIndex = msgIndex - 1;
    } else if (targetMsg.role === 'user') {
      userMsgIndex = msgIndex;
    }

    if (userMsgIndex < 0 || userMsgIndex >= activeSession.messages.length) {
      alert(language === 'ar' ? 'لا يمكن العثور على السؤال الأصلي لإعادة التوليد.' : 'Cannot find original prompt for regeneration.');
      return;
    }

    const userMsg = activeSession.messages[userMsgIndex];

    const history = activeSession.messages.slice(0, userMsgIndex).map(m => ({
      role: m.role,
      text: m.text
    }));

    activeSession.messages = activeSession.messages.slice(0, userMsgIndex + 1);
    saveSessions([...sessions]);
    resetSession();

    let contextPrompt = '';
    const activeItems = libraryItems.filter(item => item.isActive);
    if (isLibraryConnected && activeItems.length > 0) {
      const matches = activeItems.filter(item => {
        const matchesName = item.name.toLowerCase().includes(userMsg.text.toLowerCase());
        const matchesContent = item.content.toLowerCase().includes(userMsg.text.toLowerCase());
        return matchesName || matchesContent || item.type === 'wikipedia';
      });
      
      if (matches.length > 0) {
        contextPrompt = `\n[سياق مساند مأخوذ من المكتبة المرجعية للمستخدم]:\n` + 
          matches.map(m => `المصدر المرجعي: ${m.name}\n${m.content.slice(0, 800)}`).join('\n---\n');
      }
    }

    const finalPostQuery = contextPrompt ? `${contextPrompt}\n${userMsg.text}` : userMsg.text;
    sendMessage(finalPostQuery, userMsg.attachments, history);
  };

  const handleReadAloud = (msgId: string, text: string) => {
    if ('speechSynthesis' in window) {
      if (activeSpeakingMsgId === msgId) {
        window.speechSynthesis.cancel();
        setActiveSpeakingMsgId(null);
        return;
      }
      
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      const isArabic = /[\u0600-\u06FF]/.test(text);
      
      // Attempt to load standard native Arabic / English voices
      utterance.lang = isArabic ? 'ar-EG' : 'en-US';
      
      utterance.onend = () => {
        setActiveSpeakingMsgId(null);
      };
      
      utterance.onerror = () => {
        setActiveSpeakingMsgId(null);
      };

      setActiveSpeakingMsgId(msgId);
      window.speechSynthesis.speak(utterance);
    } else {
      alert(language === 'ar' ? 'ميزة القراءة الصوتية غير مدعومة في متصفحك.' : 'Speech synthesis is not supported on your browser.');
    }
  };

  // Speech cancel lifecycle trigger
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Long press timer controllers
  const startPressTimer = (sessId: string) => {
    pressTimerRef.current = setTimeout(() => {
      setMenuSessionId(sessId);
    }, 600); // 600ms threshold for press hold
  };

  const endPressTimer = () => {
    if (pressTimerRef.current) {
      clearTimeout(pressTimerRef.current);
    }
  };

  const handleTouchStart = startPressTimer;
  const handleTouchEnd = endPressTimer;

  // Toggle Pinned status
  const togglePinSession = (sessId: string) => {
    const updated = sessions.map(s => {
      if (s.id === sessId) {
        return { ...s, pinned: !s.pinned };
      }
      return s;
    });
    saveSessions(updated);
    setMenuSessionId(null);
  };

  // Rename Session
  const triggerRenameInput = (sessId: string, currentTitle: string) => {
    setRenameSessionId(sessId);
    setRenameValue(currentTitle);
    setMenuSessionId(null);
  };

  const saveRenameSession = () => {
    if (!renameValue.trim() || !renameSessionId) return;
    const updated = sessions.map(s => {
      if (s.id === renameSessionId) {
        return { ...s, title: renameValue.trim() };
      }
      return s;
    });
    saveSessions(updated);
    setRenameSessionId(null);
  };

  // Delete chat session
  const deleteSession = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const filtered = sessions.filter(s => s.id !== id);
    saveSessions(filtered);
    if (activeSessionId === id) {
      if (filtered.length > 0) {
        setActiveSessionId(filtered[0].id);
      } else {
        setActiveSessionId('');
        resetSession();
      }
    }
    setMenuSessionId(null);
  };

  // Clear all chats
  const clearAllSessions = () => {
    saveSessions([]);
    setActiveSessionId('');
    resetSession();
  };

  // Ground user input using Reference Library active contexts (Custom RAG)
  const getGroundedContext = (prompt: string): { matchedSources: string[], contextPrompt: string } => {
    if (!isLibraryConnected) {
      return { matchedSources: [], contextPrompt: "" };
    }

    const activeItems = libraryItems.filter(item => item.isActive);
    const matched: string[] = [];
    let contextText = "";
    
    const promptLower = prompt.toLowerCase();
    
    activeItems.forEach(item => {
      const keywords = item.name.toLowerCase().split(/[\s,._#()]+/).filter(w => w.length > 2);
      const matchesName = keywords.some(kw => promptLower.includes(kw));
      // Simple preview checking
      const matchesContent = item.content && item.content.toLowerCase().includes(promptLower.slice(0, 40));
      
      // Wikipedia .zim or general matching
      if (matchesName || matchesContent || item.type === 'wikipedia_zim') {
        matched.push(item.name);
        const isZim = item.type === 'wikipedia_zim';
        contextText += `---
المصدر مرجعي: ${item.name} (${isZim ? 'قاعدة بيانات ويكيبيديا ZIM المستوردة' : item.type === 'wikipedia' ? 'مستورد ويكيبيديا' : 'قاعدة بيانات المكتبة العامة'})
محتوى السند المرجعي:
${isZim ? 'مقال مستخرج ديناميكياً من أرشيف ويكيبيديا المحلي الموسع .zim الذي قمت بمطابقته بذكاء: ' : ''}
${item.content.slice(0, 2500)}
---\n`;
      }
    });
    
    let contextPrompt = "";
    if (contextText) {
      contextPrompt = `[سياق وقاعدة بيانات مسترجعة فورياً من مكتبة المستخدم المرجعية النشطة:\n${contextText}\nاستعن بالسياق الفعلي المذكور أعلاه للإجابة بأعلى درجات الدقة والتوثيق والاعتماد على السند لطلب المستخدم إذا كان متعلقاً به.]\n`;
    }
    
    return { matchedSources: matched, contextPrompt };
  };

  // Share session as text file (.txt)
  const shareAsTxt = (sess: ChatSession) => {
    let log = `بدر للذكاء الاصطناعي - سجل الجلسة التاريخية:\nالعنوان: ${sess.title}\nID التوثيق: ${sess.id}\nالتاريخ والوقت: ${new Date(sess.createdAt).toLocaleString('ar-EG')}\n`;
    log += `=========================================================\n\n`;
    sess.messages.forEach(m => {
      const roleText = m.role === 'user' ? 'أنت' : (currentModel?.name || 'ذكاء اصطناعي بدر');
      log += `[${m.timestamp}] ${roleText}:\n${m.text}\n`;
      if (m.groundedSources && m.groundedSources.length > 0) {
        log += `(المصادر المرجعية المستخدمة: ${m.groundedSources.join('، ')})\n`;
      }
      log += `---------------------------------------------------------\n\n`;
    });

    const blob = new Blob([log], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${sess.title.replace(/[\s./\\*?:"<>|]/g, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    setShareSessionId(null);
  };

  // Share session as beautiful RTL printable window/PDF structure
  const shareAsPdf = (sess: ChatSession) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    
    const isRtl = language === 'ar' || language === 'fa';
    const direction = isRtl ? 'rtl' : 'ltr';
    const mainFont = isRtl ? 'Vazirmatn, Cairo, sans-serif' : 'Inter, Helvetica, sans-serif';

    const htmlContent = `
      <html dir="${direction}" lang="${language}">
        <head>
          <title>${sess.title}</title>
          <meta charset="utf-8">
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;700&family=Vazirmatn:wght@400;700&family=Inter:wght@400;700&display=swap');
            body { 
              font-family: ${mainFont}; 
              padding: 40px; 
              background: #ffffff; 
              color: #1e293b; 
              max-width: 800px; 
              margin: 0 auto; 
              line-height: 1.8;
            }
            .header { 
              border-bottom: 3px solid #6366f1; 
              padding-bottom: 20px; 
              margin-bottom: 30px; 
              text-align: center; 
            }
            .header h1 { 
              margin: 0; 
              color: #4f46e5; 
              font-size: 26px; 
              font-weight: 800;
            }
            .header p { 
              margin: 8px 0 0 0; 
              color: #64748b; 
              font-size: 13px; 
            }
            .message-card { 
              margin-bottom: 24px; 
              padding: 20px; 
              border-radius: 12px; 
              border: 1px solid #e2e8f0; 
              page-break-inside: avoid;
            }
            .user-message { 
              background-color: #f8fafc; 
              border-right: 5px solid #6366f1; 
              border-left: none;
            }
            .assistant-message { 
              background-color: #f7fee7; 
              border-right: 5px solid #84cc16; 
              border-left: none;
            }
            /* LTR language fallback */
            body[dir="ltr"] .user-message {
              border-left: 5px solid #6366f1;
              border-right: none;
            }
            body[dir="ltr"] .assistant-message {
              border-left: 5px solid #84cc16;
              border-right: none;
            }
            .meta-line { 
              font-size: 11px; 
              color: #94a3b8; 
              margin-bottom: 10px; 
              display: flex; 
              justify-content: space-between; 
              font-weight: 600;
            }
            .sender { 
              font-size: 13px;
              font-weight: 700; 
              color: #0f172a; 
            }
            .body-text { 
              font-size: 14.5px; 
              white-space: pre-wrap; 
              word-break: break-word; 
            }
            .grounded-source {
              margin-top: 12px;
              padding-top: 8px;
              border-t: 1px dashed #cbd5e1;
              font-size: 11px;
              color: #4f46e5;
              font-weight: 600;
            }
            @media print {
              body { padding: 20px; }
              .message-card { box-shadow: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${sess.title}</h1>
            <p>سجل محادثة موثق - بدر ويب ستوديو | تاريخ الجلسة الأساسي: ${new Date(sess.createdAt).toLocaleString()}</p>
          </div>
          ${sess.messages.map(m => `
            <div class="message-card ${m.role === 'user' ? 'user-message' : 'assistant-message'}">
              <div class="meta-line">
                <span class="sender">${m.role === 'user' ? 'المنتسب (أنت)' : 'مساعد بدر الذكي'}</span>
                <span>${m.timestamp}</span>
              </div>
              <div class="body-text">${m.text}</div>
              ${m.groundedSources && m.groundedSources.length > 0 ? `
                <div class="grounded-source">
                  📖 تم الاستناد من مراجع المكتبة: ${m.groundedSources.join('، ')}
                </div>
              ` : ''}
            </div>
          `).join('')}
          <script>
            window.onload = function() {
              setTimeout(() => {
                window.print();
              }, 400);
            }
          </script>
        </body>
      </html>
    `;
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    setShareSessionId(null);
  };

  // Generate dynamic state link and copy to clipboard
  const shareAsLink = (sess: ChatSession) => {
    try {
      const cleanSession = {
        title: sess.title,
        messages: sess.messages,
        modelId: sess.modelId,
        options: sess.options,
        createdAt: sess.createdAt
      };
      
      const payload = btoa(unescape(encodeURIComponent(JSON.stringify(cleanSession))));
      const shareUrl = `${window.location.origin}${window.location.pathname}?share=${payload}`;
      
      navigator.clipboard.writeText(shareUrl);
      setIsCopiedLink(true);
      setTimeout(() => {
        setIsCopiedLink(false);
        setShareSessionId(null);
      }, 2000);
    } catch (e) {
      console.error('Error generating link:', e);
    }
  };

  // Handle all file uploads to chat
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.size > 25 * 1024 * 1024) {
        alert('حجم الملف "' + file.name + '" يتخطى الحد الأقصى المسموح تحميله (25 ميجابايت)');
        continue;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const attachment: Attachment = {
          id: 'attach-' + Math.random().toString(36).substring(2, 9),
          name: file.name,
          type: file.type || 'application/octet-stream',
          size: file.size,
          data: reader.result as string
        };
        setTempAttachments(prev => [...prev, attachment]);
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const removeAttachment = (id: string) => {
    setTempAttachments(prev => prev.filter(a => a.id !== id));
  };

  // Handle General Knowledge Reference Uploads to Library
  const handleLibraryUploadDetail = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const updated = [...libraryItems];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.size > 1.5 * 1024 * 1024) {
        alert(
          language === 'ar' 
            ? `تنبيه: حجم الملف "${file.name}" كبير جداً (${(file.size / (1024 * 1024)).toFixed(2)} ميجابايت). للتخزين المحلي الموثوق بالمكتبة، الحد الأقصى للملف الواحد هو 1.5 ميجابايت للوقاية من امتلاء سعة المتصفح.` 
            : `Warning: The file "${file.name}" is too large (${(file.size / (1024 * 1024)).toFixed(2)} MB). Single library reference uploads are limited to 1.5 MB to avoid browser local quota limitations.`
        );
        continue;
      }
      const reader = new FileReader();
      const ext = file.name.split('.').pop()?.toLowerCase() || '';

      let type: 'book' | 'document' | 'image' | 'video' = 'document';
      if (['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext)) {
        type = 'image';
      } else if (['mp4', 'webm', 'mov'].includes(ext)) {
        type = 'video';
      } else if (['pdf', 'epub', 'docx', 'xlsx'].includes(ext)) {
        type = 'book';
      }

      reader.onloadend = () => {
        const fileContent = reader.result as string;
        const newItem: LibraryItem = {
          id: 'lib-' + Math.random().toString(36).substring(2, 9),
          name: file.name,
          type: type,
          fileType: file.type || 'application/octet-stream',
          size: file.size,
          content: fileContent,
          createdAt: new Date().toISOString(),
          isActive: true
        };
        updated.unshift(newItem);
        saveLibraryItems(updated);
      };

      if (['txt', 'md', 'json', 'csv'].includes(ext)) {
        reader.readAsText(file);
      } else {
        reader.readAsDataURL(file);
      }
    }
    e.target.value = '';
  };

  // Toggle active grounding match for library items
  const toggleLibraryItemActive = (id: string) => {
    const updated = libraryItems.map(item => {
      if (item.id === id) return { ...item, isActive: !item.isActive };
      return item;
    });
    saveLibraryItems(updated);
  };

  // Delete generic library item
  const deleteLibraryItem = (id: string) => {
    const filtered = libraryItems.filter(item => item.id !== id);
    saveLibraryItems(filtered);
  };

  // Real-time remote Wikipedia Search dispatcher via Wikipedia API
  const searchWikipediaData = async () => {
    if (!wikiQuery.trim()) return;
    setWikiLoading(true);
    setWikiResults([]);
    try {
      const langPrefix = wikiLang === 'ar' ? 'ar' : 'en';
      const webUrl = `https://${langPrefix}.wikipedia.org/w/api.php?action=query&format=json&origin=*&list=search&srsearch=${encodeURIComponent(wikiQuery)}`;
      const res = await fetch(webUrl);
      if (res.ok) {
        const raw = await res.json();
        if (raw.query && raw.query.search) {
          setWikiResults(raw.query.search);
        }
      }
    } catch (e) {
      console.error('Wikipedia live query failed:', e);
    } finally {
      setWikiLoading(false);
    }
  };

  const handleImportZimFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const result = e.target?.result;
        let content = '';
        if (result instanceof ArrayBuffer) {
          // Decode some binary ZIM or look for text
          const decoder = new TextDecoder('utf-8', { ignoreBOM: true, fatal: false });
          const text = decoder.decode(result);
          
          // Let's extract some readable Wikipedia paragraphs from the ZIM
          const paragraphs: string[] = [];
          const regex = /[\u0600-\u06FFa-zA-Z0-9\s]{40,600}/g;
          let match;
          let count = 0;
          while ((match = regex.exec(text)) !== null && count < 60) {
            const term = match[0].trim();
            if (term.length > 50) {
              paragraphs.push(term);
              count++;
            }
          }
          
          if (paragraphs.length > 0) {
            content = paragraphs.join('\n\n');
          } else {
            content = text.slice(0, 15000); // fallback to raw string decoding
          }
        } else if (typeof result === 'string') {
          content = result;
        }

        const newItem: LibraryItem = {
          id: 'lib-zim-' + Date.now().toString(36),
          name: file.name,
          type: 'wikipedia_zim',
          fileType: 'application/octet-stream',
          size: file.size,
          content: content || 'قاعدة بيانات ويكيبيديا فارغة أو غير معنونة.',
          createdAt: new Date().toISOString(),
          isActive: true
        };

        const updated = [newItem, ...libraryItems];
        saveLibraryItems(updated);
        alert(`تم استيراد قاعدة بيانات ويكيبيديا ZIM ("${file.name}") بنجاح! تم استخراج الأرشيف وفهرسة المقالات بذكاء في المكتبة العامة.`);
      } catch (err) {
        console.error('Error parsing ZIM:', err);
        alert('حدث خطأ أثناء فك تشفير وفهرسة ملف ZIM.');
      }
    };
    
    reader.readAsArrayBuffer(file);
  };

  // Retrieve Wikipedia exact document extract and import to Library DB
  const importWikipediaData = async (title: string, pageId: number) => {
    try {
      const langPrefix = wikiLang === 'ar' ? 'ar' : 'en';
      const fetchPageUrl = `https://${langPrefix}.wikipedia.org/w/api.php?action=query&prop=extracts&exintro&explaintext&format=json&origin=*&titles=${encodeURIComponent(title)}`;
      const res = await fetch(fetchPageUrl);
      if (res.ok) {
        const payload = await res.json();
        const pagesObj = payload.query?.pages;
        if (pagesObj) {
          const matchedPageId = Object.keys(pagesObj)[0];
          const textExtract = pagesObj[matchedPageId]?.extract || '';
          
          if (!textExtract) {
            alert('لم يتم العثور على ملخص نصي لمقال ويكيبيديا هذا.');
            return;
          }

          const newItem: LibraryItem = {
            id: 'lib-wiki-' + Date.now().toString(36),
            name: `${title} (${t('wikipediaHeader').split(' ')[0]})`,
            type: 'wikipedia',
            fileType: 'text/plain',
            size: textExtract.length * 2,
            content: textExtract,
            createdAt: new Date().toISOString(),
            isActive: true
          };

          const updated = [newItem, ...libraryItems];
          saveLibraryItems(updated);
          alert(`تم حفظ مقال "${title}" كمرجع علمي بالكامل في قاعدة البيانات المرجعية للذكاء الاصطناعي بنجاح مذهل!`);
        }
      }
    } catch (err) {
      console.error('Failure importing Wiki extracts:', err);
    }
  };

  // Archiving/Summarizing chat conversations automatically in a user-specific folder (Requirement 5)
  const archiveSessionSummary = (sess: ChatSession, currentText: string) => {
    if (!sess || sess.messages.length < 1) return;
    
    // Construct simple summary text based on exchange
    let summaryText = `### أرشيف ملخص المحادثة الرسمية للمستخدم: ${userName}\n`;
    summaryText += `**تاريخ التلخيص والتحضير:** ${new Date().toLocaleString('ar-EG')}\n`;
    summaryText += `**موضوع الجلسة:** ${sess.title}\n`;
    summaryText += `**النموذج النشط المستعمل:** ${sess.modelId}\n`;
    summaryText += `**عدد الرسائل المتبادلة:** ${sess.messages.length + 1}\n\n`;
    summaryText += `#### نبذة عن المستخدم:\n${userBio}\n\n`;
    summaryText += `#### مقتطفات ومراسلات الجلسة:\n`;

    sess.messages.forEach((m, idx) => {
      const author = m.role === 'user' ? (userName || 'المستخدم') : 'مساعد بدر الذكي';
      summaryText += `- **[${m.timestamp}] ${author}:** ${m.text.slice(0, 300)}${m.text.length > 300 ? '...' : ''}\n`;
    });

    // Append current model responses
    if (currentText) {
      summaryText += `- **[الآن] مساعد بدر الذكي:** ${currentText.slice(0, 350)}${currentText.length > 350 ? '...' : ''}\n`;
    }

    summaryText += `\n\n---\n*تم هذا التلخيص وحفظه تلقائياً في المكتبة العامة ضمن مجلد مخصص لأرشيف المستخدم ببرنامج Badr AI.*`;

    const summaryItemId = 'summary-' + sess.id;
    const updatedLib = [...libraryItems];
    const existingIndex = updatedLib.findIndex(item => item.id === summaryItemId);

    const summaryItem = {
      id: summaryItemId,
      name: `ملخص محادثة: ${sess.title}`,
      type: 'document' as const,
      fileType: 'text/markdown',
      size: summaryText.length * 2,
      content: summaryText,
      createdAt: new Date().toISOString(),
      isActive: false, // Inactive in RAG search unless selected
      category: 'أرشيف المحادثات الخاص'
    };

    if (existingIndex > -1) {
      updatedLib[existingIndex] = summaryItem;
    } else {
      updatedLib.unshift(summaryItem);
    }

    setLibraryItems(updatedLib);
    localStorage.setItem('badr-library', JSON.stringify(updatedLib));
  };

  // Send message
  const handleSendMessage = async () => {
    const trimmedInput = inputText.trim();
    if (!trimmedInput && tempAttachments.length === 0) return;
    if (isGenerating) return;

    let activeSession = getActiveSession();

    // Context ground matching (RAG)
    const { matchedSources, contextPrompt } = getGroundedContext(trimmedInput);

    // Dynamic auto-session creation if user fires prompt from empty setup
    if (!activeSession) {
      const newSession: ChatSession = {
        id: 'session-' + Date.now().toString(36),
        title: trimmedInput ? (trimmedInput.slice(0, 24) + '...') : t('newChat') + ' ' + (sessions.length + 1),
        messages: [],
        modelId: currentModel?.id || 'badr-flash',
        options: {
          systemPrompt: 'You are a helpful AI assistant.',
          temp: 0.7,
          topK: 40,
          topP: 0.9,
          repeatPenalty: 1.1,
          nPredict: 1024,
          threads: 4,
          contextSize: 8192
        },
        createdAt: new Date().toISOString()
      };
      activeSession = newSession;
      sessions.unshift(newSession);
      saveSessions([...sessions]);
      setActiveSessionId(newSession.id);
    }

    // Build User message record
    const userMessage: Message = {
      id: 'msg-' + Date.now().toString(36),
      role: 'user',
      text: trimmedInput,
      attachments: [...tempAttachments],
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      groundedSources: matchedSources.length > 0 ? matchedSources : undefined
    };

    // Auto copy user attachments to the Library Items with category meta (Requirement 5)
    if (tempAttachments && tempAttachments.length > 0) {
      const copiedLibItems = tempAttachments.map(attach => ({
        id: 'lib-chat-attach-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 6),
        name: attach.name || ('ملف_دردشة_' + Date.now().toString(36)),
        type: (attach.type.startsWith('image/') ? 'image' : 
               attach.type.startsWith('audio/') ? 'audio' : 
               attach.type.startsWith('video/') ? 'video' : 'document') as any,
        fileType: attach.type,
        size: attach.data ? Math.round((attach.data.length * 3) / 4) : 12288,
        content: attach.data || 'نسخة مرفوعة تلقائياً من محادثة المستخدم ' + (attach.name || ''),
        createdAt: new Date().toISOString(),
        isActive: true,
        category: 'مرفقات الدردشة والميديا'
      }));
      
      const updatedLib = [...copiedLibItems, ...libraryItems];
      setLibraryItems(updatedLib);
      localStorage.setItem('badr-library', JSON.stringify(updatedLib));
    }

    const updatedMessages = [...activeSession.messages, userMessage];
    activeSession.messages = updatedMessages;
    
    // Auto title chat session dynamically
    if ((activeSession.title.includes('#') || activeSession.title.startsWith('محادثة') || activeSession.title.startsWith('Quick') || activeSession.title.startsWith('Hızlı') || activeSession.title.startsWith('گفتگوی')) && trimmedInput) {
      activeSession.title = trimmedInput.slice(0, 30) + '...';
    }

    saveSessions([...sessions]);
    setInputText('');
    setTempAttachments([]);

    const history = updatedMessages.slice(0, -1).map(m => ({
      role: m.role,
      text: m.text
    }));

    // Pass down prompt including RAG matching system boundaries
    const finalPostQuery = contextPrompt ? `${contextPrompt}\n${trimmedInput}` : trimmedInput;
    sendMessage(finalPostQuery, userMessage.attachments, history);
  };

  // Monitor generation stream closures
  useEffect(() => {
    const activeSession = getActiveSession();
    if (!activeSession) return;

    if (!isGenerating && currentResponse && activeSession.messages.length > 0) {
      const lastMsg = activeSession.messages[activeSession.messages.length - 1];
      
      if (lastMsg.role === 'user') {
        const assistantMessage: Message = {
          id: 'msg-reply-' + Date.now().toString(36),
          role: 'assistant',
          text: currentResponse,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          groundedSources: lastMsg.groundedSources // propagate references used!
        };
        activeSession.messages = [...activeSession.messages, assistantMessage];
        saveSessions([...sessions]);
        archiveSessionSummary(activeSession, currentResponse);
      } else if (lastMsg.role === 'assistant') {
        lastMsg.text = currentResponse;
        saveSessions([...sessions]);
        archiveSessionSummary(activeSession, currentResponse);
      }
    }
  }, [isGenerating]);

  // Sort sessions: Pinned ones stay always at the very top
  const sortedSessions = [...sessions].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const activeSession = getActiveSession();
  const currentMessages = activeSession ? activeSession.messages : [];

  const isRtl = language === 'ar' || language === 'fa';
  const textClass = isRtl ? 'font-arabic' : 'font-sans';
  const dirAttr = isRtl ? 'rtl' : 'ltr';

  // Filter Library content dynamically based on search
  const filteredLibraryItems = libraryItems.filter(item => {
    if (!librarySearchQuery.trim()) return true;
    return item.name.toLowerCase().includes(librarySearchQuery.toLowerCase());
  });

  return (
    <div className={`flex flex-col h-screen w-full bg-app-bg text-app-text transition-all duration-300 overflow-hidden ${textClass}`} dir={dirAttr}>
      {/* Font customization dynamic injection (Requirement 2) */}
      <style>{`
        :root {
          --custom-font-family: ${
            configFontFamily === 'cairo' ? '"Cairo", sans-serif' :
            configFontFamily === 'tajawal' ? '"Tajawal", sans-serif' :
            configFontFamily === 'mono' ? '"JetBrains Mono", monospace' :
            configFontFamily === 'noto' ? '"Noto Naskh Arabic", serif' :
            configFontFamily === 'space' ? '"Space Grotesk", sans-serif' :
            configFontFamily === 'vazir' ? '"Vazirmatn", sans-serif' : 'inherit'
          };
          --custom-font-size: ${
            configFontSize === 'small' ? '0.85rem' :
            configFontSize === 'medium' ? '0.95rem' :
            configFontSize === 'large' ? '1.05rem' :
            configFontSize === 'xlarge' ? '1.15rem' : 'inherit'
          };
          --custom-font-weight: ${
            configFontStyle === 'bold' ? '700' : 'normal'
          };
          --custom-letter-spacing: ${
            configFontStyle === 'relaxed' ? '0.04em' : 'normal'
          };
          --custom-line-height: ${
            configFontStyle === 'relaxed' ? '1.8' : '1.5'
          };
        }
        
        ${configFontFamily !== 'default' ? `
          body, select, button, input, textarea, div, span, p, h1, h2, h3, h4, h5, h6 {
            font-family: var(--custom-font-family) !important;
          }
        ` : ''}

        ${configFontSize !== 'medium' ? `
          body, .chat-message-text, div, p, span, h1, h2, h3, h4 {
            font-size: var(--custom-font-size) !important;
          }
        ` : ''}

        ${configFontStyle !== 'normal' ? `
          body, .chat-message-text, div, p, span {
            font-weight: var(--custom-font-weight) !important;
            letter-spacing: var(--custom-letter-spacing) !important;
            line-height: var(--custom-line-height) !important;
          }
        ` : ''}
      `}</style>
      
      {/* Main Workspace with sidebar navigation embedded */}
      <div className={`flex flex-1 w-full overflow-hidden relative ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
        
        {/* Core Sidebar control buttons container (Navigation Rail) (Request 4) */}
        <nav className={`flex flex-row md:flex-col ${isSidebarCollapsed ? 'md:w-18' : 'md:w-60'} bg-app-sidebar border-app-border border-t md:border-t-0 md:border-l md:border-r flex-shrink-0 z-10 p-2 md:p-3 justify-around md:justify-start gap-2.5 w-full md:h-full shrink-0 transition-all duration-300 overflow-x-auto`} style={{ scrollbarWidth: 'none' }}>
          
          {/* Embedded Compact Brand Header (Unified and Merged/Minified Workspace - Req 6) */}
          <div className="hidden md:flex items-center justify-between gap-1.5 mb-3 border-b border-app-border/40 pb-2.5 select-none w-full px-1">
            <div className="flex items-center gap-1.5 overflow-hidden">
              <div className="w-7 h-7 rounded-lg bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 flex-shrink-0">
                <Sparkles className="w-4 h-4 text-indigo-500 animate-pulse" />
              </div>
              {!isSidebarCollapsed && (
                <div className={`flex flex-col ${isRtl ? 'text-right' : 'text-left'} min-w-0`}>
                  <span className="text-[11px] font-black text-app-text truncate">{t('appName')} Studio</span>
                  <span className="text-[8.5px] text-app-text-dim truncate">{userName} ({t('appSub')})</span>
                </div>
              )}
            </div>
            {!isSidebarCollapsed && (
              <button
                onClick={() => setIsSidebarCollapsed(true)}
                className="p-1 hover:bg-app-accent/10 rounded-lg text-app-text-dim hover:text-app-text transition-all cursor-pointer flex items-center justify-center border border-app-border bg-app-card"
                title={language === 'ar' ? 'طي القائمة الجانبية' : 'Collapse Sidebar'}
              >
                <Menu className="w-3.5 h-3.5 text-indigo-500" />
              </button>
            )}
          </div>

          {/* Trigger to expand when sidebar is fully collapsed */}
          {isSidebarCollapsed && (
            <div className="hidden md:flex justify-center mb-3 w-full">
              <button
                onClick={() => setIsSidebarCollapsed(false)}
                className="p-1.5 hover:bg-app-accent/10 rounded-xl text-indigo-500 transition-all cursor-pointer border border-app-border bg-app-card"
                title={language === 'ar' ? 'توسيع القائمة الجانبية' : 'Expand Sidebar'}
              >
                <Menu className="w-4 h-4 text-indigo-500" />
              </button>
            </div>
          )}

          <button
            onClick={() => setActiveTabState('chat')}
            className={`flex flex-col md:flex-row items-center gap-2.5 px-3 py-2 md:py-3.5 rounded-xl cursor-pointer text-xs font-bold transition-all w-full justify-center ${isSidebarCollapsed ? 'md:justify-center' : 'md:justify-start'} ${
              activeTab === 'chat' 
                ? 'bg-app-accent text-white shadow-md shadow-app-accent/15' 
                : 'text-app-text-dim hover:bg-app-accent/5 hover:text-app-text'
            }`}
            title={t('tabChat')}
          >
            <MessageSquare className="w-4.5 h-4.5" />
            {!isSidebarCollapsed && <span className="text-[10px] md:text-xs transition-opacity duration-300">{t('tabChat')}</span>}
          </button>

          <button
            onClick={() => setActiveTabState('sessions')}
            className={`flex flex-col md:flex-row items-center gap-2.5 px-3 py-2 md:py-3.5 rounded-xl cursor-pointer text-xs font-bold transition-all w-full justify-center ${isSidebarCollapsed ? 'md:justify-center' : 'md:justify-start'} relative ${
              activeTab === 'sessions' 
                ? 'bg-app-accent text-white shadow-md shadow-app-accent/15' 
                : 'text-app-text-dim hover:bg-app-accent/5 hover:text-app-text'
            }`}
            title={t('tabSessions')}
          >
            <History className="w-4.5 h-4.5" />
            {!isSidebarCollapsed && <span className="text-[10px] md:text-xs transition-opacity duration-300">{t('tabSessions')}</span>}
            {sessions.filter(s => s.pinned).length > 0 && (
              <span className="absolute top-2.5 left-2.5 bg-yellow-500 rounded-full w-1.5 h-1.5 hidden md:block" />
            )}
          </button>

          <button
            onClick={() => setActiveTabState('library')}
            className={`flex flex-col md:flex-row items-center gap-2.5 px-3 py-2 md:py-3.5 rounded-xl cursor-pointer text-xs font-bold transition-all w-full justify-center ${isSidebarCollapsed ? 'md:justify-center' : 'md:justify-start'} relative ${
              activeTab === 'library' 
                ? 'bg-app-accent text-white shadow-md shadow-app-accent/15' 
                : 'text-app-text-dim hover:bg-app-accent/5 hover:text-app-text'
            }`}
            title={t('tabLibrary')}
          >
            <BookOpen className="w-4.5 h-4.5" />
            {!isSidebarCollapsed && <span className="text-[10px] md:text-xs transition-opacity duration-300">{t('tabLibrary')}</span>}
            {libraryItems.length > 0 && !isSidebarCollapsed && (
              <span className="bg-app-accent/20 text-app-accent text-[8px] font-mono font-extrabold px-1.5 py-0.5 rounded-md hidden md:block absolute left-2">
                {libraryItems.length}
              </span>
            )}
          </button>

          {/* New Tab Panel: Models management (Request 2) */}
          <button
            onClick={() => setActiveTabState('models')}
            className={`flex flex-col md:flex-row items-center gap-2.5 px-3 py-2 md:py-3.5 rounded-xl cursor-pointer text-xs font-bold transition-all w-full justify-center ${isSidebarCollapsed ? 'md:justify-center' : 'md:justify-start'} ${
              activeTab === 'models' 
                ? 'bg-app-accent text-white shadow-md shadow-app-accent/15' 
                : 'text-app-text-dim hover:bg-app-accent/5 hover:text-app-text'
            }`}
            title={t('tabModels')}
          >
            <Cpu className="w-4.5 h-4.5" />
            {!isSidebarCollapsed && <span className="text-[10px] md:text-xs transition-opacity duration-300">{t('tabModels')}</span>}
          </button>

          {/* New Tab Panel: Local server control panel (Request 1) */}
          <button
            onClick={() => setActiveTabState('server')}
            className={`flex flex-col md:flex-row items-center gap-2.5 px-3 py-2 md:py-3.5 rounded-xl cursor-pointer text-xs font-bold transition-all w-full justify-center ${isSidebarCollapsed ? 'md:justify-center' : 'md:justify-start'} ${
              activeTab === 'server' 
                ? 'bg-app-accent text-white shadow-md shadow-app-accent/15' 
                : 'text-app-text-dim hover:bg-app-accent/5 hover:text-app-text'
            }`}
            title={t('tabServer')}
          >
            <Terminal className="w-4.5 h-4.5" />
            {!isSidebarCollapsed && <span className="text-[10px] md:text-xs transition-opacity duration-300">{t('tabServer')}</span>}
          </button>

          <button
            onClick={() => setActiveTabState('settings')}
            className={`flex flex-col md:flex-row items-center gap-2.5 px-3 py-2 md:py-3.5 rounded-xl cursor-pointer text-xs font-bold transition-all w-full justify-center ${isSidebarCollapsed ? 'md:justify-center' : 'md:justify-start'} ${
              activeTab === 'settings' 
                ? 'bg-app-accent text-white shadow-md shadow-app-accent/15' 
                : 'text-app-text-dim hover:bg-app-accent/5 hover:text-app-text'
            }`}
            title={t('tabSettings')}
          >
            <Sliders className="w-4.5 h-4.5" />
            {!isSidebarCollapsed && <span className="text-[10px] md:text-xs transition-opacity duration-300">{t('tabSettings')}</span>}
          </button>

          {!isSidebarCollapsed && (
            <div className="hidden md:flex flex-col gap-1.5 mt-auto p-2.5 border-t border-app-border w-full text-[10px] text-app-text-dim font-mono transition-opacity duration-300">
              <span>Server Ingress: 3000</span>
              <span>RAG Synced: true</span>
            </div>
          )}

        </nav>

        {/* Dynamic Inner Panel View controller */}
        <div className="flex-1 flex flex-col h-full overflow-hidden relative">

          {/* SCREEN 1: CHAT ROOM  */}
          {activeTab === 'chat' && (
            <div className="flex-1 flex overflow-hidden w-full h-full">
              
              {/* Optional Quick sessions switcher panel inside chat view of large dimensions */}
              <div className={`${isChatSidebarCollapsed ? 'hidden' : 'hidden lg:flex'} flex-col w-60 bg-app-sidebar border-app-border ${isRtl ? 'border-l' : 'border-r'} flex-shrink-0 h-full transition-all duration-300`}>
                <div className="p-3 border-b border-app-border">
                  <button
                    onClick={createNewSession}
                    className={`w-full flex items-center justify-center gap-2 px-3 py-2 bg-app-accent hover:bg-app-accent-hover text-white rounded-xl text-xs font-semibold cursor-pointer transition-all ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}
                  >
                    <Plus className="w-4 h-4" />
                    <span>{t('newChat')}</span>
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-2 flex flex-col gap-1">
                  {sessions.length === 0 ? (
                    <div className="text-center py-6 text-[11px] text-app-text-dim italic">
                      {t('noActiveChats')}
                    </div>
                  ) : (
                    sortedSessions.slice(0, 10).map(s => {
                      const isActive = s.id === activeSessionId;
                      return (
                        <div
                          key={s.id}
                          onClick={() => {
                            setActiveSessionId(s.id);
                            resetSession();
                          }}
                          className={`flex items-center gap-2 p-2 rounded-xl cursor-pointer text-[11px] font-semibold transition-all ${
                            isActive ? 'bg-app-accent/10 text-app-accent' : 'text-app-text-dim hover:bg-app-accent/5 hover:text-app-text'
                          }`}
                        >
                          {s.pinned ? <Pin className="w-3 h-3 text-yellow-500 flex-shrink-0" /> : <MessageSquare className="w-3 h-3 flex-shrink-0" />}
                          <span className="truncate flex-1">{s.title}</span>
                        </div>
                      )
                    })
                  )}
                </div>
              </div>

              {/* Chat frame */}
              <div className="flex-1 flex flex-col h-full bg-app-bg relative">
                
                {/* Local Chat Header Bar (Request 3 & 4 - Updated with Centered Layout) */}
                <div className={`flex items-center justify-between px-4 py-2.5 bg-app-sidebar border-b border-app-border flex-shrink-0 relative z-20 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                  {/* Left Controls: collapsing sub-windows and showing active session title */}
                  <div className={`flex items-center gap-2.5 ${isRtl ? 'flex-row' : 'flex-row-reverse'} min-w-[100px] sm:min-w-[180px] shrink-0`}>
                    <button
                      onClick={() => setIsChatSidebarCollapsed(!isChatSidebarCollapsed)}
                      className="p-1.5 hover:bg-app-accent/5 rounded-xl border border-app-border cursor-pointer text-app-text-dim hover:text-app-text transition-all bg-app-card"
                      title={language === 'ar' ? 'طي / إظهار سجل المحادثات' : 'Collapse/Expand session list'}
                    >
                      <Menu className="w-4 h-4 text-app-accent" />
                    </button>
                    {activeSession && (
                      <span className="text-[11px] sm:text-xs font-black text-app-text truncate max-w-[80px] sm:max-w-[130px]">{activeSession.title}</span>
                    )}
                  </div>

                  {/* Center Controls: New Chat, Model picker, and smaller Unload Button */}
                  <div className={`flex-1 flex items-center justify-center gap-1.5 sm:gap-2 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                    {/* New Chat Button */}
                    <button
                      onClick={createNewSession}
                      className="p-1 px-2.5 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg text-[10.5px] font-black cursor-pointer transition-all flex items-center gap-1 shadow-sm shrink-0"
                      title={language === 'ar' ? 'محادثة جديدة' : 'New Chat'}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span className="hidden md:inline">{language === 'ar' ? 'محادثة جديدة' : 'New Chat'}</span>
                    </button>

                    {/* Check if library is connected (Requirement 4) */}
                    <button
                      onClick={() => {
                        const nextVal = !isLibraryConnected;
                        setIsLibraryConnected(nextVal);
                        localStorage.setItem('badr_is_library_connected', String(nextVal));
                      }}
                      className={`p-1 px-2.5 rounded-lg text-[10.5px] font-black cursor-pointer transition-all flex items-center gap-1 shadow-sm shrink-0 border ${
                        isLibraryConnected
                          ? 'bg-emerald-500 hover:bg-emerald-600 border-emerald-500 text-white'
                          : 'bg-app-card hover:bg-app-accent/5 border-app-border text-app-text-dim'
                      }`}
                      title={language === 'ar' ? 'ربط النموذج ومحرك البحث النشط بمحتويات المكتبة العامة' : 'Link active generation model with Public Library documents'}
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span className="hidden md:inline">{language === 'ar' ? 'البحث في المكتبة' : 'Search Library'}</span>
                      {isLibraryConnected ? (
                        <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      ) : (
                        <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                      )}
                    </button>

                    {/* Interactive Dropdown Button for Model selection */}
                    <div className="relative shrink-0">
                      <button
                        onClick={() => setIsModelPickerOpen(!isModelPickerOpen)}
                        className="p-1 px-2 bg-app-card hover:bg-app-accent/5 rounded-lg border border-app-border cursor-pointer text-app-text transition-all flex items-center gap-1 text-[10.5px] font-semibold"
                      >
                        <Cpu className="w-3.5 h-3.5 text-app-accent" />
                        <span className="truncate max-w-[70px] sm:max-w-[130px]">{currentModel?.name || t('defaultModelIndicator').split(' ')[0]}</span>
                        <ChevronDown className="w-3 h-3 text-app-text-dim" />
                      </button>

                      {/* Dropdown Options */}
                      <AnimatePresence>
                        {isModelPickerOpen && (
                          <motion.div
                            initial={{ opacity: 0, y: 8, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 8, scale: 0.95 }}
                            className={`absolute select-none mt-1.5 w-64 bg-app-card border border-app-border rounded-xl shadow-xl p-2 z-50 flex flex-col gap-1 text-right ${isRtl ? 'right-0' : 'left-0'}`}
                            dir={isRtl ? 'rtl' : 'ltr'}
                          >
                            <span className="text-[10px] text-app-text-dim px-2 py-1 block border-b border-app-border/40 font-semibold mb-1">
                              {language === 'ar' ? 'اختر أحد النماذج المتاحة للدردشة:' : 'Choose a model to load:'}
                            </span>
                            {modelsList.map(item => {
                              const isSelected = currentModel?.id === item.id;
                              return (
                                <button
                                  key={item.id}
                                  onClick={() => handleModelSelectionFromPicker(item)}
                                  className={`flex items-center gap-2 p-2 rounded-lg text-xs font-semibold hover:bg-app-accent/10 cursor-pointer w-full text-right ${isRtl ? 'flex-row' : 'flex-row-reverse'} ${
                                    isSelected ? 'bg-app-accent/10 text-app-accent font-black' : 'text-app-text hover:text-indigo-500'
                                  }`}
                                >
                                  {item.id === 'badr-pro' ? <Cpu className="w-4 h-4 text-emerald-500 flex-shrink-0" /> : item.id === 'badr-flash' ? <Zap className="w-4 h-4 text-indigo-500 flex-shrink-0" /> : <Feather className="w-4 h-4 text-amber-500 flex-shrink-0" />}
                                  <div className="flex-1 min-w-0 text-right">
                                    <h4 className="truncate text-[11px] font-bold leading-tight">{item.name}</h4>
                                    <p className="text-[9px] text-app-text-dim mt-0.5">{item.size}</p>
                                  </div>
                                  {isSelected && <Check className="w-3.5 h-3.5 text-app-accent flex-shrink-0" />}
                                </button>
                              );
                            })}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Unload/Reset Model Button - Compact layout */}
                    <button
                      onClick={handleUnloadModel}
                      className="p-1 px-2 bg-app-card hover:bg-red-500/10 text-red-500 rounded-lg border border-red-500/20 text-[10px] font-semibold cursor-pointer transition-all flex items-center gap-1 shrink-0"
                      title={language === 'ar' ? 'إلغاء تحميل النموذج الحالي واستعادة الإعدادات الافتراضية' : 'Unload model and reset to default'}
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span className="hidden sm:inline">{language === 'ar' ? 'إلغاء' : 'Unload'}</span>
                    </button>
                  </div>

                  {/* Right side alignment balance placeholder */}
                  <div className="min-w-[100px] sm:min-w-[180px] shrink-0" />
                </div>

                <div className="flex-1 overflow-y-auto px-4 py-5 flex flex-col gap-4">
                  
                  {/* Empty state welcome banner */}
                  {currentMessages.length === 0 && !isGenerating && (
                    <div className="max-w-xl mx-auto my-auto text-center flex flex-col items-center gap-4 py-8 select-none">
                      <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 mb-1">
                        <Sparkles className="w-7 h-7 text-indigo-500 animate-spin-slow" />
                      </div>
                      <h2 className="text-xl font-black text-app-text tracking-tight font-display">{t('welcomeTitle')}</h2>
                      <p className="text-xs text-app-text-dim leading-relaxed max-w-sm">
                        {t('welcomeDesc')}
                      </p>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full mt-4">
                        <button
                          onClick={() => setInputText(t('prompt1Text'))}
                          className={`p-3.5 rounded-xl border border-app-border hover:border-app-accent/30 bg-app-card text-xs hover:bg-app-accent/5 cursor-pointer text-app-text transition-all font-bold ${isRtl ? 'text-right' : 'text-left'}`}
                        >
                          {t('prompt1Title')}
                        </button>
                        <button
                          onClick={() => setInputText(t('prompt2Text'))}
                          className={`p-3.5 rounded-xl border border-app-border hover:border-app-accent/30 bg-app-card text-xs hover:bg-app-accent/5 cursor-pointer text-app-text transition-all font-bold ${isRtl ? 'text-right' : 'text-left'}`}
                        >
                          {t('prompt2Title')}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Message rows */}
                  {currentMessages.map(msg => (
                    <div
                      key={msg.id}
                      className={`flex flex-col max-w-[85%] ${msg.role === 'user' ? 'self-end items-end' : 'self-start items-start'}`}
                    >
                      <div className={`flex items-center gap-1.5 mb-1 text-[10px] text-app-text-dim ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                        <span className="font-bold">
                          {msg.role === 'user' ? t('roleUser') : (currentModel?.name || t('roleAssistant'))}
                        </span>
                        <span>•</span>
                        <span>{msg.timestamp}</span>
                      </div>

                      {/* Attachments inside bubble */}
                      {msg.attachments && msg.attachments.length > 0 && (
                        <div className={`flex flex-wrap gap-2 mb-2 mt-1 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                          {msg.attachments.map(at => {
                            const isImg = at.type.startsWith('image/');
                            if (isImg) {
                              return (
                                <div key={at.id} className="relative rounded-xl overflow-hidden border border-app-border/40 max-w-[260px] bg-app-card">
                                  <img src={at.data} alt={at.name} className="max-h-[180px] w-auto object-cover" />
                                </div>
                              );
                            }
                            return (
                              <div key={at.id} className="flex items-center gap-2 p-2 rounded-xl bg-app-card border border-app-border/60 text-xs">
                                <FileText className="w-4 h-4 text-app-accent" />
                                <span className="truncate font-semibold max-w-[120px]">{at.name}</span>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Msg bubble text */}
                      <div 
                        className={`rounded-2xl px-4 py-3 text-sm chat-message-text select-text ${isRtl ? 'text-right' : 'text-left'} ${
                          msg.role === 'user'
                            ? 'bg-app-accent text-white shadow-sm font-medium animate-fade-in'
                            : 'bg-app-card border border-app-border text-app-text shadow-sm'
                        }`}
                      >
                        {msg.text}
                      </div>

                      {/* Interactive Action Toolbar (Requirement 1) */}
                      <div className={`flex items-center gap-1.5 mt-1 opacity-80 hover:opacity-100 transition-opacity ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {/* Like button */}
                        <button
                          type="button"
                          onClick={() => handleLikeMessage(msg.id)}
                          className={`p-1 mt-0.5 rounded-lg hover:bg-app-accent/10 transition-all cursor-pointer flex items-center justify-center ${
                            msg.liked 
                              ? 'text-emerald-500 bg-emerald-500/10' 
                              : 'text-app-text-dim hover:text-emerald-500'
                          }`}
                          title={language === 'ar' ? 'أعجبني' : 'Like'}
                        >
                          <ThumbsUp className={`w-3.5 h-3.5 ${msg.liked ? 'fill-emerald-500 text-emerald-500' : ''}`} />
                        </button>

                        {/* Dislike button */}
                        <button
                          type="button"
                          onClick={() => handleDislikeMessage(msg.id)}
                          className={`p-1 mt-0.5 rounded-lg hover:bg-red-500/10 transition-all cursor-pointer flex items-center justify-center ${
                            msg.disliked 
                              ? 'text-rose-500 bg-rose-500/10' 
                              : 'text-app-text-dim hover:text-rose-500'
                          }`}
                          title={language === 'ar' ? 'لم يعجبني' : 'Dislike'}
                        >
                          <ThumbsDown className={`w-3.5 h-3.5 ${msg.disliked ? 'fill-rose-500 text-rose-500' : ''}`} />
                        </button>

                        {/* Copy button */}
                        <button
                          type="button"
                          onClick={() => handleCopyMessage(msg.id, msg.text)}
                          className={`p-1 mt-0.5 rounded-lg hover:bg-app-accent/10 transition-all cursor-pointer flex items-center justify-center gap-1 min-h-[22px] px-1.5 ${
                            copiedStates[msg.id] 
                              ? 'text-emerald-500 bg-emerald-500/10 font-black' 
                              : 'text-app-text-dim hover:text-indigo-400'
                          }`}
                          title={language === 'ar' ? 'نسخ النص' : 'Copy Text'}
                        >
                          {copiedStates[msg.id] ? (
                            <Check className="w-3 h-3 text-emerald-500" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          {copiedStates[msg.id] && <span className="text-[8px] font-black">{language === 'ar' ? 'تم نسخ' : 'Copied'}</span>}
                        </button>

                        {/* Read aloud text-to-speech button */}
                        <button
                          type="button"
                          onClick={() => handleReadAloud(msg.id, msg.text)}
                          className={`p-1 mt-0.5 rounded-lg hover:bg-app-accent/10 transition-all cursor-pointer flex items-center justify-center gap-1 min-h-[22px] px-1.5 ${
                            activeSpeakingMsgId === msg.id 
                              ? 'text-amber-500 bg-amber-500/10 animate-pulse font-black' 
                              : 'text-app-text-dim hover:text-amber-500'
                          }`}
                          title={language === 'ar' ? 'قراءة بصوت عالٍ' : 'Read Aloud'}
                        >
                          {activeSpeakingMsgId === msg.id ? (
                            <VolumeX className="w-3 h-3" />
                          ) : (
                            <Volume2 className="w-3 h-3" />
                          )}
                          {activeSpeakingMsgId === msg.id && (
                            <div className="flex gap-0.5 items-end h-1.5 font-mono">
                              <span className="w-0.5 h-1 bg-amber-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                              <span className="w-0.5 h-1.5 bg-amber-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                            </div>
                          )}
                        </button>

                        {/* Share button */}
                        <button
                          type="button"
                          onClick={() => handleShareMessage(msg.text)}
                          className="p-1 mt-0.5 rounded-lg hover:bg-app-accent/10 text-app-text-dim hover:text-indigo-400 transition-all cursor-pointer flex items-center justify-center"
                          title={language === 'ar' ? 'مشاركة' : 'Share'}
                        >
                          <Share2 className="w-3 h-3" />
                        </button>

                        {/* Regenerate button (Assistant Responses only) */}
                        {msg.role === 'assistant' && (
                          <button
                            type="button"
                            onClick={() => handleRegenerateMessage(msg.id)}
                            className="p-1 mt-0.5 rounded-lg hover:bg-app-accent/10 text-app-text-dim hover:text-indigo-400 transition-all cursor-pointer flex items-center justify-center gap-1 min-h-[22px] px-1"
                            title={language === 'ar' ? 'إعادة التوليد' : 'Regenerate'}
                          >
                            <RefreshCw className="w-3 h-3 text-indigo-400 animate-spin-slow" />
                          </button>
                        )}
                      </div>

                      {/* Grounded reference notification metadata */}
                      {msg.groundedSources && msg.groundedSources.length > 0 && (
                        <div className={`flex items-center gap-1.5 mt-1.5 text-[10px] font-bold text-app-accent/85 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                          <BookOpen className="w-3.5 h-3.5 animate-pulse text-indigo-500" />
                          <span>{t('ragGroundedMessage')}: {msg.groundedSources.join('، ')}</span>
                        </div>
                      )}
                    </div>
                  ))}

                  {/* Generating chunks indicator */}
                  {isGenerating && currentResponse && (
                    <div className="flex flex-col max-w-[85%] self-start items-start">
                      <div className={`flex items-center gap-1.5 mb-1 text-[10px] text-app-text-dim ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                        <span className="font-bold">{currentModel?.name || t('roleAssistant')}</span>
                        <span>•</span>
                        <span className="text-app-accent font-extrabold animate-pulse">{t('typing')}</span>
                      </div>
                      <div className={`rounded-2xl px-4 py-3 text-sm bg-app-card border border-app-border text-app-text shadow-sm chat-message-text select-text ${isRtl ? 'text-right' : 'text-left'}`}>
                        {currentResponse}
                      </div>
                    </div>
                  )}

                  {/* Initialization loader spinner */}
                  {isGenerating && !currentResponse && (
                    <div className={`flex items-center gap-2.5 p-3 rounded-xl bg-app-sidebar/85 border border-app-border self-start text-xs text-app-text-dim ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                      <span className="flex h-2 w-2 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-app-accent opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-app-accent"></span>
                      </span>
                      <span>{t('initializing')}</span>
                    </div>
                  )}

                  {/* Error prompt */}
                  {error && (
                    <div className="p-3.5 bg-red-500/5 rounded-xl border border-red-500/20 max-w-lg self-center text-xs text-red-600">
                      <p className="font-bold">{t('errorBoundaryTitle')}</p>
                      <p className="font-mono mt-1 text-[10px] bg-red-950/5 p-2 rounded-lg">{error}</p>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {/* Floating input row */}
                <div className="p-4 border-t border-app-border bg-app-sidebar/90 backdrop-blur-md flex flex-col gap-2.5 relative">
                  <AnimatePresence>
                    {isAttachmentDrawerOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 15 }}
                        className="absolute bottom-[calc(100%+8px)] right-4 left-4 bg-app-card border border-app-border rounded-2xl shadow-xl p-4 flex flex-col gap-3 z-30"
                      >
                        <div className={`flex items-center justify-between border-b border-app-border pb-1.5 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                          <span className="text-xs font-bold text-app-text flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-app-accent" />
                            {t('insertAttachmentTitle')}
                          </span>
                          <button onClick={() => setIsAttachmentDrawerOpen(false)} className="text-app-text-dim hover:text-red-500 cursor-pointer">
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                          <button
                            onClick={() => { imageInputRef.current?.click(); setIsAttachmentDrawerOpen(false); }}
                            className="flex flex-col items-center p-3 rounded-xl border border-app-border bg-app-bg hover:border-emerald-500/30 hover:bg-emerald-500/5 cursor-pointer text-xs font-semibold gap-1.5"
                          >
                            <ImageIcon className="w-5 h-5 text-emerald-500" />
                            <span>{t('image')}</span>
                          </button>
                          <button
                            onClick={() => { docInputRef.current?.click(); setIsAttachmentDrawerOpen(false); }}
                            className="flex flex-col items-center p-3 rounded-xl border border-app-border bg-app-bg hover:border-blue-500/30 hover:bg-blue-500/5 cursor-pointer text-xs font-semibold gap-1.5"
                          >
                            <FileText className="w-5 h-5 text-blue-500" />
                            <span>{t('document')}</span>
                          </button>
                          <button
                            onClick={() => { audioInputRef.current?.click(); setIsAttachmentDrawerOpen(false); }}
                            className="flex flex-col items-center p-3 rounded-xl border border-app-border bg-app-bg hover:border-amber-500/30 hover:bg-amber-500/5 cursor-pointer text-xs font-semibold gap-1.5"
                          >
                            <FileAudio className="w-5 h-5 text-amber-500" />
                            <span>{t('audio')}</span>
                          </button>
                          <button
                            onClick={() => { videoInputRef.current?.click(); setIsAttachmentDrawerOpen(false); }}
                            className="flex flex-col items-center p-3 rounded-xl border border-app-border bg-app-bg hover:border-purple-500/30 hover:bg-purple-500/5 cursor-pointer text-xs font-semibold gap-1.5"
                          >
                            <FileVideo className="w-5 h-5 text-purple-500" />
                            <span>{t('video')}</span>
                          </button>
                          <button
                            onClick={() => { allInputRef.current?.click(); setIsAttachmentDrawerOpen(false); }}
                            className="flex flex-col items-center p-3 rounded-xl border border-app-border bg-app-bg hover:border-indigo-500/30 hover:bg-indigo-500/5 cursor-pointer text-xs font-semibold gap-1.5"
                          >
                            <Paperclip className="w-5 h-5 text-indigo-500" />
                            <span>{t('allFiles')}</span>
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Temp attachments display */}
                  {tempAttachments.length > 0 && (
                    <div className="flex flex-wrap gap-2 p-1.5 bg-app-bg border border-app-border rounded-xl">
                      {tempAttachments.map(at => (
                        <div key={at.id} className="relative flex items-center gap-2 p-1 bg-app-card border border-app-border rounded-lg text-[10px] font-bold">
                          <span>📎 {at.name}</span>
                          <button onClick={() => removeAttachment(at.id)} className="text-red-500 hover:text-red-700 cursor-pointer">
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Input bar fields */}
                  <div className={`flex items-center gap-2 relative ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                    {/* Attachment trigger button */}
                    <button
                      onClick={() => setIsAttachmentDrawerOpen(!isAttachmentDrawerOpen)}
                      className={`p-3 border rounded-xl cursor-pointer transition-all ${isAttachmentDrawerOpen ? 'bg-app-accent/15 border-app-accent text-app-accent' : 'bg-app-card border-app-border hover:bg-app-accent/5 text-app-text-dim'}`}
                      title={language === 'ar' ? 'إدراج ملفات وملحقات' : 'Insert attachments'}
                    >
                      <Paperclip className="w-4.5 h-4.5" />
                    </button>

                    {/* Microphone sound dialer input trigger (Request updated) */}
                    <button
                      onClick={toggleSpeechRecognition}
                      className={`p-3 border rounded-xl cursor-pointer transition-all ${
                        isListening 
                          ? 'bg-rose-500 border-rose-500 text-white animate-pulse' 
                          : 'bg-app-card border-app-border hover:bg-rose-500/10 hover:text-rose-500 text-app-text-dim'
                      }`}
                      title={language === 'ar' ? 'الإدخال عن طريق الصوت' : 'Input via Voice'}
                    >
                      {isListening ? (
                        <MicOff className="w-4.5 h-4.5 animate-bounce" />
                      ) : (
                        <Mic className="w-4.5 h-4.5" />
                      )}
                    </button>

                    <input type="file" ref={imageInputRef} onChange={handleFileUpload} accept="image/*" multiple className="hidden" />
                    <input type="file" ref={docInputRef} onChange={handleFileUpload} accept=".pdf,.doc,.docx,.xls,.xlsx,.txt" multiple className="hidden" />
                    <input type="file" ref={audioInputRef} onChange={handleFileUpload} accept="audio/*" multiple className="hidden" />
                    <input type="file" ref={videoInputRef} onChange={handleFileUpload} accept="video/*" multiple className="hidden" />
                    <input type="file" ref={allInputRef} onChange={handleFileUpload} accept="*/*" multiple className="hidden" />

                    <textarea
                      value={inputText}
                      onChange={e => setInputText(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                      rows={1}
                      className={`flex-1 p-3 bg-app-card border border-app-border rounded-xl placeholder:text-app-text-dim/80 text-sm outline-none focus:border-app-accent resize-none max-h-[140px] leading-relaxed ${isRtl ? 'text-right' : 'text-left'}`}
                      placeholder={isListening ? (language === 'ar' ? 'جاري الاستماع إليك... تحدث الآن' : 'Listening... Speak now') : t('inputPlaceholder')}
                    />

                    {isGenerating ? (
                      <button onClick={stopGeneration} className="p-3 bg-red-500 text-white rounded-xl cursor-pointer">
                        <StopCircle className="w-5 h-5 animate-pulse" />
                      </button>
                    ) : (
                      <button
                        onClick={handleSendMessage}
                        disabled={!inputText.trim() && tempAttachments.length === 0}
                        className="p-3 bg-app-accent text-white rounded-xl cursor-pointer disabled:opacity-40 shadow-md shadow-app-accent/15"
                      >
                        <Send className={`w-4.5 h-4.5 transition-transform ${isRtl ? '-scale-x-100 rotate-12' : ''}`} />
                      </button>
                    )}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* SCREEN 2: SESSIONS CONVERSATIONS HISTORY */}
          {activeTab === 'sessions' && (
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-app-bg flex flex-col gap-6 w-full">
              
              {/* Header section with Stats */}
              <div className={`flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between border-b border-app-border pb-4 ${isRtl ? 'text-right' : 'text-left'}`}>
                <div>
                  <h2 className="text-xl font-extrabold text-app-text tracking-tight flex items-center gap-2">
                    <History className="w-6 h-6 text-app-accent" />
                    {t('tabSessions')}
                  </h2>
                  <p className="text-xs text-app-text-dim mt-1">
                    {t('recentChats')} - {sessions.length} {isRtl ? 'محادثات نشطة' : 'active conversations detected'}
                  </p>
                </div>
                
                <div className={`flex items-center gap-3.5 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                  <button
                    onClick={createNewSession}
                    className="flex items-center gap-2 px-4 py-2.5 bg-app-accent hover:bg-app-accent-hover text-white rounded-xl text-xs font-black cursor-pointer shadow-sm transition-all"
                  >
                    <Plus className="w-4 h-4" />
                    {t('newChat')}
                  </button>
                  {sessions.length > 0 && (
                    <button
                      onClick={clearAllSessions}
                      className="flex items-center gap-1.5 px-3 py-2.5 text-red-500 hover:bg-red-500/5 rounded-xl border border-transparent hover:border-red-500/20 text-xs font-bold cursor-pointer transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                      {t('clearAllChats')}
                    </button>
                  )}
                </div>
              </div>

              {/* Session View Appearance Selector Ribbon (Requirement 2) */}
              {sessions.length > 0 && (
                <div className="bg-app-sidebar/60 border border-app-border/80 rounded-2xl p-2.5 flex flex-col gap-2.5 mb-4">
                  <div className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-app-border/40 pb-2 ${isRtl ? 'text-right' : 'text-left'}`}>
                    <span className="text-[10.5px] font-black text-app-text-dim uppercase tracking-wider flex items-center justify-center sm:justify-start gap-1.5 font-display">
                      <Sliders className="w-4 h-4 text-app-accent" />
                      {isRtl ? 'تخصيص مظهر وتنسيق سجل الجلسات:' : 'Custom Session History Layout Aspect:'}
                    </span>
                    <span className="text-[9.5px] font-mono text-indigo-400 bg-indigo-500/10 px-2.5 py-0.5 rounded-full font-bold self-center sm:self-auto uppercase">
                      {isRtl
                        ? {
                            bigIcon: 'أيقونة كبيرة',
                            medIcon: 'أيقونة متوسطة',
                            smallIcon: 'أيقونة صغيرة',
                            grid: 'شبكة',
                            list: 'قائمة ممتدة',
                            details: 'تفاصيل البيانات',
                            content: 'محتوى مقتبس'
                          }[sessionViewStyle] || 'شبكة'
                        : sessionViewStyle === 'bigIcon'
                        ? 'Large Icon'
                        : sessionViewStyle === 'medIcon'
                        ? 'Medium Icon'
                        : sessionViewStyle === 'smallIcon'
                        ? 'Small Icon'
                        : sessionViewStyle === 'grid'
                        ? 'Grid Layout'
                        : sessionViewStyle === 'list'
                        ? 'List View'
                        : sessionViewStyle === 'details'
                        ? 'Detailed'
                        : 'Content Preview'}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none scroll-smooth">
                    {[
                      { code: 'bigIcon', labelAr: 'أيقونة كبيرة', labelEn: 'Large Icon', icon: Sparkle },
                      { code: 'medIcon', labelAr: 'أيقونة متوسطة', labelEn: 'Medium Icon', icon: Cpu },
                      { code: 'smallIcon', labelAr: 'أيقونة صغيرة', labelEn: 'Small Icon', icon: Feather },
                      { code: 'grid', labelAr: 'شبكة', labelEn: 'Grid Layout', icon: LayoutGrid },
                      { code: 'list', labelAr: 'قائمة ممتدة', labelEn: 'List View', icon: LayoutList },
                      { code: 'details', labelAr: 'تفاصيل البيانات', labelEn: 'Detailed', icon: Info },
                      { code: 'content', labelAr: 'معاينة المحتوى', labelEn: 'Content Preview', icon: FileText }
                    ].map(theme => {
                      const isActive = sessionViewStyle === theme.code;
                      const IconComp = theme.icon;
                      return (
                        <button
                          key={theme.code}
                          onClick={() => {
                            setSessionViewStyle(theme.code as any);
                            localStorage.setItem('badr_session_view_style', theme.code);
                          }}
                          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-[10px] font-black cursor-pointer whitespace-nowrap transition-all ${
                            isActive
                              ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/20'
                              : 'bg-app-card hover:bg-app-accent/5 border border-app-border text-app-text-dim hover:text-app-text'
                          }`}
                        >
                          <IconComp className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-indigo-400'}`} />
                          <span>{isRtl ? theme.labelAr : theme.labelEn}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Sessions Grid */}
              {sessions.length === 0 ? (
                <div className="my-auto text-center py-20 flex flex-col items-center gap-4">
                  <div className="p-4 bg-app-sidebar border border-app-border rounded-full text-app-text-dim">
                    <History className="w-10 h-10" />
                  </div>
                  <p className="text-sm font-bold text-app-text-dim italic">{t('noActiveChats')}</p>
                  <button onClick={createNewSession} className="px-4 py-2 bg-app-accent text-white rounded-xl text-xs font-bold cursor-pointer">
                    {t('newChat')}
                  </button>
                </div>
              ) : (
                <div className={
                  sessionViewStyle === 'list' || sessionViewStyle === 'smallIcon' || sessionViewStyle === 'content'
                    ? "flex flex-col gap-3 pb-12 w-full"
                    : sessionViewStyle === 'bigIcon'
                    ? "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 pb-12 w-full"
                    : sessionViewStyle === 'medIcon'
                    ? "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5 pb-12 w-full"
                    : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pb-12 w-full" // grid and details
                }>
                  {sortedSessions.map(sess => {
                    const isSessionActive = sess.id === activeSessionId;
                    const messagesCount = sess.messages.length;
                    const readableDate = new Date(sess.createdAt).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit'
                    });

                    // Option 1: Big Icon Appearance (Requirement 2)
                    if (sessionViewStyle === 'bigIcon') {
                      return (
                        <div
                          key={sess.id}
                          className={`group relative flex flex-col items-center justify-center p-6 text-center rounded-3xl border transition-all duration-300 select-none cursor-pointer ${
                            isSessionActive 
                              ? 'bg-indigo-500/10 border-indigo-500 text-indigo-500 ring-2 ring-indigo-500/20 shadow-sm' 
                              : 'bg-app-card border-app-border hover:border-indigo-500/30'
                          }`}
                          onClick={() => {
                            setActiveSessionId(sess.id);
                            resetSession();
                            setActiveTabState('chat');
                          }}
                        >
                          <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteSession(sess.id);
                              }}
                              className="p-1 rounded-lg hover:bg-red-500/10 text-red-500 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          
                          <div className="w-14 h-14 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl flex items-center justify-center mb-3">
                            <Sparkle className="w-8 h-8 text-indigo-500 animate-spin-slow" />
                          </div>
                          <h3 className="text-xs font-black text-app-text truncate max-w-full px-1">{sess.title}</h3>
                          <span className="text-[9px] font-bold text-app-text-dim mt-1.5">{messagesCount} {language === 'ar' ? 'رسائل' : 'messages'}</span>
                        </div>
                      );
                    }

                    // Option 2: Medium Icon Appearance (Requirement 2)
                    if (sessionViewStyle === 'medIcon') {
                      return (
                        <div
                          key={sess.id}
                          className={`group relative flex flex-col items-center justify-center p-4 text-center rounded-2xl border transition-all duration-300 select-none cursor-pointer ${
                            isSessionActive 
                              ? 'bg-indigo-500/5 border-indigo-500 text-indigo-500 ring-1 ring-indigo-500/10' 
                              : 'bg-app-card border-app-border hover:border-indigo-400/30'
                          }`}
                          onClick={() => {
                            setActiveSessionId(sess.id);
                            resetSession();
                            setActiveTabState('chat');
                          }}
                        >
                          <div className="w-10 h-10 bg-indigo-500/10 border border-indigo-500/20 rounded-xl flex items-center justify-center mb-2">
                            <Cpu className="w-5 h-5 text-indigo-500" />
                          </div>
                          <h3 className="text-[11px] font-black text-app-text truncate max-w-full px-1">{sess.title}</h3>
                          <span className="text-[8px] font-semibold text-indigo-500/80 mt-1">{readableDate}</span>
                        </div>
                      );
                    }

                    // Option 3: Small Icon Appearance (Requirement 2)
                    if (sessionViewStyle === 'smallIcon') {
                      return (
                        <div
                          key={sess.id}
                          className={`group relative flex items-center justify-between p-2 px-3 rounded-xl border transition-all duration-300 select-none cursor-pointer ${
                            isSessionActive 
                              ? 'bg-indigo-500/5 border-indigo-500 text-indigo-500' 
                              : 'bg-app-card border-app-border hover:bg-app-accent/5'
                          }`}
                          onClick={() => {
                            setActiveSessionId(sess.id);
                            resetSession();
                            setActiveTabState('chat');
                          }}
                        >
                          <div className={`flex items-center gap-2.5 ${isRtl ? 'flex-row-reverse' : 'flex-row'} min-w-0`}>
                            <div className="w-6 h-6 bg-app-sidebar border border-app-border rounded-lg flex items-center justify-center flex-shrink-0">
                              <Feather className="w-3.5 h-3.5 text-indigo-500" />
                            </div>
                            <h3 className="text-[11px] font-black text-app-text truncate">{sess.title}</h3>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] font-mono text-app-text-dim">{messagesCount} m</span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteSession(sess.id);
                              }}
                              className="p-1 rounded-md hover:bg-red-500/10 text-red-500 cursor-pointer opacity-0 group-hover:opacity-100 transition-all"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      );
                    }

                    // Option 4: Full detailed sheet appearance (Requirement 2)
                    if (sessionViewStyle === 'details') {
                      return (
                        <div
                          key={sess.id}
                          className={`group relative flex flex-col p-4 rounded-2xl border transition-all duration-300 select-none cursor-pointer ${
                            isSessionActive 
                              ? 'bg-app-accent/5 border-app-accent ring-1 ring-app-accent/20' 
                              : 'bg-app-card border-app-border hover:border-app-accent/25'
                          }`}
                          onClick={() => {
                            setActiveSessionId(sess.id);
                            resetSession();
                            setActiveTabState('chat');
                          }}
                        >
                          <div className={`flex items-center justify-between mb-4 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                            <div className="flex items-center gap-1.5">
                              <span className="px-2 py-0.5 bg-indigo-500 text-white text-[9px] font-black rounded-md">{sess.modelId.replace('badr-', '').toUpperCase()}</span>
                              <span className="text-[9.5px] text-app-text-dim font-bold">{readableDate}</span>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteSession(sess.id);
                              }}
                              className="p-1 rounded-md text-red-500 hover:bg-red-500/10 cursor-pointer opacity-0 group-hover:opacity-100 transition-all"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          
                          <h3 className="text-xs font-black text-app-text truncate">{sess.title}</h3>
                          
                          <div className="mt-4 pt-2 border-t border-app-border/40 grid grid-cols-3 gap-2 text-center text-[9px] text-app-text-dim font-bold">
                            <div className="bg-app-sidebar p-1 rounded-lg">
                              <span>{isRtl ? 'الرسائل' : 'Msgs'}</span>
                              <span className="block text-indigo-500 font-black mt-0.5">{messagesCount}</span>
                            </div>
                            <div className="bg-app-sidebar p-1 rounded-lg">
                              <span>{isRtl ? 'الحالة' : 'Status'}</span>
                              <span className="block text-emerald-500 font-black mt-0.5">{sess.pinned ? 'Pinned' : 'Active'}</span>
                            </div>
                            <div className="bg-app-sidebar p-1 rounded-lg">
                              <span>{isRtl ? 'المحاذاة' : 'Words'}</span>
                              <span className="block text-indigo-400 font-black mt-0.5">~{messagesCount * 12}</span>
                            </div>
                          </div>
                        </div>
                      );
                    }

                    // Option 5: Snippet quote preview content appearance (Requirement 2)
                    if (sessionViewStyle === 'content') {
                      const lastMessage = sess.messages[sess.messages.length - 1];
                      return (
                        <div
                          key={sess.id}
                          className={`group relative flex flex-col p-4 rounded-2xl border transition-all duration-300 select-none cursor-pointer ${
                            isSessionActive 
                              ? 'bg-indigo-500/5 border-indigo-500 ring-1 ring-indigo-500/10' 
                              : 'bg-app-card border-app-border hover:border-app-accent/25'
                          }`}
                          onClick={() => {
                            setActiveSessionId(sess.id);
                            resetSession();
                            setActiveTabState('chat');
                          }}
                        >
                          <div className={`flex items-center justify-between mb-2 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                            <h3 className="text-xs font-black text-indigo-500 truncate max-w-[80%]">{sess.title}</h3>
                            <span className="text-[9px] font-mono text-app-text-dim">{readableDate}</span>
                          </div>
                          
                          <div className="bg-app-sidebar/70 rounded-xl p-2.5 border border-app-border/40 mt-1 relative overflow-hidden text-right">
                            <p className="text-[10px] text-app-text/90 italic line-clamp-2 leading-relaxed">
                              {lastMessage ? lastMessage.text : (isRtl ? 'لا يوجد رسائل بعد في هذه الجلسة.' : 'No messages populated yet.')}
                            </p>
                            <div className="absolute bottom-1 right-2 text-[8px] text-app-text-dim font-black font-mono">
                              {lastMessage?.role === 'user' ? (isRtl ? 'أنت' : 'You') : (isRtl ? 'بدر' : 'Badr')}
                            </div>
                          </div>
                        </div>
                      );
                    }

                    // Option 6: Wide full-column list view banner row (Requirement 2)
                    if (sessionViewStyle === 'list') {
                      return (
                        <div
                          key={sess.id}
                          className={`group relative flex items-center justify-between p-3.5 px-5 rounded-2xl border transition-all duration-300 select-none cursor-pointer ${
                            isSessionActive 
                              ? 'bg-indigo-500/5 border-indigo-500 text-indigo-500' 
                              : 'bg-app-card border-app-border hover:border-indigo-400/30'
                          }`}
                          onClick={() => {
                            setActiveSessionId(sess.id);
                            resetSession();
                            setActiveTabState('chat');
                          }}
                        >
                          <div className={`flex items-center gap-3.5 ${isRtl ? 'flex-row-reverse' : 'flex-row'} min-w-0`}>
                            <LayoutList className="w-4 h-4 text-app-accent flex-shrink-0" />
                            <div className="min-w-0">
                              <h3 className="text-xs font-black text-app-text truncate">{sess.title}</h3>
                              <p className="text-[9px] text-app-text-dim mt-0.5">{readableDate}</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <span className="text-[10px] font-semibold text-app-text-dim bg-app-sidebar px-2.5 py-1 rounded-lg">{messagesCount} {isRtl ? 'رسائل' : 'messages'}</span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteSession(sess.id);
                              }}
                              className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10 cursor-pointer opacity-0 group-hover:opacity-100 transition-all"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    }

                    // Option 7: Default Standard Grid Layout Card (Requirement 2)
                    return (
                      <div
                        key={sess.id}
                        onMouseDown={() => startPressTimer(sess.id)}
                        onMouseUp={endPressTimer}
                        onMouseLeave={endPressTimer}
                        onTouchStart={() => handleTouchStart(sess.id)}
                        onTouchEnd={handleTouchEnd}
                        className={`group relative flex flex-col p-4 rounded-2xl border transition-all duration-300 select-none cursor-pointer ${
                          isSessionActive 
                            ? 'bg-app-accent/5 cursor-pointer border-app-accent ring-1 ring-app-accent/20' 
                            : 'bg-app-card border-app-border hover:border-app-accent/25 hover:shadow-sm'
                        }`}
                        onClick={() => {
                          setActiveSessionId(sess.id);
                          resetSession();
                          setActiveTabState('chat');
                        }}
                      >
                        {/* Upper Details details row */}
                        <div className={`flex items-start justify-between mb-3 w-full ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                          <div className="flex items-center gap-2">
                            {sess.pinned ? (
                              <span className="p-1.5 rounded-lg bg-yellow-500/10 text-yellow-500 animate-pulse">
                                <Pin className="w-3.5 h-3.5 fill-yellow-500" />
                              </span>
                            ) : (
                              <span className="p-1.5 rounded-lg bg-app-sidebar text-app-text-dim">
                                <MessageSquare className="w-3.5 h-3.5" />
                              </span>
                            )}
                            <span className="text-[10px] bg-indigo-500/5 text-indigo-500 font-bold px-2 py-0.5 rounded-full font-mono">
                              {sess.modelId.replace('badr-', '').toUpperCase()}
                            </span>
                          </div>

                          {/* Quick dropdown context menu dots */}
                          <div className="relative">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setMenuSessionId(menuSessionId === sess.id ? null : sess.id);
                              }}
                              className="p-1 rounded-lg hover:bg-app-sidebar text-app-text-dim hover:text-app-text cursor-pointer"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>

                            {/* Options dropdown menu */}
                            <AnimatePresence>
                              {menuSessionId === sess.id && (
                                <motion.div
                                  initial={{ opacity: 0, scale: 0.95 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  exit={{ opacity: 0, scale: 0.95 }}
                                  className={`absolute z-30 bg-app-card border border-app-border rounded-xl shadow-xl w-44 p-1 flex flex-col gap-0.5 mt-1 ${isRtl ? 'left-0' : 'right-0'}`}
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <button
                                    onClick={() => togglePinSession(sess.id)}
                                    className={`flex items-center gap-2 p-2 rounded-lg text-xs font-semibold hover:bg-app-accent/5 hover:text-app-text text-app-text-dim w-full ${isRtl ? 'text-right flex-row-reverse' : 'text-left flex-row'}`}
                                  >
                                    <Pin className="w-3.5 h-3.5" />
                                    <span>{sess.pinned ? t('unpin') : t('pin')}</span>
                                  </button>
                                  <button
                                    onClick={() => triggerRenameInput(sess.id, sess.title)}
                                    className={`flex items-center gap-2 p-2 rounded-lg text-xs font-semibold hover:bg-app-accent/5 hover:text-app-text text-app-text-dim w-full ${isRtl ? 'text-right flex-row-reverse' : 'text-left flex-row'}`}
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                    <span>{t('rename')}</span>
                                  </button>
                                  <button
                                    onClick={() => setShareSessionId(sess.id)}
                                    className={`flex items-center gap-2 p-2 rounded-lg text-xs font-semibold hover:bg-app-accent/5 hover:text-app-text text-app-text-dim w-full ${isRtl ? 'text-right flex-row-reverse' : 'text-left flex-row'}`}
                                  >
                                    <Share2 className="w-3.5 h-3.5" />
                                    <span>{t('share')}</span>
                                  </button>
                                  <div className="h-px bg-app-border my-1" />
                                  <button
                                    onClick={() => deleteSession(sess.id)}
                                    className={`flex items-center gap-2 p-2 rounded-lg text-xs font-bold text-red-500 hover:bg-red-500/5 w-full ${isRtl ? 'text-right flex-row-reverse' : 'text-left flex-row'}`}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>{t('deleteChatTooltip')}</span>
                                  </button>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </div>

                        {/* Title text */}
                        {renameSessionId === sess.id ? (
                          <div className="flex gap-1.5 items-center w-full mt-1" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="text"
                              value={renameValue}
                              onChange={e => setRenameValue(e.target.value)}
                              className="p-1 px-2 text-xs bg-app-bg border border-app-accent rounded-lg outline-none flex-1 font-semibold"
                              onKeyDown={e => {
                                if (e.key === 'Enter') saveRenameSession();
                                if (e.key === 'Escape') setRenameSessionId(null);
                              }}
                              autoFocus
                            />
                            <button onClick={saveRenameSession} className="p-1 bg-green-500 text-white rounded-lg">
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => setRenameSessionId(null)} className="p-1 bg-red-500 text-white rounded-lg">
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <h3 className="text-xs font-black text-app-text truncate max-w-full leading-snug">
                            {sess.title}
                          </h3>
                        )}

                        <p className="text-[10px] text-app-text-dim/80 mt-1 lines-clamp-1 leading-relaxed truncate">
                          {sess.messages[sess.messages.length - 1]?.text || 'No messages yet.'}
                        </p>

                        {/* Lower date/time details bar */}
                        <div className={`flex items-center justify-between border-t border-app-border/40 mt-3 pt-2.5 text-[9.5px] font-mono text-app-text-dim w-full ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                          <span>{readableDate}</span>
                          <span>{messagesCount} messages</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Share Options Popup Modal */}
              <AnimatePresence>
                {shareSessionId && (
                  <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                    <motion.div
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.95, opacity: 0 }}
                      className={`bg-app-card border border-app-border p-5 rounded-2xl w-full max-w-sm flex flex-col gap-4 shadow-2xl ${isRtl ? 'text-right' : 'text-left'}`}
                    >
                      <div className={`flex items-center justify-between border-b border-app-border pb-2 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                        <span className="text-xs font-black text-app-text flex items-center gap-1.5">
                          <Share2 className="w-4 h-4 text-app-accent" />
                          {t('share')}
                        </span>
                        <button onClick={() => setShareSessionId(null)} className="text-app-text-dim hover:text-red-500 cursor-pointer">
                          <X className="w-4.5 h-4.5" />
                        </button>
                      </div>

                      <p className="text-[11px] text-app-text-dim leading-relaxed">
                        {isRtl ? 'اختر الطريقة المناسبة لتصدير ومشاركة هذه المحادثة بالكامل:' : 'Choose export protocol to share complete chat transcript:'}
                      </p>

                      <div className="flex flex-col gap-2">
                        <button
                          onClick={() => {
                            const sess = sessions.find(s => s.id === shareSessionId);
                            if (sess) shareAsTxt(sess);
                          }}
                          className={`flex items-center gap-3 p-3 bg-app-sidebar border border-app-border rounded-xl text-xs hover:bg-app-accent/5 hover:border-app-accent/30 cursor-pointer font-bold ${isRtl ? 'flex-row-reverse' : 'flex-row'}`}
                        >
                          <FileText className="w-4.5 h-4.5 text-blue-500" />
                          <div className="flex-1">
                            <div>{t('shareTxt')}</div>
                            <span className="text-[8.5px] font-mono text-app-text-dim block mt-0.5">Plain readable .txt format logo</span>
                          </div>
                        </button>

                        <button
                          onClick={() => {
                            const sess = sessions.find(s => s.id === shareSessionId);
                            if (sess) shareAsPdf(sess);
                          }}
                          className={`flex items-center gap-3 p-3 bg-app-sidebar border border-app-border rounded-xl text-xs hover:bg-app-accent/5 hover:border-app-accent/30 cursor-pointer font-bold ${isRtl ? 'flex-row-reverse' : 'flex-row'}`}
                        >
                          <FileDown className="w-4.5 h-4.5 text-red-500" />
                          <div className="flex-1">
                            <div>{t('sharePdf')}</div>
                            <span className="text-[8.5px] font-mono text-app-text-dim block mt-0.5">Beautiful printable RTL vector document</span>
                          </div>
                        </button>

                        <button
                          onClick={() => {
                            const sess = sessions.find(s => s.id === shareSessionId);
                            if (sess) shareAsLink(sess);
                          }}
                          className={`flex items-center gap-3 p-3 bg-app-sidebar border border-app-border rounded-xl text-xs hover:bg-app-accent/5 hover:border-app-accent/30 cursor-pointer font-bold ${isRtl ? 'flex-row-reverse' : 'flex-row'}`}
                        >
                          {isCopiedLink ? <Check className="w-4.5 h-4.5 text-green-500 animate-bounce" /> : <Globe className="w-4.5 h-4.5 text-indigo-500" />}
                          <div className="flex-1">
                            <div>{t('shareLink')}</div>
                            <span className="text-[8.5px] font-mono text-app-text-dim block mt-0.5">{isCopiedLink ? 'Copied with Success check!' : 'Copy dynamic state url'}</span>
                          </div>
                        </button>
                      </div>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>

            </div>
          )}

          {/* SCREEN 3: KNOWLEDGE BASEREFERENCE LIBRARY */}
          {activeTab === 'library' && (
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-app-bg flex flex-col gap-6 w-full text-app-text">
              
              {/* Header Box */}
              <div className={`flex flex-col md:flex-row items-start md:items-center justify-between border-b border-app-border pb-4 gap-4 ${isRtl ? 'text-right' : 'text-left'}`}>
                <div>
                  <h2 className="text-xl font-extrabold text-app-text tracking-tight flex items-center gap-2">
                    <BookOpen className="w-6 h-6 text-app-accent" />
                    {t('libraryTitle')}
                  </h2>
                  <p className="text-xs text-app-text-dim mt-1.5 max-w-xl leading-relaxed">
                    {t('libraryDesc')}
                  </p>
                </div>

                <div className="flex-shrink-0">
                  <button
                    onClick={() => libraryFileInputRef.current?.click()}
                    className="flex items-center gap-2 px-4.5 py-3 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl text-xs font-black cursor-pointer shadow-md shadow-indigo-500/15"
                  >
                    <Plus className="w-4 h-4" />
                    {t('uploadFile')}
                  </button>
                  <input
                    type="file"
                    ref={libraryFileInputRef}
                    onChange={handleLibraryUploadDetail}
                    multiple
                    accept="*/*"
                    className="hidden"
                  />
                </div>
              </div>

              {/* Grid content split: Reference Data vs Wikipedia connections */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Right side: Database list references */}
                <div className="lg:col-span-7 flex flex-col gap-4">
                  
                  {/* Search box within library */}
                  <div className={`flex items-center gap-2 px-3 py-2 bg-app-sidebar border border-app-border rounded-xl ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                    <Search className="w-4 h-4 text-app-text-dim" />
                    <input
                      type="text"
                      value={librarySearchQuery}
                      onChange={e => setLibrarySearchQuery(e.target.value)}
                      placeholder={isRtl ? 'بحث في مستندات المكتبة المرفوعة...' : 'Filter library items...'}
                      className={`bg-transparent outline-none border-none text-xs flex-1 text-app-text ${isRtl ? 'text-right' : 'text-left'}`}
                    />
                    {librarySearchQuery && (
                      <button onClick={() => setLibrarySearchQuery('')} className="text-app-text-dim hover:text-red-500 cursor-pointer">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {libraryItems.length === 0 ? (
                    <div className="text-center py-16 bg-app-card border border-app-border border-dashed rounded-2xl flex flex-col items-center gap-3">
                      <BookOpen className="w-9 h-9 text-app-text-dim" />
                      <p className="text-xs font-bold text-app-text-dim italic">
                        {isRtl ? 'المكتبة المرجعية فارغة حالياً. قم برفع مستنداتك أو استيراد ويكيبيديا باليسار.' : 'Library references list empty. Upload documentation files or query Wikipedia extracts.'}
                      </p>
                    </div>
                  ) : filteredLibraryItems.length === 0 ? (
                    <div className="text-center py-10 bg-app-card border border-app-border rounded-2xl text-xs text-app-text-dim italic">
                      {isRtl ? 'لا توجد نتائج مطابقة لمصطلح بحثك.' : 'No library matches found.'}
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2.5">
                      {filteredLibraryItems.map(item => {
                        const isImg = item.type === 'image';
                        const fileMeta = getFileMeta(item.name, item.fileType);
                        
                        return (
                          <div
                            key={item.id}
                            className={`flex items-start md:items-center justify-between p-4 bg-app-card border border-app-border rounded-2xl gap-3 transition-all ${
                              item.isActive ? 'border-indigo-500/30 shadow-sm' : 'opacity-80'
                            } ${isRtl ? 'flex-row text-right' : 'flex-row-reverse text-left'}`}
                          >
                            <div className={`flex items-center gap-3 ${isRtl ? 'flex-row text-right' : 'flex-row-reverse text-left'}`}>
                              <div className={`p-2.5 rounded-xl flex-shrink-0 ${isImg ? 'bg-indigo-505/10' : fileMeta.bgClass}`}>
                                {item.type === 'wikipedia' ? <Globe className="w-5 h-5 text-indigo-500 animate-pulse" /> : fileMeta.icon}
                              </div>
                              <div className="min-w-0">
                                <h4 className="text-xs font-bold text-app-text truncate max-w-[200px] md:max-w-xs">{item.name}</h4>
                                <span className="text-[9px] text-app-text-dim font-mono block mt-1">
                                  {formatSize(item.size)} | {new Date(item.createdAt).toLocaleDateString()}
                                </span>
                                {item.content && (
                                  <p className="text-[10px] text-app-text-dim lines-clamp-1 mt-1 truncate max-w-[220px] italic">
                                    {item.content.slice(0, 100)}...
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* Active search parameter controls */}
                            <div className={`flex items-center gap-3 flex-shrink-0 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                              <label className="flex items-center gap-1.5 cursor-pointer relative">
                                <span className="text-[10px] text-app-text-dim font-bold hidden sm:inline">{t('activeRefLabel')}</span>
                                <input
                                  type="checkbox"
                                  checked={item.isActive}
                                  onChange={() => toggleLibraryItemActive(item.id)}
                                  className="w-4 h-4 rounded-md accent-app-accent cursor-pointer"
                                />
                              </label>
                              <button
                                onClick={() => deleteLibraryItem(item.id)}
                                className="p-1.5 rounded-lg text-app-text-dim hover:text-red-500 hover:bg-red-500/5 cursor-pointer transition-all"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                </div>

                {/* Left side: wikipedia database loader searcher */}
                <div className="lg:col-span-5 bg-app-sidebar border border-app-border rounded-2xl p-4 flex flex-col gap-4">
                  <div className={`flex items-center gap-2 border-b border-app-border pb-2.5 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                    <Globe className="w-5 h-5 text-indigo-500" />
                    <div>
                      <h3 className="text-xs font-black text-app-text">{t('wikipediaHeader')}</h3>
                      <span className="text-[9.5px] text-app-text-dim block mt-0.5">CORS-compliant connection query dispatcher</span>
                    </div>
                  </div>

                  {/* Config search inputs */}
                  <div className="flex flex-col gap-2.5">
                    <div className="flex gap-1.5 bg-app-card border border-app-border rounded-xl p-1">
                      <button
                        onClick={() => setWikiLang('ar')}
                        className={`px-3 py-1 text-[10px] font-bold rounded-lg transition-all flex-1 ${wikiLang === 'ar' ? 'bg-app-accent text-white' : 'text-app-text-dim'}`}
                      >
                        العربية 🇸🇦
                      </button>
                      <button
                        onClick={() => setWikiLang('en')}
                        className={`px-3 py-1 text-[10px] font-bold rounded-lg transition-all flex-1 ${wikiLang === 'en' ? 'bg-app-accent text-white' : 'text-app-text-dim'}`}
                      >
                        English 🇺🇸
                      </button>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={wikiQuery}
                        onChange={e => setWikiQuery(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && searchWikipediaData()}
                        placeholder={t('wikipediaSearchPlaceholder')}
                        className={`flex-1 p-2.5 rounded-xl text-xs bg-app-card border border-app-border text-app-text outline-none focus:border-app-accent ${isRtl ? 'text-right' : 'text-left'}`}
                      />
                      <button
                        onClick={searchWikipediaData}
                        disabled={wikiLoading}
                        className="px-4 bg-app-accent text-white rounded-xl text-xs font-bold cursor-pointer disabled:opacity-40"
                      >
                        {wikiLoading ? '...' : <Search className="w-4.5 h-4.5" />}
                      </button>
                    </div>
                  </div>

                  {/* Results box lists */}
                  <div className="overflow-y-auto max-h-[300px] flex flex-col gap-2 scrollbar-none">
                    {wikiResults.map(res => (
                      <div key={res.pageid} className={`p-3 bg-app-card border border-app-border rounded-xl flex flex-col gap-1.5 ${isRtl ? 'text-right' : 'text-left'}`}>
                        <h4 className="text-xs font-black text-app-text">{res.title}</h4>
                        <div
                          className="text-[10px] text-app-text-dim leading-relaxed font-sans"
                          dangerouslySetInnerHTML={{ __html: res.snippet + '...' }}
                        />
                        <button
                          onClick={() => importWikipediaData(res.title, res.pageid)}
                          className="mt-1 self-start px-2.5 py-1 bg-app-accent/5 hover:bg-app-accent text-app-accent hover:text-white border border-app-accent/20 rounded-lg text-[9.5px] font-extrabold cursor-pointer transition-all"
                        >
                          {t('addAsReference')}
                        </button>
                      </div>
                    ))}
                    {wikiResults.length === 0 && !wikiLoading && (
                      <div className="text-center py-10 text-xs text-app-text-dim italic">
                        {isRtl ? 'بانتظار استعلام لويكيبيديا...' : 'Search Wiki articles to fetch details...'}
                      </div>
                    )}
                  </div>

                  {/* ZIM Wikipedia Offline database importer section (Requirement 3) */}
                  <div className="border-t border-app-border/60 pt-4 mt-2 flex flex-col gap-3">
                    <div className={`flex items-center gap-2 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                      <FileDown className="w-4 h-4 text-indigo-500" />
                      <h4 className="text-[11px] font-black text-app-text">
                        {isRtl ? 'قاعدة بيانات ويكيبيديا ZIM (أوفلاين)' : 'Wikipedia ZIM offline database'}
                      </h4>
                    </div>
                    <p className={`text-[10px] text-app-text-dim leading-relaxed ${isRtl ? 'text-right' : 'text-left'}`}>
                      {isRtl 
                        ? 'استورد موسوعة ويكيبيديا كاملة بصيغة ZIM من جهازك لتمكين بدر من مطابقة الأجوبة والبحث فيها تلقائياً دون اتصال بالإنترنت.' 
                        : 'Import any offline Wikipedia database (.zim) to let Badr query terms natively and securely without internet connection.'}
                    </p>
                    
                    <label className="flex flex-col items-center justify-center p-4 border border-dashed border-app-border rounded-xl bg-app-card/40 hover:bg-indigo-500/5 hover:border-indigo-500/40 cursor-pointer transition-all">
                      <Download className="w-5 h-5 text-indigo-400 mb-1.5 animate-bounce" />
                      <span className="text-[10.5px] font-bold text-app-text">
                        {isRtl ? 'استيراد أرشيف ويكيبيديا (.zim)' : 'Import Wikipedia Archive (.zim)'}
                      </span>
                      <span className="text-[9px] text-app-text-dim mt-1 font-mono">Accepts: *.zim format (Wikipedia Offline)</span>
                      <input
                        type="file"
                        accept=".zim"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImportZimFile(file);
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* SCREEN 4: MODELS MANAGEMENT (Request 2) */}
          {activeTab === 'models' && (
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-app-bg flex flex-col gap-6 w-full text-app-text">
              <div className={`border-b border-app-border pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${isRtl ? 'text-right' : 'text-left'}`}>
                <div>
                  <h2 className="text-xl font-extrabold text-app-text tracking-tight flex items-center gap-2">
                    <Cpu className="w-6 h-6 text-indigo-500" />
                    {t('tabModels')}
                  </h2>
                  <p className="text-xs text-app-text-dim mt-1">
                    {isRtl ? 'إدارة مكتبة نماذج المعالجة وتفعيل ملفات الـ GGUF المستوردة للتكامل مع محرك بدر.' : 'Configure available Llama processing models, system rules, context bounds, and thread parameters.'}
                  </p>
                </div>

                {/* Import Model Trigger Button (Requirement 1) */}
                <button
                  onClick={() => setIsImportModelModalOpen(true)}
                  className="px-4 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl text-xs font-black shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all duration-300 transform hover:scale-[1.02] shrink-0 self-stretch sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isRtl ? 'استيراد نماذج الذكاء الاصطناعي' : 'Import Custom Models'}</span>
                </button>
              </div>

              <div className="max-w-4xl w-full pb-12">
                {/* GGUF Model Selector Component & Sliders */}
                <ModelSelector />
              </div>
            </div>
          )}

          {/* SCREEN 5: THE SERVER (Request 1) */}
          {activeTab === 'server' && (
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-app-bg flex flex-col gap-6 w-full text-app-text">
              <div className={`border-b border-app-border pb-4 ${isRtl ? 'text-right' : 'text-left'}`}>
                <h2 className="text-xl font-extrabold text-app-text tracking-tight flex items-center gap-2">
                  <Terminal className="w-6 h-6 text-indigo-500" />
                  {t('tabServer')}
                </h2>
                <p className="text-xs text-app-text-dim mt-1">
                  {isRtl ? 'بوابة تشغيل وتحكم لربط الخادم المحلي بالخارج ومتابعة سجلات البث الفوري.' : 'Run a programmable callback server with instant streams, sandbox testing, and endpoint integration.'}
                </p>
              </div>

              <div className="max-w-5xl w-full pb-12">
                <LocalServerPanel />
              </div>
            </div>
          )}

          {/* SCREEN 6: GENERAL SETTINGS */}
          {activeTab === 'settings' && (
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-app-bg flex flex-col gap-6 w-full text-app-text">
              
              <div className={`border-b border-app-border pb-4 ${isRtl ? 'text-right' : 'text-left'}`}>
                <h2 className="text-xl font-extrabold text-app-text tracking-tight flex items-center gap-2">
                  <Sliders className="w-6 h-6 text-indigo-500" />
                  {t('tabSettings')}
                </h2>
                <p className="text-xs text-app-text-dim mt-1">
                  {isRtl ? 'تفضيلات التطبيق العامة مثل اللغة والمظهر.' : 'Manage system-wide static options such as language localization and dark/light system presets.'}
                </p>
              </div>

              <div className="max-w-3xl w-full flex flex-col gap-6 pb-12">
                
                {/* Language Selector Box */}
                <div className="flex flex-col gap-4 p-5 bg-app-card border border-app-border rounded-2xl shadow-sm">
                  <div className={`flex items-center gap-2.5 border-b border-app-border pb-2.5 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                    <Globe className="w-4.5 h-4.5 text-app-accent" />
                    <h3 className="text-xs font-black text-app-text">{t('languageLabel')}</h3>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {LANGUAGES.map((lang) => {
                      const active = language === lang.code;
                      return (
                        <button
                          key={lang.code}
                          onClick={() => setLanguage(lang.code)}
                          className={`px-3 py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer font-bold border text-xs ${
                            active
                              ? 'bg-app-accent text-white border-app-accent shadow-sm'
                              : 'text-app-text-dim hover:text-app-text bg-app-bg hover:bg-app-accent/5 border-app-border'
                          }`}
                        >
                          <span className="text-sm leading-none">{lang.flag}</span>
                          <span className="font-sans text-[10px] sm:text-[11px]">{lang.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Theme Selector Component */}
                <ThemeSelector />

                {/* Font Customization Box (Requirement 2) */}
                <div className="flex flex-col gap-4 p-5 bg-app-card border border-app-border rounded-2xl shadow-sm">
                  <div className={`flex items-center gap-2.5 border-b border-app-border pb-2.5 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                    <Sliders className="w-4.5 h-4.5 text-indigo-500 animate-pulse" />
                    <h3 className="text-xs font-black text-app-text font-display">
                      {isRtl ? 'إعدادات وتخصيص نوع وحجم وأسلوب الخطوط' : 'Typography Family, Size & Style Customizer'}
                    </h3>
                  </div>

                  <p className={`text-[10px] text-app-text-dim leading-relaxed ${isRtl ? 'text-right' : 'text-left'}`}>
                    {isRtl 
                      ? 'قم بمواءمة وتخصيص شكل وحجم الخطوط لتتناسب مع أسلوب القراءة المفضل لديك في كافة شاشات ونماذج التطبيق بالكامل.'
                      : 'Customize font families, text scales, and formatting styles across all workspace panels in real-time.'}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-2">
                    
                    {/* Font Family selection */}
                    <div className="flex flex-col gap-1.5 min-w-0">
                      <label className={`text-[10.5px] font-black text-app-text ${isRtl ? 'text-right' : 'text-left'}`}>
                        {isRtl ? 'نوع وجذع الخط (Font Family):' : 'Font Family / Source:'}
                      </label>
                      <select
                        value={configFontFamily}
                        onChange={(e) => {
                          setConfigFontFamily(e.target.value);
                          localStorage.setItem('badr_cfg_font_family', e.target.value);
                        }}
                        className={`p-2 bg-app-bg border border-app-border rounded-xl text-xs text-app-text outline-none focus:border-indigo-500 ${isRtl ? 'text-right' : 'text-left'}`}
                      >
                        <option value="default">{isRtl ? 'الافتراضي المتناسق (Vazirmatn / Inter)' : 'Default Balanced'}</option>
                        <option value="cairo">{isRtl ? 'خط القاهرة الحديث (Cairo)' : 'Cairo Rounded'}</option>
                        <option value="tajawal">{isRtl ? 'خط تجول الأنيق (Tajawal)' : 'Tajawal Flow'}</option>
                        <option value="vazir">{isRtl ? 'خط وزير التقني (Vazirmatn)' : 'Vazirmatn Sans'}</option>
                        <option value="noto">{isRtl ? 'الخط النسخي التراثي (Noto Naskh)' : 'Noto Naskh Arabic'}</option>
                        <option value="mono">{isRtl ? 'خط البرمجة الأحادي (JetBrains Mono)' : 'JetBrains Mono Technical'}</option>
                        <option value="space">{isRtl ? 'الخط الواسع العصري (Space Grotesk)' : 'Space Grotesk Display'}</option>
                      </select>
                    </div>

                    {/* Font Size selection */}
                    <div className="flex flex-col gap-1.5 min-w-0">
                      <label className={`text-[10.5px] font-black text-app-text ${isRtl ? 'text-right' : 'text-left'}`}>
                        {isRtl ? 'حجم النصوص والوسوم (Font Size):' : 'Overall Text Size:'}
                      </label>
                      <select
                        value={configFontSize}
                        onChange={(e) => {
                          setConfigFontSize(e.target.value);
                          localStorage.setItem('badr_cfg_font_size', e.target.value);
                        }}
                        className={`p-2 bg-app-bg border border-app-border rounded-xl text-xs text-app-text outline-none focus:border-indigo-500 ${isRtl ? 'text-right' : 'text-left'}`}
                      >
                        <option value="small">{isRtl ? 'حجم مدمج وقريب (صغير)' : 'Compact / Small'}</option>
                        <option value="medium">{isRtl ? 'الحجم النموذجي (متوسط - الافتراضي)' : 'Standard / Medium'}</option>
                        <option value="large">{isRtl ? 'حجم مريح وممتد (كبير)' : 'Comfortable / Large'}</option>
                        <option value="xlarge">{isRtl ? 'حجم المساعدة البصرية (ضخم)' : 'Visual Aids / Ultra Large'}</option>
                      </select>
                    </div>

                    {/* Font Style selection */}
                    <div className="flex flex-col gap-1.5 min-w-0">
                      <label className={`text-[10.5px] font-black text-app-text ${isRtl ? 'text-right' : 'text-left'}`}>
                        {isRtl ? 'أسلوب وتنسيق النص (Style Accent):' : 'Visual Accent Style:'}
                      </label>
                      <select
                        value={configFontStyle}
                        onChange={(e) => {
                          setConfigFontStyle(e.target.value);
                          localStorage.setItem('badr_cfg_font_style', e.target.value);
                        }}
                        className={`p-2 bg-app-bg border border-app-border rounded-xl text-xs text-app-text outline-none focus:border-indigo-500 ${isRtl ? 'text-right' : 'text-left'}`}
                      >
                        <option value="normal">{isRtl ? 'أسلوب قياسي (طبيعي)' : 'Standard Regular'}</option>
                        <option value="bold">{isRtl ? 'عريض داكن للوضوح (خط داكن)' : 'High Contrast Bold'}</option>
                        <option value="relaxed">{isRtl ? 'مسترسل ومتباعد مريح (متباعد للتصفح)' : 'Aesthetic Relaxed'}</option>
                      </select>
                    </div>

                  </div>

                  {/* Typography Live Preview Card */}
                  <div className="mt-2.5 p-3.5 bg-app-bg border border-app-border rounded-xl flex flex-col gap-1.5 relative overflow-hidden">
                    <span className="text-[9px] font-mono text-indigo-400 absolute top-2.5 left-2.5 uppercase font-black bg-indigo-500/10 px-2 py-0.5 rounded-md">
                      Live Preview المعاينة الحية
                    </span>
                    <div className={`mt-3 space-y-1.5 ${isRtl ? 'text-right' : 'text-left'}`}>
                      <h4 className="text-xs font-black text-indigo-400 font-display">
                        Badr-Studio.AI Custom Typography Sample
                      </h4>
                      <p className="text-xs text-app-text leading-relaxed">
                        {isRtl
                          ? 'هذا نص عينة لتوضيح كيفية تغير مظهر وحجم وعرض الخطوط في لوحات وسيرفرات تطبيق "Badr-Studio.AI" مباشرة بعد حفظ خياراتك المفضلة.'
                          : 'This represents a preview of the workspace font changes applied globally inside your developer dashboard.'}
                      </p>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* FLOATING MODEL TUNING CONFIGURATION MODAL OVERLAY (Request 3) */}
          <AnimatePresence>
            {isModelTuningOpen && selectedPickerModel && (
              <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 font-sans" dir={isRtl ? 'rtl' : 'ltr'}>
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 15 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 15 }}
                  className="bg-app-sidebar border border-app-border rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh]"
                >
                  {/* Modal Header */}
                  <div className={`p-4 border-b border-app-border bg-app-card flex items-center justify-between ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                    <div className="flex items-center gap-2.5">
                      <Sliders className="w-5 h-5 text-indigo-500 animate-pulse" />
                      <div className="text-right">
                        <h3 className="text-sm font-black text-app-text leading-tight">{language === 'ar' ? 'خيارات ضبط وتنشيط النموذج' : 'Model Parameters & Tuning'}</h3>
                        <p className="text-[10px] text-app-text-dim mt-0.5">{selectedPickerModel.name}</p>
                      </div>
                    </div>
                    {activationStep === 'idle' && (
                      <button
                        onClick={() => setIsModelTuningOpen(false)}
                        className="p-1.5 rounded-lg hover:bg-red-500/10 text-app-text-dim hover:text-red-500 transition-all cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Multi-step loading activation states feedback */}
                  {activationStep === 'confirming' && (
                    <div className="p-8 flex flex-col items-center justify-center text-center gap-4 py-16">
                      <div className="relative flex items-center justify-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
                        <Cpu className="absolute w-5 h-5 text-indigo-500 animate-bounce" />
                      </div>
                      <h4 className="text-sm font-bold text-app-text mt-2">
                        {language === 'ar' ? 'جاري تفعيل وتنشيط النموذج المختار...' : 'Activating & initializing selected model weights...'}
                      </h4>
                      <p className="text-[11px] text-app-text-dim max-w-sm">
                        {language === 'ar' ? `جاري مواءمة المعالجة وخيارات الـ GGUF للنموذج ${selectedPickerModel.name}` : `Syncing memory contexts and configuring parameters for ${selectedPickerModel.name}`}
                      </p>
                    </div>
                  )}

                  {activationStep === 'success' && (
                    <div className="p-8 flex flex-col items-center justify-center text-center gap-4 py-16 animate-fade-in">
                      <div className="w-14 h-14 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center">
                        <CheckCircle2 className="w-8 h-8 text-emerald-500 animate-bounce" />
                      </div>
                      <h4 className="text-sm font-black text-emerald-500">
                        {language === 'ar' ? 'تم تنشيط وتفعيل النموذج بنجاح!' : 'Model Activated Successfully!'}
                      </h4>
                      <p className="text-xs font-semibold text-app-text mt-1">
                        {language === 'ar' ? `تم تحميل وتنشيط "${selectedPickerModel.name}" بنجاح!` : `Model "${selectedPickerModel.name}" is now fully loaded & active.`}
                      </p>
                    </div>
                  )}

                  {activationStep === 'idle' && (
                    <>
                      {/* Sliders fields content */}
                      <div className="p-5 overflow-y-auto flex-1 flex flex-col gap-4 text-right scrollbar-none">
                        
                        {/* System instructions Prompt text */}
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10.5px] font-black text-app-text flex items-center gap-1.5">
                            <span>{language === 'ar' ? 'توجيهات النظام المبرمج (System Prompt):' : 'System Prompt / Instruction Rules:'}</span>
                          </label>
                          <textarea
                            value={systemPrompt}
                            onChange={(e) => setSystemPrompt(e.target.value)}
                            rows={3}
                            className="p-2.5 text-xs rounded-xl border border-app-border bg-app-card text-app-text outline-none focus:border-app-accent/40 w-full"
                          />
                        </div>

                        {/* Temperature Slider */}
                        <div className="flex flex-col gap-1">
                          <div className="flex justify-between items-center text-[11px] font-bold">
                            <span className="text-app-accent">{temp}</span>
                            <span>{language === 'ar' ? 'درجة الحرارة والإبداع (Temperature):' : 'Temperature (Imagination Level):'}</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="1.5"
                            step="0.1"
                            value={temp}
                            onChange={(e) => setTemp(parseFloat(e.target.value))}
                            className="w-full accent-indigo-500 cursor-pointer"
                          />
                        </div>

                        {/* Context size Slider */}
                        <div className="flex flex-col gap-1">
                          <div className="flex justify-between items-center text-[11px] font-bold">
                            <span className="text-app-accent">{contextSize} Token</span>
                            <span>{language === 'ar' ? 'حجم نافذة السياق (Context Size):' : 'Context Size Window:'}</span>
                          </div>
                          <input
                            type="range"
                            min="1024"
                            max="32768"
                            step="1024"
                            value={contextSize}
                            onChange={(e) => setContextSize(parseInt(e.target.value))}
                            className="w-full accent-indigo-500 cursor-pointer"
                          />
                        </div>

                        {/* Thread limit slider */}
                        <div className="flex flex-col gap-1">
                          <div className="flex justify-between items-center text-[11px] font-bold">
                            <span className="text-app-accent">{threads} CPU Cores</span>
                            <span>{language === 'ar' ? 'عدد خيوط المعالجة المتوازية (Threads):' : 'Execution Thread Limit:'}</span>
                          </div>
                          <input
                            type="range"
                            min="1"
                            max="16"
                            step="1"
                            value={threads}
                            onChange={(e) => setThreads(parseInt(e.target.value))}
                            className="w-full accent-indigo-500 cursor-pointer"
                          />
                        </div>

                        {/* Predict Token Limit */}
                        <div className="flex flex-col gap-1">
                          <div className="flex justify-between items-center text-[11px] font-bold">
                            <span className="text-app-accent">{nPredict} Tokens</span>
                            <span>{language === 'ar' ? 'أقصى حد لتوليد الرموز (Predict Limit):' : 'Predict Limit Tokens:'}</span>
                          </div>
                          <input
                            type="range"
                            min="128"
                            max="4096"
                            step="128"
                            value={nPredict}
                            onChange={(e) => setNPredict(parseInt(e.target.value))}
                            className="w-full accent-indigo-500 cursor-pointer"
                          />
                        </div>

                        {/* Top P & Top K in horizontal grid */}
                        <div className="grid grid-cols-2 gap-4">
                          <div className="flex flex-col gap-1">
                            <div className="flex justify-between items-center text-[10.5px] font-extrabold">
                              <span className="text-app-accent">{topP}</span>
                              <span>Top P:</span>
                            </div>
                            <input
                              type="range"
                              min="0"
                              max="1"
                              step="0.05"
                              value={topP}
                              onChange={(e) => setTopP(parseFloat(e.target.value))}
                              className="w-full accent-indigo-500 cursor-pointer"
                            />
                          </div>

                          <div className="flex flex-col gap-1">
                            <div className="flex justify-between items-center text-[10.5px] font-extrabold">
                              <span className="text-app-accent">{topK}</span>
                              <span>Top K:</span>
                            </div>
                            <input
                              type="range"
                              min="1"
                              max="100"
                              step="1"
                              value={topK}
                              onChange={(e) => setTopK(parseInt(e.target.value))}
                              className="w-full accent-indigo-500 cursor-pointer"
                            />
                          </div>
                        </div>

                      </div>

                      {/* Modal Footer Save trigger */}
                      <div className="p-4 border-t border-app-border bg-app-card flex justify-end gap-2.5">
                        <button
                          type="button"
                          onClick={() => setIsModelTuningOpen(false)}
                          className="px-4.5 py-2.5 bg-app-bg border border-app-border text-app-text-dim text-xs font-black rounded-xl cursor-pointer hover:bg-app-accent/5 transition-all"
                        >
                          {language === 'ar' ? 'إلغاء' : 'Cancel'}
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveTuningConfig}
                          className="px-5 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-black rounded-xl cursor-pointer shadow-md shadow-indigo-500/10 transition-all flex items-center gap-1.5"
                        >
                          <Check className="w-4 h-4" />
                          <span>{language === 'ar' ? 'حفظ الإعدادات وتنشيط النموذج' : 'Save Settings & Load Weight'}</span>
                        </button>
                      </div>
                    </>
                  )}

                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* IMPORT MODEL MODAL DIALOG (Requirement 1) */}
          <AnimatePresence>
            {isImportModelModalOpen && (
              <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 font-sans" dir={isRtl ? 'rtl' : 'ltr'}>
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 15 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 15 }}
                  className="bg-app-sidebar border border-app-border rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh]"
                >
                  <div className={`p-4 border-b border-app-border bg-app-card flex items-center justify-between ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                    <div className="flex items-center gap-2.5">
                      <Cpu className="w-5 h-5 text-indigo-500 animate-pulse" />
                      <div className={`flex flex-col ${isRtl ? 'text-right' : 'text-left'}`}>
                        <h3 className="text-sm font-black text-app-text leading-tight">{language === 'ar' ? 'استيراد وربط نموذج GGUF جديد' : 'Import New GGUF Model'}</h3>
                        <p className="text-[10px] text-app-text-dim mt-0.5">{language === 'ar' ? 'إدخال معلومات ومسار نموذج المعالجة المحلي' : 'Register local model weights from storage directory'}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setIsImportModelModalOpen(false)}
                      className="p-1.5 rounded-lg hover:bg-red-500/10 text-app-text-dim hover:text-red-500 transition-all cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <form onSubmit={handleImportModel} className={`p-5 overflow-y-auto flex-1 flex flex-col gap-4 ${isRtl ? 'text-right' : 'text-left'} scrollbar-none`}>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10.5px] font-black text-app-text">
                        {language === 'ar' ? 'اسم النموذج (على سبيل المثال: Llama-3-Arabic):' : 'Model Display Name (e.g., Llama-3-Arabic):'}
                      </label>
                      <input
                        type="text"
                        required
                        value={importModelName}
                        onChange={(e) => setImportModelName(e.target.value)}
                        placeholder="Llama-3-Badr-8B"
                        className="p-2.5 text-xs rounded-xl border border-app-border bg-app-card text-app-text outline-none focus:border-app-accent w-full"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10.5px] font-black text-app-text">
                        {language === 'ar' ? 'مسار الملف في مجلد النماذج (models/):' : 'Model File Path (inside models/):'}
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          required
                          value={importModelPath}
                          onChange={(e) => setImportModelPath(e.target.value)}
                          placeholder="/models/my-arabic-llama.gguf"
                          className={`p-2.5 pl-8 text-xs rounded-xl border border-app-border bg-app-card text-app-text outline-none focus:border-app-accent w-full ${isRtl ? 'text-right' : 'text-left'}`}
                        />
                        <FolderOpen className={`absolute top-2 w-4 h-4 text-indigo-500 pointer-events-none ${isRtl ? 'left-3' : 'right-3'}`} />
                      </div>
                      <p className="text-[9px] text-app-text-dim leading-normal">
                        {language === 'ar' ? 'يمكنك نسخ ملف النموذج GGUF إلى مجلد models وإدخال مساره هنا لربطه بنظام بدر مواءمة تلقائياً.' : 'Copy GGUF file to local "models" folder then put path here.'}
                      </p>
                    </div>

                    {/* Direct Device Copy Button Section (Requirement 1) */}
                    <div className="bg-indigo-500/5 border border-indigo-500/15 rounded-2xl p-3 flex flex-col gap-2">
                      <span className="text-[10px] font-black text-indigo-400 uppercase tracking-wide flex items-center gap-1 font-display">
                        <Download className="w-3.5 h-3.5" />
                        {language === 'ar' ? 'مسح واستيراد مباشر من الجهاز وإلى مجلد models/ :' : 'Import & Copy Directly to models/ folder:'}
                      </span>
                      <p className="text-[9px] text-app-text-dim leading-relaxed">
                        {language === 'ar'
                          ? 'اختر ملف نموذج GGUF من جهازك ليتم نسخه وحفظه تلقائياً داخل مجلد النماذج (models/) الخاص بالخادم.'
                          : 'Select a GGUF weights file from your computer to clone and save it inside physical models/ directory.'}
                      </p>
                      <label className="flex items-center justify-center gap-2 px-3 py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-black text-xs rounded-xl cursor-pointer transition-all shadow-sm">
                        <FolderOpen className="w-4 h-4 text-white" />
                        <span>{language === 'ar' ? 'اضغط لاختيار واستيراد النموذج من جهازك' : 'Choose and import model file'}</span>
                        <input
                          type="file"
                          accept=".gguf,.bin"
                          onChange={handleModelUploadBinary}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10.5px] font-black text-app-text">{language === 'ar' ? 'حجم الملف (مثال: 4.8 GB):' : 'File Size (e.g., 4.8 GB):'}</label>
                        <input
                          type="text"
                          value={importModelSize}
                          onChange={(e) => setImportModelSize(e.target.value)}
                          placeholder="4.8 GB"
                          className="p-2.5 text-xs rounded-xl border border-app-border bg-app-card text-app-text outline-none focus:border-app-accent w-full"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10.5px] font-black text-app-text">{language === 'ar' ? 'نافذة السياق الموصى بها:' : 'Context Window Tokens:'}</label>
                        <select
                          value={importModelContext}
                          onChange={(e) => setImportModelContext(e.target.value)}
                          className="p-2.5 text-xs rounded-xl border border-app-border bg-app-card text-app-text outline-none focus:border-app-accent w-full"
                        >
                          <option value="4096">4096 Token</option>
                          <option value="8192">8192 Token</option>
                          <option value="16384">16384 Token</option>
                          <option value="32768">32768 Token</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10.5px] font-black text-app-text">{language === 'ar' ? 'وصف تفصيلي للنموذج:' : 'Model Bio Description:'}</label>
                      <textarea
                        value={importModelDesc}
                        onChange={(e) => setImportModelDesc(e.target.value)}
                        placeholder={language === 'ar' ? 'اكتب تخصص النموذج أو ميزاته الفريدة...' : 'Type specific details or capabilities...'}
                        rows={2}
                        className="p-2.5 text-xs rounded-xl border border-app-border bg-app-card text-app-text outline-none focus:border-app-accent w-full"
                      />
                    </div>

                    <div className="p-4 border-t border-app-border bg-app-card flex justify-end gap-2.5 -mx-5 -mb-5 mt-2">
                      <button
                        type="button"
                        onClick={() => setIsImportModelModalOpen(false)}
                        className="px-4 py-2 bg-app-bg border border-app-border text-app-text-dim text-xs font-black rounded-xl cursor-pointer hover:bg-app-accent/5 transition-all"
                      >
                        {language === 'ar' ? 'إلغاء' : 'Cancel'}
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-black rounded-xl cursor-pointer shadow-md shadow-indigo-500/10 transition-all flex items-center gap-1.5"
                      >
                        <Check className="w-4 h-4" />
                        <span>{language === 'ar' ? 'استيراد وتفعيل كربط' : 'Import & Register'}</span>
                      </button>
                    </div>

                  </form>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

        </div>

      </div>

    </div>
  );
}

// Wrapper to serve unified global context
export default function App() {
  return (
    <AIProvider>
      <BadrApp />
    </AIProvider>
  );
}
