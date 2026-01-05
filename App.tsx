
import React, { useState, useEffect, useRef } from 'react';
import Layout from './components/Layout';
import { ModelType, GeneratedImage, GenerationConfig } from './types';
import { generatePortrait } from './services/gemini';

// Extracted for cleanliness - This is now the permanent, unchangeable studio preset
const STUDIO_PRESET_PROMPT = "A vertical portrait shot using the exact same face features, characterized by stark cinematic lighting and intense contrast. Captured with a slightly low, upward-facing angle that dramatizes the subject's jawline and neck, the composition evokes quiet dominance and sculptural elegance. The background is a deep, saturated crimson red, creating a bold visual clash with the model's luminous skin and dark wardrobe. If the subject has any accessories, such as a hat, glasses, or earrings, keep them exactly as they are; do not erase or change them.";

const App: React.FC = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentImage, setCurrentImage] = useState<GeneratedImage | null>(null);
  const [history, setHistory] = useState<GeneratedImage[]>([]);
  const [config, setConfig] = useState<GenerationConfig>({
    model: ModelType.FLASH,
    aspectRatio: "9:16",
    imageSize: "1K"
  });
  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReferenceImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const checkProKey = async () => {
    if (config.model === ModelType.PRO) {
      // @ts-ignore
      const hasKey = await window.aistudio.hasSelectedApiKey();
      if (!hasKey) {
        // @ts-ignore
        await window.aistudio.openSelectKey();
        return true;
      }
    }
    return true;
  };

  const handleGenerate = async () => {
    try {
      setError(null);
      setIsGenerating(true);
      
      if (config.model === ModelType.PRO) {
        await checkProKey();
      }

      const imageUrl = await generatePortrait(STUDIO_PRESET_PROMPT, config, referenceImage || undefined);
      
      const newImage: GeneratedImage = {
        id: Math.random().toString(36).substr(2, 9),
        url: imageUrl,
        prompt: STUDIO_PRESET_PROMPT,
        timestamp: Date.now(),
        model: config.model,
        aspectRatio: config.aspectRatio
      };

      setCurrentImage(newImage);
      setHistory(prev => [newImage, ...prev]);
    } catch (err: any) {
      if (err.message === "PRO_KEY_ERROR") {
        setError("Please select a valid paid API key for Pro features.");
        // @ts-ignore
        window.aistudio.openSelectKey();
      } else {
        setError(err.message || "Failed to generate image. Please try again.");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Layout>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Controls Panel */}
        <div className="lg:col-span-5 space-y-6">
          <section className="space-y-4">
            <h2 className="text-2xl font-serif font-bold">Studio Specification</h2>
            
            <div className="space-y-2">
              <label className="text-[10px] font-bold tracking-[0.2em] text-red-600 uppercase block">Active Studio Preset</label>
              <div className="w-full bg-white/[0.03] border border-white/10 rounded-lg p-5 text-sm leading-relaxed text-white/70 italic relative group">
                <div className="absolute top-0 right-0 p-2 opacity-20 group-hover:opacity-100 transition-opacity">
                   <svg className="w-4 h-4 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                     <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                   </svg>
                </div>
                {STUDIO_PRESET_PROMPT}
                <div className="mt-4 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span>
                  <span className="text-[10px] uppercase tracking-widest text-white/30 font-bold">Locked Specification</span>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-medium text-white/50 block uppercase tracking-wider">Rendering Engine</label>
                <select
                  value={config.model}
                  onChange={(e) => setConfig({ ...config, model: e.target.value as ModelType })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-red-600 appearance-none cursor-pointer"
                >
                  <option value={ModelType.FLASH}>Standard (Flash)</option>
                  <option value={ModelType.PRO}>Ultra Quality (Pro)*</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-white/50 block uppercase tracking-wider">Frame Geometry</label>
                <select
                  value={config.aspectRatio}
                  onChange={(e) => setConfig({ ...config, aspectRatio: e.target.value as any })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-red-600 appearance-none cursor-pointer"
                >
                  <option value="9:16">Portrait (9:16)</option>
                  <option value="1:1">Square (1:1)</option>
                  <option value="16:9">Landscape (16:9)</option>
                  <option value="3:4">Photo (3:4)</option>
                </select>
              </div>
            </div>

            {config.model === ModelType.PRO && (
              <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                <label className="text-xs font-medium text-white/50 block uppercase tracking-wider">Output Resolution</label>
                <select
                  value={config.imageSize}
                  onChange={(e) => setConfig({ ...config, imageSize: e.target.value as any })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-red-600 appearance-none cursor-pointer"
                >
                  <option value="1K">1K High Definition</option>
                  <option value="2K">2K Cinema Grade</option>
                  <option value="4K">4K Master Copy</option>
                </select>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-medium text-white/50 block uppercase tracking-wider">Face Architecture (Optional)</label>
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-white/10 rounded-lg h-24 flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-all group overflow-hidden"
              >
                {referenceImage ? (
                  <div className="relative w-full h-full">
                    <img src={referenceImage} alt="Reference" className="h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="text-xs font-bold tracking-widest">CHANGE FACE</span>
                    </div>
                  </div>
                ) : (
                  <>
                    <span className="text-white/40 group-hover:text-white transition-colors text-sm font-medium tracking-wide">UPLOAD IDENTITY</span>
                    <span className="text-[10px] text-white/20 mt-1 uppercase tracking-tighter">Maintain facial features across renders</span>
                  </>
                )}
                <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} accept="image/*" />
              </div>
              {referenceImage && (
                <button 
                  onClick={(e) => { e.stopPropagation(); setReferenceImage(null); }}
                  className="text-[10px] uppercase tracking-[0.2em] text-red-500 hover:text-red-400 mt-1"
                >
                  Reset identity to default
                </button>
              )}
            </div>

            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className={`w-full py-5 rounded-lg font-bold tracking-[0.3em] transition-all relative overflow-hidden group ${
                isGenerating 
                  ? 'bg-gray-800 cursor-not-allowed text-white/40' 
                  : 'bg-red-700 hover:bg-red-600 text-white shadow-[0_0_30px_rgba(185,28,28,0.2)]'
              }`}
            >
              <span className="relative z-10">{isGenerating ? 'PROCESSING...' : 'CAPTURE IMAGE'}</span>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-[shimmer_2s_infinite] pointer-events-none" />
            </button>

            {error && (
              <div className="p-3 bg-red-900/20 border border-red-500/50 rounded text-red-400 text-sm animate-in zoom-in-95">
                {error}
              </div>
            )}
          </section>

          {/* History Section */}
          <section className="space-y-4 pt-4 border-t border-white/10">
            <h3 className="text-xs font-bold tracking-[0.2em] text-white/40 uppercase">Session Archive</h3>
            <div className="grid grid-cols-4 gap-2">
              {history.map((img) => (
                <div 
                  key={img.id} 
                  className={`aspect-[9/16] bg-white/5 rounded-sm overflow-hidden cursor-pointer border-2 transition-all ${currentImage?.id === img.id ? 'border-red-600 scale-95 shadow-[0_0_15px_rgba(185,28,28,0.3)]' : 'border-transparent opacity-50 hover:opacity-100 hover:scale-105'}`}
                  onClick={() => setCurrentImage(img)}
                >
                  <img src={img.url} className="w-full h-full object-cover" />
                </div>
              ))}
              {history.length === 0 && (
                <div className="col-span-4 text-center py-8 text-white/10 text-xs uppercase tracking-widest font-bold border border-white/5 rounded">
                  Archive Empty
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Display Panel */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center bg-[#0d0d0d] rounded-2xl border border-white/5 p-4 min-h-[600px] relative overflow-hidden">
          {/* Background Ambient Glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-red-900/[0.03] blur-[150px] pointer-events-none rounded-full" />
          
          {isGenerating ? (
            <div className="flex flex-col items-center gap-8 z-10">
              <div className="w-72 aspect-[9/16] bg-white/[0.02] rounded-lg border border-white/10 shadow-2xl flex items-center justify-center relative overflow-hidden">
                 <div className="absolute inset-0 bg-gradient-to-b from-red-600/20 to-transparent h-1/3 animate-[scan_2s_linear_infinite]"></div>
                 <div className="w-12 h-12 border-2 border-red-600/30 border-t-red-600 rounded-full animate-spin"></div>
              </div>
              <div className="text-center space-y-3">
                <p className="font-serif italic text-xl text-white/60 tracking-wide">Developing Exposure...</p>
                <div className="flex gap-1 justify-center">
                  <span className="w-1 h-1 bg-red-600 rounded-full animate-bounce"></span>
                  <span className="w-1 h-1 bg-red-600 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                  <span className="w-1 h-1 bg-red-600 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                </div>
              </div>
            </div>
          ) : currentImage ? (
            <div className="w-full max-w-md flex flex-col items-center gap-8 z-[1] animate-in fade-in duration-700">
              <div className="relative group shadow-[0_0_80px_rgba(0,0,0,0.8)] border border-white/10 rounded overflow-hidden">
                <img 
                  src={currentImage.url} 
                  alt="Generated Portrait" 
                  className="w-full aspect-[9/16] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center p-8">
                  <a 
                    href={currentImage.url} 
                    download="cinematic-portrait.png"
                    className="w-full py-3 bg-white text-black text-xs font-bold rounded-sm hover:bg-gray-200 transition-colors tracking-widest text-center"
                  >
                    EXPORT MASTER
                  </a>
                </div>
              </div>
              <div className="text-center space-y-4 max-w-sm">
                <div className="flex items-center justify-center gap-3">
                   <div className="h-[1px] w-8 bg-white/10"></div>
                   <div className="text-[10px] tracking-[0.4em] uppercase text-white/40">Studio Render</div>
                   <div className="h-[1px] w-8 bg-white/10"></div>
                </div>
                <h3 className="font-serif italic text-2xl text-white/90 tracking-tight">"Sculptural Dominance"</h3>
                <p className="text-[10px] text-white/30 uppercase tracking-[0.2em]">
                  Captured at {new Date(currentImage.timestamp).toLocaleTimeString()} • Cinema Grade
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center space-y-6 max-md z-10">
              <div className="w-20 h-20 mx-auto bg-red-600/10 rounded-full flex items-center justify-center border border-red-600/20 relative">
                <div className="absolute inset-0 rounded-full border border-red-600/40 scale-125 animate-ping opacity-20"></div>
                <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                </svg>
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-serif tracking-tight">Studio Idle</h2>
                <p className="text-white/30 text-xs uppercase tracking-[0.2em] leading-loose">
                  Universal Cinematic Specification Loaded<br/>
                  Awaiting Capture Command
                </p>
              </div>
              <p className="text-white/20 text-xs italic px-8">
                The lighting and composition are permanently configured for "Sculptural Dominance". Adjust frame geometry or upload a face to begin.
              </p>
            </div>
          )}
        </div>
      </div>
      
      <style>{`
        @keyframes scan {
          from { transform: translateY(-100%); }
          to { transform: translateY(300%); }
        }
        @keyframes shimmer {
          100% { transform: translateX(100%); }
        }
      `}</style>
    </Layout>
  );
};

export default App;
