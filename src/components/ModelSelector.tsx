import React, { useEffect, useState } from 'react';
import { Cpu, Zap, Feather, Sliders, Play, CheckCircle2, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';
import { Model, LlamaOptions } from '../types';
import { useAI } from '../context/AIContext';

export const ModelSelector: React.FC = () => {
  const { currentModel, configureModel, t, language } = useAI();
  const [models, setModels] = useState<Model[]>([]);
  const [showAdvance, setShowAdvance] = useState(false);

  const isRtl = language === 'ar' || language === 'fa';
  const fontClass = isRtl ? 'font-arabic' : 'font-sans';

  // Default option values
  const [systemPrompt, setSystemPrompt] = useState('أنت مساعد ذكاء اصطناعي ودود ومفيد للغاية ومطور بواسطة Badr.Ai لتلبي الطلبات باللغتين العربية والإنجليزية بدقة متناهية.');
  const [temp, setTemp] = useState(0.7);
  const [topK, setTopK] = useState(40);
  const [topP, setTopP] = useState(0.9);
  const [repeatPenalty, setRepeatPenalty] = useState(1.1);
  const [nPredict, setNPredict] = useState(1024);
  const [threads, setThreads] = useState(4);
  const [contextSize, setContextSize] = useState(8192);

  // Fetch models from server
  useEffect(() => {
    const loadModels = async () => {
      try {
        const res = await fetch('/api/models');
        if (res.ok) {
          const data = await res.json();
          setModels(data.models || []);
          
          // Select default first model if none is selected
          if (data.models && data.models.length > 0 && !currentModel) {
            handleModelSelect(data.models[0], getOptionsObject(data.models[0].contextSize));
          }
        }
      } catch (e) {
        console.error('Error loading models:', e);
      }
    };
    loadModels();
  }, []);

  const getOptionsObject = (ctxSz: number) => {
    return {
      systemPrompt,
      temp,
      topK,
      topP,
      repeatPenalty,
      nPredict,
      threads,
      contextSize: ctxSz || contextSize,
    };
  };

  // Trigger configureModel when user updates sliders
  const applyParameters = (targetModel: Model = currentModel as Model) => {
    if (!targetModel) return;
    const opts: LlamaOptions = {
      systemPrompt,
      temp,
      topK,
      topP,
      repeatPenalty,
      nPredict,
      threads,
      contextSize,
    };
    configureModel(targetModel, opts, 'ar');
  };

  const handleModelSelect = (selected: Model, customOpts?: LlamaOptions) => {
    // Dynamically override context size limit based on selected GGUF model properties
    setContextSize(selected.contextSize);
    
    const opts: LlamaOptions = customOpts || {
      systemPrompt,
      temp,
      topK,
      topP,
      repeatPenalty,
      nPredict,
      threads,
      contextSize: selected.contextSize,
    };

    configureModel(selected, opts, 'ar');
  };

  // Render icons dynamically
  const renderIcon = (iconName?: string) => {
    switch (iconName) {
      case 'Zap':
        return <Zap className="w-5 h-5 text-amber-500" />;
      case 'Cpu':
        return <Cpu className="w-5 h-5 text-indigo-500" />;
      case 'Feather':
      default:
        return <Feather className="w-5 h-5 text-green-500" />;
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4 bg-app-card border border-app-border rounded-2xl shadow-sm">
      {/* Title */}
      <div className={`flex items-center gap-2 pb-2 border-b border-app-border ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
        <Cpu className="w-5 h-5 text-app-accent" />
        <h3 className={`text-sm font-bold text-app-text ${fontClass}`}>{t('modelHeader')}</h3>
      </div>

      {/* Model Cards */}
      <div className="flex flex-col gap-2.5">
        {models.length === 0 ? (
          <div className={`text-center py-4 text-xs text-app-text-dim italic ${fontClass}`}>
            {t('readingModels')}
          </div>
        ) : (
          models.map((model) => {
            const isSelected = currentModel?.id === model.id;
            return (
              <button
                key={model.id}
                onClick={() => handleModelSelect(model)}
                className={`flex flex-col p-3.5 rounded-xl border cursor-pointer transition-all duration-200 hover:scale-[1.01] ${
                  isSelected
                    ? 'border-app-accent bg-app-accent/5 ring-1 ring-app-accent'
                    : 'border-app-border bg-app-bg hover:bg-app-accent/5'
                } ${isRtl ? 'text-right' : 'text-left'}`}
              >
                <div className={`flex items-center justify-between w-full mb-1 ${isRtl ? 'flex-row-reverse' : 'flex-row'}`}>
                  {isSelected ? (
                    <span className={`flex items-center gap-1 text-[10px] bg-green-500/10 text-green-500 border border-green-500/20 px-1.5 py-0.5 rounded-full ${fontClass} ${isRtl ? 'flex-row-reverse' : 'flex-row'}`}>
                      <CheckCircle2 className="w-3 h-3" /> {t('activePaired')}
                    </span>
                  ) : (
                    <span className={`text-[10px] bg-app-sidebar text-app-text-dim border border-app-border px-1.5 py-0.5 rounded-full ${fontClass} hover:text-app-text`}>
                      {t('selectEnable')}
                    </span>
                  )}
                  <div className={`flex items-center gap-2 ${isRtl ? 'flex-row-reverse' : 'flex-row'}`}>
                    {renderIcon(model.iconName)}
                    <span className={`text-xs font-bold text-app-text ${fontClass}`}>
                      {model.name}
                    </span>
                  </div>
                </div>
                <p className={`text-[11px] text-app-text-dim leading-relaxed mb-2 ${fontClass} ${isRtl ? 'text-right' : 'text-left'}`}>
                  {language === 'ar' ? model.description : (model.description.includes('بدر') && language !== 'fa' ? 'High precision local language model optimized by Badr AI.' : model.description)}
                </p>
                <div className={`flex items-center gap-3 text-[10px] text-app-text-dim font-mono border-t border-app-border/40 pt-2 w-full ${isRtl ? 'flex-row-reverse' : 'flex-row'}`}>
                  <span className={`${fontClass}`}>{t('filePath')} <strong className="font-mono text-app-text">{model.path}</strong></span>
                  <span className="h-3 w-px bg-app-border" />
                  <span className={`${fontClass}`}>{t('fileSize')} <strong className="font-mono text-app-text">{model.size}</strong></span>
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Accordion parameters config */}
      <div className="border border-app-border rounded-xl overflow-hidden mt-1">
        <button
          onClick={() => setShowAdvance(!showAdvance)}
          className={`flex items-center justify-between w-full p-3 bg-app-sidebar text-xs font-semibold text-app-text cursor-pointer hover:bg-app-accent/5 transition-all ${fontClass} ${isRtl ? 'flex-row-reverse' : 'flex-row'}`}
        >
          {showAdvance ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          <div className={`flex items-center gap-2 ${isRtl ? 'flex-row-reverse' : 'flex-row'}`}>
            <Sliders className="w-4 h-4 text-app-accent" />
            <span>{t('customizeParamsHeader')}</span>
          </div>
        </button>

        {showAdvance && (
          <div className="p-4 bg-app-card flex flex-col gap-4 border-t border-app-border text-xs">
            {/* System Prompt */}
            <div className={`flex flex-col gap-1.5 ${isRtl ? 'text-right' : 'text-left'}`}>
              <label className={`font-bold text-app-text ${fontClass}`}>{t('systemPromptLabel')}</label>
              <textarea
                value={systemPrompt}
                onChange={(e) => {
                  setSystemPrompt(e.target.value);
                  setTimeout(() => applyParameters(), 50);
                }}
                rows={3}
                className={`w-full p-2.5 bg-app-bg border border-app-border rounded-xl outline-none focus:border-app-accent focus:ring-1 focus:ring-app-accent text-xs leading-relaxed ${fontClass} ${isRtl ? 'text-right' : 'text-left'}`}
                placeholder={t('systemPromptPlaceholder')}
              />
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-3.5">
              {/* Temperature */}
              <div className="flex flex-col gap-1">
                <div className={`flex justify-between font-medium ${isRtl ? 'flex-row-reverse' : 'flex-row'}`}>
                  <span className={`text-app-text ${fontClass}`}>{t('tempLabel')}</span>
                  <span className="font-mono text-app-accent font-bold">{temp}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1.5"
                  step="0.05"
                  value={temp}
                  onChange={(e) => {
                    setTemp(parseFloat(e.target.value));
                    setTimeout(() => applyParameters(), 50);
                  }}
                  className="w-full accent-app-accent cursor-pointer"
                />
              </div>

              {/* Context Size */}
              <div className="flex flex-col gap-1">
                <div className={`flex justify-between font-medium ${isRtl ? 'flex-row-reverse' : 'flex-row'}`}>
                  <span className={`text-app-text ${fontClass}`}>{t('contextSizeLabel')}</span>
                  <span className="font-mono text-app-accent font-bold">{contextSize} token</span>
                </div>
                <input
                  type="range"
                  min="512"
                  max="16384"
                  step="256"
                  value={contextSize}
                  onChange={(e) => {
                    setContextSize(parseInt(e.target.value));
                    setTimeout(() => applyParameters(), 50);
                  }}
                  className="w-full accent-app-accent cursor-pointer"
                />
              </div>

              {/* Max Predict Tokens */}
              <div className="flex flex-col gap-1">
                <div className={`flex justify-between font-medium ${isRtl ? 'flex-row-reverse' : 'flex-row'}`}>
                  <span className={`text-app-text ${fontClass}`}>{t('predictLimitLabel')}</span>
                  <span className="font-mono text-app-accent font-bold">{nPredict} token</span>
                </div>
                <input
                  type="range"
                  min="64"
                  max="4096"
                  step="64"
                  value={nPredict}
                  onChange={(e) => {
                    setNPredict(parseInt(e.target.value));
                    setTimeout(() => applyParameters(), 50);
                  }}
                  className="w-full accent-app-accent cursor-pointer"
                />
              </div>

              {/* Threads */}
              <div className="flex flex-col gap-1">
                <div className={`flex justify-between font-medium ${isRtl ? 'flex-row-reverse' : 'flex-row'}`}>
                  <span className={`text-app-text ${fontClass}`}>{t('threadsLabel')}</span>
                  <span className="font-mono text-app-accent font-bold">{threads} Cores</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="16"
                  step="1"
                  value={threads}
                  onChange={(e) => {
                    setThreads(parseInt(e.target.value));
                    setTimeout(() => applyParameters(), 50);
                  }}
                  className="w-full accent-app-accent cursor-pointer"
                />
              </div>

              {/* Top P */}
              <div className="flex flex-col gap-1">
                <div className={`flex justify-between font-medium ${isRtl ? 'flex-row-reverse' : 'flex-row'}`}>
                  <span className={`text-app-text ${fontClass}`}>{t('topPLabel')}</span>
                  <span className="font-mono text-app-accent font-bold">{topP}</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1.0"
                  step="0.05"
                  value={topP}
                  onChange={(e) => {
                    setTopP(parseFloat(e.target.value));
                    setTimeout(() => applyParameters(), 50);
                  }}
                  className="w-full accent-app-accent cursor-pointer"
                />
              </div>

              {/* Top K */}
              <div className="flex flex-col gap-1">
                <div className={`flex justify-between font-medium ${isRtl ? 'flex-row-reverse' : 'flex-row'}`}>
                  <span className={`text-app-text ${fontClass}`}>{t('topKLabel')}</span>
                  <span className="font-mono text-app-accent font-bold">{topK}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="100"
                  step="1"
                  value={topK}
                  onChange={(e) => {
                    setTopK(parseInt(e.target.value));
                    setTimeout(() => applyParameters(), 50);
                  }}
                  className="w-full accent-app-accent cursor-pointer"
                />
              </div>
            </div>

            {/* Config alert info */}
            <div className={`flex items-center gap-2 p-2 rounded-lg bg-indigo-500/5 text-[10.5px] border border-indigo-500/10 text-indigo-700 dark:text-indigo-300 ${fontClass} ${isRtl ? 'flex-row-reverse text-right' : 'flex-row text-left'}`}>
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
              <span>{t('configAlertText')}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
