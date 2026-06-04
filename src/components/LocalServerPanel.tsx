import React, { useState, useEffect } from 'react';
import { Terminal, Send, Trash2, Server, Key, Copy, Check, Info } from 'lucide-react';
import { ServerRequestLog } from '../types';
import { useAI } from '../context/AIContext';

export const LocalServerPanel: React.FC = () => {
  const { t, language } = useAI();
  const [logs, setLogs] = useState<ServerRequestLog[]>([]);
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'status' | 'code' | 'logs'>('status');
  const [isServerActive, setIsServerActive] = useState<boolean>(true);

  const serverBaseUrl = typeof window !== 'undefined' ? `${window.location.origin}/api/v1` : 'http://localhost:3000/api/v1';
  const isRtl = language === 'ar' || language === 'fa';

  // Function to pull logs and server status from the backend
  const fetchLogsAndStatus = async () => {
    try {
      const res = await fetch('/api/logs');
      if (res.ok) {
        const data = await res.json();
        setLogs(data.logs || []);
      }
      
      const statusRes = await fetch('/api/server/status');
      if (statusRes.ok) {
        const data = await statusRes.json();
        setIsServerActive(data.active);
      }
    } catch (e) {
      console.error('Error fetching logs or status:', e);
    }
  };

  // Poll for logs & status
  useEffect(() => {
    fetchLogsAndStatus();
    const interval = setInterval(fetchLogsAndStatus, 2500);
    return () => clearInterval(interval);
  }, []);

  const handleToggleServer = async () => {
    try {
      const res = await fetch('/api/server/toggle', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setIsServerActive(data.active);
      }
    } catch (e) {
      console.error('Error toggling server:', e);
    }
  };

  const clearLogs = async () => {
    try {
      await fetch('/api/logs/clear', { method: 'POST' });
      setLogs([]);
    } catch (e) {
      console.error(e);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // Trigger a sandbox test query to `/api/v1/chat/completions` so the user immediately sees a log entry
  const triggerSandboxTest = async () => {
    setIsRefreshing(true);
    const testPrompt = isRtl ? 'ما هو نموذج بدر؟' : 'What is the Badr model?';
    try {
      await fetch(`${window.location.origin}/api/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'badr-flash',
          messages: [{ role: 'user', content: testPrompt }],
          temperature: 0.7,
        }),
      });
      await fetchLogs();
    } catch (e) {
      console.error('Sandbox completion error:', e);
    } finally {
      setIsRefreshing(false);
    }
  };

  const curlCommand = `curl ${serverBaseUrl}/chat/completions \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer any-api-key-here" \\
  -d '{
    "model": "badr-flash",
    "messages": [{"role": "user", "content": "${isRtl ? 'أهلاً بك يا نموذج بدر!' : 'Hello Badr model!'}"}],
    "temperature": 0.7,
    "stream": false
  }'`;

  const pythonCode = `import openai

client = openai.OpenAI(
    base_url="${serverBaseUrl}",
    api_key="badr-ai-studio-key"
)

response = client.chat.completions.create(
    model="badr-flash",
    messages=[{"role": "user", "content": "${isRtl ? 'أهلاً ومرحباً بك.' : 'Hello and welcome.'}"}],
    temperature=0.7
)

print(response.choices[0].message.content)`;

  const nodeCode = `import OpenAI from 'openai';

const openai = new OpenAI({
  baseURL: '${serverBaseUrl}',
  apiKey: 'badr-ai-studio-key'
});

async function main() {
  const completion = await openai.chat.completions.create({
    model: 'badr-flash',
    messages: [{ role: 'user', content: '${isRtl ? 'مرحبا بك في المشروع!' : 'Welcome to the project!'}' }],
  });
  console.log(completion.choices[0].message.content);
}

main();`;

  const fontClass = isRtl ? 'font-arabic' : 'font-sans';

  return (
    <div className="flex flex-col h-full bg-app-card border border-app-border rounded-2xl overflow-hidden shadow-sm">
      {/* Header */}
      <div className={`flex items-center justify-between p-4 bg-app-sidebar border-b border-app-border flex-wrap gap-3 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
        <div className={`flex items-center gap-3 ${isRtl ? 'flex-row text-right' : 'flex-row-reverse text-left'}`}>
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${isServerActive ? 'bg-green-500/10 border-green-500/20 text-green-500' : 'bg-rose-500/10 border-rose-500/20 text-rose-500'}`}>
            <Server className={`w-4.5 h-4.5 ${isServerActive ? 'text-green-500 animate-pulse' : 'text-rose-500'}`} />
          </div>
          <div>
            <h3 className={`text-sm font-semibold text-app-text ${fontClass}`}>{t('serverHeader')}</h3>
            <p className={`text-[10px] text-app-text-dim ${fontClass}`}>
              {isServerActive 
                ? (isRtl ? 'خادم واجهة البرمجيات يعمل بمثالية' : 'API Server is online and active') 
                : (isRtl ? 'تم إيقاف تشغيل الخادم والطلبات معطلة' : 'API Server is offline and inactive')}
            </p>
          </div>
        </div>

        {/* Server Toggle and Tabs */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* Server Toggle Trigger Button */}
          <button
            onClick={handleToggleServer}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm ${
              isServerActive 
                ? 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 border border-emerald-500/30' 
                : 'bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 border border-rose-500/30'
            }`}
          >
            <span className={`inline-block h-2 w-2 rounded-full ${isServerActive ? 'bg-emerald-500 animate-ping' : 'bg-rose-500'}`} />
            <span>
              {isServerActive 
                ? (isRtl ? 'تعطيل الخادم' : 'Deactivate Server') 
                : (isRtl ? 'تفعيل الخادم' : 'Activate Server')}
            </span>
          </button>

          <div className="flex bg-app-bg border border-app-border rounded-lg p-0.5">
            <button
              onClick={() => setActiveTab('status')}
              className={`px-2.5 py-1 text-xs rounded-md ${fontClass} transition-all cursor-pointer ${
                activeTab === 'status' ? 'bg-app-accent text-white shadow-sm' : 'text-app-text-dim hover:text-app-text'
              }`}
            >
              {t('statusTab')}
            </button>
            <button
              onClick={() => setActiveTab('code')}
              className={`px-2.5 py-1 text-xs rounded-md ${fontClass} transition-all cursor-pointer ${
                activeTab === 'code' ? 'bg-app-accent text-white shadow-sm' : 'text-app-text-dim hover:text-app-text'
              }`}
            >
              {t('codeTab')}
            </button>
            <button
              onClick={() => setActiveTab('logs')}
              className={`px-2.5 py-1 text-xs rounded-md ${fontClass} transition-all cursor-pointer relative ${
                activeTab === 'logs' ? 'bg-app-accent text-white shadow-sm' : 'text-app-text-dim hover:text-app-text'
              }`}
            >
              {t('logsTab')} {logs.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-2 w-2 rounded-full bg-green-500" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {activeTab === 'status' && (
          <div className="flex flex-col gap-4">
            {/* Server Online/Offline Alert */}
            {isServerActive ? (
              <div className={`flex items-start gap-3 p-3 bg-green-500/5 rounded-xl border border-green-500/20 text-xs ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                <Info className="w-4.5 h-4.5 text-green-500 mt-0.5 flex-shrink-0" />
                <div className={`flex-1 text-emerald-800 dark:text-emerald-300 ${fontClass} leading-relaxed ${isRtl ? 'text-right' : 'text-left'}`}>
                  <span><strong>{t('serverOnlineAlert').split('!')[0]}!</strong> {t('serverOnlineAlert').split('!').slice(1).join('!')}</span>
                </div>
              </div>
            ) : (
              <div className={`flex items-start gap-3 p-3 bg-rose-500/5 rounded-xl border border-rose-500/20 text-xs ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                <Info className="w-4.5 h-4.5 text-rose-500 mt-0.5 flex-shrink-0" />
                <div className={`flex-1 text-rose-800 dark:text-rose-300 ${fontClass} leading-relaxed ${isRtl ? 'text-right' : 'text-left'}`}>
                  <span><strong>{isRtl ? 'الخادم متوقف حالياً' : 'Server is Offline'}!</strong> {isRtl ? 'تم تعطيل واجهة الاستدعاء البرمجية الخارجية بواسطة المستخدم. لن يتم قبول أو تنفيذ أي استعلامات عبر المنافذ الخارجية حتى تعيد تشغيله.' : 'The API endpoint server has been manually deactivated. External requests will be rejected with 503 Service Unavailable.'}</span>
                </div>
              </div>
            )}

            {/* Address copy block */}
            <div className="flex flex-col gap-2">
              <span className={`text-xs font-semibold text-app-text ${fontClass} ${isRtl ? 'text-right' : 'text-left'}`}>
                {t('apiBaseUrlLabel')}
              </span>
              <div className={`flex items-center gap-2 p-2.5 bg-app-sidebar rounded-xl border border-app-border font-mono text-xs text-app-text relative ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                <span className={`select-all overflow-x-auto whitespace-nowrap scrollbar-none flex-1 ${isRtl ? 'pr-2 text-right' : 'pl-2 text-left'}`}>
                  {serverBaseUrl}
                </span>
                <button
                  onClick={() => copyToClipboard(serverBaseUrl, 'url')}
                  className="p-1 px-2.5 bg-app-bg hover:bg-app-accent/5 rounded-lg border border-app-border cursor-pointer text-app-text-dim hover:text-app-text flex items-center gap-1 transition-all flex-shrink-0"
                >
                  {copiedText === 'url' ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span className={`text-[10px] ${fontClass}`}>{t('copy')}</span>
                </button>
              </div>
            </div>

            {/* Details Table */}
            <div className={`flex flex-col bg-app-sidebar border border-app-border rounded-xl p-3 gap-2.5 text-xs`}>
              <div className={`flex justify-between items-center border-b border-app-border pb-1.5 ${isRtl ? 'flex-row-reverse' : 'flex-row'}`}>
                <span className={`text-app-text-dim ${fontClass}`}>{t('bearerTokenLabel')}</span>
                <span className="font-mono bg-app-bg px-1.5 py-0.5 rounded border border-app-border">{t('bearerTokenVal')}</span>
              </div>
              <div className={`flex justify-between items-center border-b border-app-border pb-1.5 ${isRtl ? 'flex-row-reverse' : 'flex-row'}`}>
                <span className={`text-app-text-dim ${fontClass}`}>{t('streamingLabel')}</span>
                <span className={`text-green-500 ${fontClass}`}>{t('streamingVal')}</span>
              </div>
              <div className={`flex justify-between items-center ${isRtl ? 'flex-row-reverse' : 'flex-row'}`}>
                <span className={`text-app-text-dim ${fontClass}`}>{t('defaultFormatLabel')}</span>
                <span className="font-mono">application/json</span>
              </div>
            </div>

            {/* Sandbox Testing */}
            <div className="mt-2 text-center">
              <p className={`text-[11px] text-app-text-dim ${fontClass} mb-3`}>{t('sandboxInstruction')}</p>
              <button
                onClick={triggerSandboxTest}
                disabled={isRefreshing}
                className={`inline-flex items-center gap-2 px-5 py-2.5 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold ${fontClass} cursor-pointer transition-all shadow-sm shadow-green-600/10`}
              >
                <Send className={`w-4 h-4 ${isRtl ? 'ml-0.5' : 'mr-0.5 rotate-180'}`} />
                {isRefreshing ? t('sandboxSendingState') : t('sandboxButtonText')}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'code' && (
          <div className="flex flex-col gap-4">
            {/* cURL instructions */}
            <div className="flex flex-col gap-2">
              <div className={`flex justify-between items-center ${isRtl ? 'flex-row-reverse' : 'flex-row'}`}>
                <span className={`text-xs font-semibold text-app-text ${fontClass}`}>{t('codeCurlLabel')}</span>
                <button
                  onClick={() => copyToClipboard(curlCommand, 'curl')}
                  className={`text-[11px] flex items-center gap-1 text-app-accent hover:underline cursor-pointer ${fontClass}`}
                >
                  {copiedText === 'curl' ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                  {t('copyCodeText')}
                </button>
              </div>
              <pre className="p-3 bg-neutral-900 text-green-400 font-mono text-[10.5px] rounded-xl overflow-x-auto whitespace-pre leading-relaxed border border-app-border text-left" dir="ltr">
                {curlCommand}
              </pre>
            </div>

            {/* Python / OpenAI library */}
            <div className="flex flex-col gap-2">
              <div className={`flex justify-between items-center ${isRtl ? 'flex-row-reverse' : 'flex-row'}`}>
                <span className={`text-xs font-semibold text-app-text ${fontClass}`}>{t('codePythonLabel')}</span>
                <button
                  onClick={() => copyToClipboard(pythonCode, 'python')}
                  className={`text-[11px] flex items-center gap-1 text-app-accent hover:underline cursor-pointer ${fontClass}`}
                >
                  {copiedText === 'python' ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                  {t('copyCodeText')}
                </button>
              </div>
              <pre className="p-3 bg-neutral-900 text-amber-200 font-mono text-[10.5px] rounded-xl overflow-x-auto whitespace-pre leading-relaxed border border-app-border text-left" dir="ltr">
                {pythonCode}
              </pre>
            </div>

            {/* Node.js / OpenAI library */}
            <div className="flex flex-col gap-2">
              <div className={`flex justify-between items-center ${isRtl ? 'flex-row-reverse' : 'flex-row'}`}>
                <span className={`text-xs font-semibold text-app-text ${fontClass}`}>{t('codeNodeLabel')}</span>
                <button
                  onClick={() => copyToClipboard(nodeCode, 'nodejs')}
                  className={`text-[11px] flex items-center gap-1 text-app-accent hover:underline cursor-pointer ${fontClass}`}
                >
                  {copiedText === 'nodejs' ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                  {t('copyCodeText')}
                </button>
              </div>
              <pre className="p-3 bg-neutral-900 text-cyan-200 font-mono text-[10.5px] rounded-xl overflow-x-auto whitespace-pre leading-relaxed border border-app-border text-left" dir="ltr">
                {nodeCode}
              </pre>
            </div>
          </div>
        )}

        {activeTab === 'logs' && (
          <div className="flex flex-col flex-1 min-h-[300px]">
            {/* Header Controls */}
            <div className={`flex justify-between items-center mb-3 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
              <span className={`text-xs font-semibold text-app-text flex items-center gap-1.5 ${fontClass} ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                <Terminal className="w-4 h-4 text-app-accent" />
                {t('logsHeader')}
              </span>
              <button
                onClick={clearLogs}
                disabled={logs.length === 0}
                className={`text-[11px] text-red-500 hover:text-red-600 disabled:opacity-40 flex items-center gap-1 cursor-pointer ${fontClass}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                {t('clearLogs')}
              </button>
            </div>

            {/* Console output display */}
            <div className="flex-1 bg-black text-[#f1f1f1] rounded-xl p-3 font-mono text-[11px] border border-neutral-800 overflow-y-auto max-h-[400px] flex flex-col gap-2.5 text-left" dir="ltr">
              {logs.length === 0 ? (
                <div className={`text-center py-10 text-neutral-500 italic ${fontClass}`}>
                  {t('logsEmptyState')}
                </div>
              ) : (
                logs.map((log) => {
                  const isSuccess = log.status >= 200 && log.status < 300;
                  return (
                    <div key={log.id} className="border-b border-neutral-900 pb-2.5 last:border-b-0">
                      <div className="flex items-center gap-2 justify-between flex-wrap gap-y-1 mb-1.5">
                        <div className="flex items-center gap-1.5">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            log.method === 'GET' ? 'bg-blue-900/40 text-blue-400' : 'bg-green-900/40 text-green-400'
                          }`}>
                            {log.method}
                          </span>
                          <span className="text-neutral-300 font-medium select-all">{log.url}</span>
                        </div>
                        <div className="flex items-center gap-2 text-[10px]">
                          <span className={isSuccess ? 'text-green-500' : 'text-red-500'}>
                            STATUS: {log.status}
                          </span>
                          <span className="text-neutral-500">
                            {log.duration}ms
                          </span>
                          <span className="text-neutral-600">
                            {new Date(log.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 gap-1 text-[10px] pl-2 border-l border-neutral-800 ml-1 py-1">
                        <div className="text-neutral-500 text-[10px]">
                          <strong className="text-neutral-400">Request:</strong> {JSON.stringify(log.requestBody)}
                        </div>
                        <div className="text-neutral-400 font-sans leading-relaxed text-[10.5px]">
                          <strong className="text-neutral-400 font-mono text-[10px]">Response:</strong> {log.responsePreview}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
