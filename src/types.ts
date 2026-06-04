export interface Model {
  id: string;
  name: string;
  path?: string;
  size?: string;
  type: 'local' | 'cloud';
  description: string;
  contextSize: number;
  status: 'available' | 'downloadable';
  iconName?: string;
}

export interface LlamaOptions {
  systemPrompt: string;
  temp: number;
  topK: number;
  topP: number;
  repeatPenalty: number;
  nPredict: number;
  threads: number;
  contextSize: number;
  cliPath?: string;
  modelPath?: string;
  repeatLastN?: number;
}

export interface Attachment {
  id: string;
  name: string;
  type: string;
  size: number;
  data: string; // base64
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  text: string;
  attachments?: Attachment[];
  timestamp: string;
  groundedSources?: string[];
  liked?: boolean;
  disliked?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  modelId: string;
  options: LlamaOptions;
  createdAt: string;
  pinned?: boolean;
}

export interface LibraryItem {
  id: string;
  name: string;
  type: 'book' | 'document' | 'image' | 'video' | 'wikipedia' | 'wikipedia_zim';
  fileType: string;
  size: number;
  content: string; // Plaintext or Base64 data depending on needs
  createdAt: string;
  isActive: boolean;
}

export interface ServerRequestLog {
  id: string;
  timestamp: string;
  method: string;
  url: string;
  status: number;
  duration: number;
  requestBody: any;
  responsePreview: string;
}
