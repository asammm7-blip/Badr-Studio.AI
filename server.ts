import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { ServerRequestLog } from './src/types';

const app = express();
const PORT = 3000;

// Middleware to parse body
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Serve the local GGUF models folder statically
app.use('/models', express.static(path.join(process.cwd(), 'models')));

// Global memory logs for local API requests
const requestLogs: ServerRequestLog[] = [];

// Lazy initialize Gemini Client
let googleAI: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!googleAI) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn('WARN: GEMINI_API_KEY environment variable is missing.');
    }
    googleAI = new GoogleGenAI({
      apiKey: key || 'MOCK_KEY_FALLBACK',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return googleAI;
}

// Model map
const MODELS = [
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
];

// Add a helper for adding logs
function appendRequestLog(method: string, url: string, status: number, duration: number, reqBody: any, responsePreview: string) {
  const logEntry: ServerRequestLog = {
    id: Math.random().toString(36).substring(2, 11),
    timestamp: new Date().toISOString(),
    method,
    url,
    status,
    duration,
    requestBody: reqBody,
    responsePreview,
  };
  requestLogs.unshift(logEntry);
  if (requestLogs.length > 50) {
    requestLogs.pop();
  }
}

let isLocalServerActive = true;

// API: Server Status / Toggle
app.get('/api/server/status', (req, res) => {
  res.json({ active: isLocalServerActive });
});

app.post('/api/server/toggle', (req, res) => {
  isLocalServerActive = !isLocalServerActive;
  res.json({ active: isLocalServerActive });
});

// API: Server Request Logs for developer dashboard
app.get('/api/logs', (req, res) => {
  res.json({ logs: requestLogs });
});

// API: Clear Logs
app.post('/api/logs/clear', (req, res) => {
  requestLogs.length = 0;
  res.json({ success: true });
});

// API Get Available Models
app.get('/api/models', (req, res) => {
  res.json({ models: MODELS });
});

// API: Import Custom Model dynamically from file explorer
app.post('/api/models/import', express.json(), (req, res) => {
  const { name, path: modelPath, size, contextSize, description } = req.body;
  if (!name || !modelPath) {
    return res.status(400).json({ error: 'Name and File Path are required for model import.' });
  }

  const newModelId = 'imported-' + Math.random().toString(36).substring(3, 8);
  const importedModel = {
    id: newModelId,
    name: name,
    path: modelPath,
    size: size || 'غير معروف',
    type: 'local',
    description: description || 'نموذج محلي تم استيراده يدوياً بواسطة مستخدم منصة بدر الذكية.',
    contextSize: parseInt(contextSize) || 4096,
    status: 'available',
    iconName: 'Cpu',
    geminiId: 'gemini-3.5-flash' // Fallback to powerful reasoning model pipeline
  };

  MODELS.push(importedModel);
  res.json({ success: true, model: importedModel, totalModelsCount: MODELS.length });
});

// API: Select and copy GGUF model files physically into the models/ folder
app.post('/api/models/upload', express.json({ limit: '100mb' }), (req, res) => {
  try {
    const { filename, base64Data, name, contextSize, description } = req.body;
    if (!filename) {
      return res.status(400).json({ error: 'Filename is required' });
    }

    const modelsDir = path.join(process.cwd(), 'models');
    if (!fs.existsSync(modelsDir)) {
      fs.mkdirSync(modelsDir, { recursive: true });
    }

    const destPath = path.join(modelsDir, filename);
    const relativePath = `/models/${filename}`;

    // Decode and copy file physically
    if (base64Data) {
      const buffer = Buffer.from(base64Data, 'base64');
      fs.writeFileSync(destPath, buffer);
    } else {
      // Create empty placeholder GGUF if no raw data is supplied (for simulated local testing weights)
      fs.writeFileSync(destPath, 'GGUF_SIMULATED_MOCK_WEIGHTS_CONTENT');
    }

    const sizeFormatted = base64Data 
      ? (Buffer.from(base64Data, 'base64').length / (1024 * 1024)).toFixed(1) + ' MB'
      : '1.2 GB'; // fallback placeholder

    const newModelId = 'imported-' + Math.random().toString(36).substring(3, 8);
    const importedModel = {
      id: newModelId,
      name: name || filename.replace('.gguf', ''),
      path: relativePath,
      size: sizeFormatted,
      type: 'local',
      description: description || 'نموذج محلي مستورد ومحاذاً بالكامل في منصة بدر.',
      contextSize: parseInt(contextSize) || 4096,
      status: 'available',
      iconName: 'Cpu',
      geminiId: 'gemini-3.5-flash'
    };

    MODELS.push(importedModel);
    res.json({ success: true, model: importedModel, totalModelsCount: MODELS.length });
  } catch (err: any) {
    console.error('Error during model GGUF file copy:', err);
    res.status(500).json({ error: 'Failed to write file to models folder: ' + err.message });
  }
});

// Core Chat API
app.post('/api/chat', async (req, res) => {
  const start = Date.now();
  const { modelId, messages, options } = req.body;

  const selectedModel = MODELS.find(m => m.id === modelId) || MODELS[0];
  const geminiModelName = selectedModel.geminiId;

  // Set up headers for Server-Sent Events (SSE) streaming
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      // Simulate/Fallback nicely if no API key is set so the UI still looks like it's responding
      res.write(`data: ${JSON.stringify({ chunk: 'تنبيه: لم يتم العثور على مفتاح GEMINI_API_KEY في البيئة المحيطة. يتم تشغيل خادم المحاكاة المحلي حالياً.\n\nمن فضلك أضف مفتاح API في الإعدادات.' })}\n\n`);
      res.write(`data: ${JSON.stringify({ chunk: '\n\n**رد تجريبي (خادم محلي محاكى):** أهلاً بك! أنا خادم الذكاء الاصطناعي المحلي بدر. تفضل بطرح أي سؤال وسأقوم بمساعدتك.' })}\n\n`);
      res.write(`data: [DONE]\n\n`);
      res.end();
      return;
    }

    const ai = getGeminiClient();

    // Map frontend messages role to Gemini roles ('user' or 'model')
    const contents: any[] = [];

    // System instruction
    const systemInstruction = options?.systemPrompt || 'You are a helpful AI assistant.';

    // Construct parts array for Gemini
    for (const msg of messages) {
      const parts: any[] = [];
      
      // Image attachments
      if (msg.attachments && msg.attachments.length > 0) {
        for (const attach of msg.attachments) {
          if (attach.data) {
            // Strip data:image/png;base64, if present
            const cleanBase64 = attach.data.includes('base64,') 
              ? attach.data.split('base64,')[1] 
              : attach.data;
            parts.push({
              inlineData: {
                mimeType: attach.type,
                data: cleanBase64
              }
            });
          }
        }
      }

      // Main message text
      parts.push({ text: msg.text });

      contents.push({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: parts,
      });
    }

    // Call generateContentStream
    const responseStream = await ai.models.generateContentStream({
      model: geminiModelName,
      contents: contents,
      config: {
        systemInstruction,
        temperature: options?.temp ?? 0.7,
        topK: options?.topK ?? 40,
        topP: options?.topP ?? 0.9,
      }
    });

    let fullGeneratedText = '';
    for await (const chunk of responseStream) {
      const chunkText = chunk.text || '';
      fullGeneratedText += chunkText;
      res.write(`data: ${JSON.stringify({ chunk: chunkText })}\n\n`);
    }

    res.write(`data: [DONE]\n\n`);
    res.end();

    // Log internally as a standard request
    const duration = Date.now() - start;
    appendRequestLog(
      'POST',
      '/api/chat',
      200,
      duration,
      { modelId, messagesCount: messages.length },
      fullGeneratedText.slice(0, 100) + '...'
    );

  } catch (error: any) {
    console.error('Gemini streaming error:', error);
    res.write(`data: ${JSON.stringify({ error: error.message || 'حدث خطأ أثناء الاتصال بالنموذج.' })}\n\n`);
    res.write(`data: [DONE]\n\n`);
    res.end();

    appendRequestLog(
      'POST',
      '/api/chat',
      500,
      Date.now() - start,
      { modelId },
      `ERROR: ${error.message}`
    );
  }
});


// ==========================================
// OPENAI COMPATIBLE LOCAL DEVELOPER API
// ==========================================

// Endpoint: GET /api/v1/models (OpenAI model listing compliant)
app.get('/api/v1/models', (req, res) => {
  const start = Date.now();
  if (!isLocalServerActive) {
    res.status(503).json({ error: 'Server is currently offline / deactivated by user.' });
    appendRequestLog('GET', '/api/v1/models', 503, Date.now() - start, {}, 'Blocked! Server is offline');
    return;
  }
  const list = MODELS.map(m => ({
    id: m.id,
    object: 'model',
    created: 1677610800,
    owned_by: 'badr-ai-studio',
    permission: [],
    root: m.id,
    parent: null
  }));

  res.json({
    object: 'list',
    data: list
  });

  appendRequestLog('GET', '/api/v1/models', 200, Date.now() - start, {}, 'Listed models successfully');
});

// Endpoint: POST /api/v1/chat/completions (OpenAI chat completion compliant)
app.post('/api/v1/chat/completions', async (req, res) => {
  const start = Date.now();
  if (!isLocalServerActive) {
    res.status(503).json({ error: 'Server is currently offline / deactivated by user.' });
    appendRequestLog('POST', '/api/v1/chat/completions', 503, Date.now() - start, req.body, 'Blocked! Server is offline');
    return;
  }
  const { model, messages, temperature, top_p, stream, max_tokens, system_prompt } = req.body;

  const selectedModelId = model || 'badr-flash';
  const targetModel = MODELS.find(m => m.id === selectedModelId) || MODELS[0];
  const geminiId = targetModel.geminiId;

  const key = process.env.GEMINI_API_KEY;

  if (!key) {
    // Return mock response nicely
    const responseText = `أهلاً بك! هذا رد محاكى تلقائي من خادم الذكاء الاصطناعي "بدر" المطور محلياً. يرجى تفعيل مفتاح تفعيل GEMINI_API_KEY للحصول على ردود فعلية كاملة.\n\nالنص المرسل كان لديه: ${messages?.length} رسالة.`;
    
    if (stream) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      res.write(`data: ${JSON.stringify({
        id: 'chatcmpl-' + Math.random().toString(36).substring(3, 9),
        object: 'chat.completion.chunk',
        created: Math.floor(Date.now() / 1000),
        model: selectedModelId,
        choices: [{ index: 0, delta: { role: 'assistant', content: responseText }, finish_reason: null }]
      })}\n\n`);

      res.write('data: [DONE]\n\n');
      res.end();
      appendRequestLog('POST', '/api/v1/chat/completions', 200, Date.now() - start, req.body, responseText);
      return;
    } else {
      const responseData = {
        id: 'chatcmpl-' + Math.random().toString(36).substring(3, 9),
        object: 'chat.completion',
        created: Math.floor(Date.now() / 1000),
        model: selectedModelId,
        choices: [
          {
            index: 0,
            message: {
              role: 'assistant',
              content: responseText
            },
            finish_reason: 'stop'
          }
        ],
        usage: {
          prompt_tokens: 15,
          completion_tokens: 25,
          total_tokens: 40
        }
      };
      res.json(responseData);
      appendRequestLog('POST', '/api/v1/chat/completions', 200, Date.now() - start, req.body, responseText);
      return;
    }
  }

  try {
    const ai = getGeminiClient();

    // Map OpenAI messages to Gemini
    // Extract system instructions if any, or general list of messages
    let systemInstruction = system_prompt || 'You are a helpful AI assistant.';
    const contents: any[] = [];

    for (const msg of messages || []) {
      if (msg.role === 'system') {
        systemInstruction = msg.content;
      } else {
        contents.push({
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: msg.content }]
        });
      }
    }

    if (contents.length === 0) {
      contents.push({ role: 'user', parts: [{ text: 'مرحباً' }] });
    }

    if (stream) {
      // Stream response
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      const responseStream = await ai.models.generateContentStream({
        model: geminiId,
        contents,
        config: {
          systemInstruction,
          temperature: temperature ?? 0.7,
          topP: top_p ?? 0.9,
        }
      });

      const chunkId = 'chatcmpl-' + Math.random().toString(36).substring(3, 9);
      let fullText = '';

      for await (const chunk of responseStream) {
        const text = chunk.text || '';
        fullText += text;
        res.write(`data: ${JSON.stringify({
          id: chunkId,
          object: 'chat.completion.chunk',
          created: Math.floor(Date.now() / 1000),
          model: selectedModelId,
          choices: [{ index: 0, delta: { content: text }, finish_reason: null }]
        })}\n\n`);
      }

      res.write('data: [DONE]\n\n');
      res.end();

      appendRequestLog('POST', '/api/v1/chat/completions', 200, Date.now() - start, req.body, fullText.slice(0, 100) + '...');

    } else {
      // Non stream response
      const response = await ai.models.generateContent({
        model: geminiId,
        contents,
        config: {
          systemInstruction,
          temperature: temperature ?? 0.7,
          topP: top_p ?? 0.9,
        }
      });

      const contentText = response.text || '';

      const responseData = {
        id: 'chatcmpl-' + Math.random().toString(36).substring(3, 9),
        object: 'chat.completion',
        created: Math.floor(Date.now() / 1000),
        model: selectedModelId,
        choices: [
          {
            index: 0,
            message: {
              role: 'assistant',
              content: contentText
            },
            finish_reason: 'stop'
          }
        ],
        usage: {
          prompt_tokens: 15, // Approximate token placeholders
          completion_tokens: Math.round(contentText.length / 4),
          total_tokens: 15 + Math.round(contentText.length / 4)
        }
      };

      res.json(responseData);

      appendRequestLog('POST', '/api/v1/chat/completions', 200, Date.now() - start, req.body, contentText.slice(0, 100) + '...');
    }

  } catch (error: any) {
    console.error('OpenAI Bridge Error:', error);
    const errStatus = 500;
    const errData = {
      error: {
        message: error.message || 'Internal server error occurred while invoking Badr local model bridge.',
        type: 'api_error',
        param: null,
        code: 'bridge_error'
      }
    };
    res.status(errStatus).json(errData);
    appendRequestLog('POST', '/api/v1/chat/completions', errStatus, Date.now() - start, req.body, `ERROR: ${error.message}`);
  }
});


// ==========================================
// FRONTEND STATIC / VITE INTEGRATION
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Badr AI Studio running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
