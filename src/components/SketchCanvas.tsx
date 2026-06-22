import React, { useRef, useState, useEffect } from 'react';
import { 
  Palette, Eraser, Trash2, Download, Square, 
  Sparkles, Check, CheckSquare, RefreshCcw, Brush
} from 'lucide-react';

export default function SketchCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#4f46e5'); // Indigo
  const [brushSize, setBrushSize] = useState(4);
  const [tool, setTool] = useState<'brush' | 'eraser'>('brush');

  const inkColors = [
    { value: '#0f172a', label: 'Органічний чорний', name: 'Obsidian' },
    { value: '#4f46e5', label: 'Патріотичний індиго', name: 'Indigo' },
    { value: '#059669', label: 'Смарагдовий зелений', name: 'Emerald' },
    { value: '#dc2626', label: 'Карміновий червоний', name: 'Crimson' },
    { value: '#ca8a04', label: 'Мутардовий золотий', name: 'Golden' },
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Secure the 2D context
    const context = canvas.getContext('2d');
    if (!context) return;

    // Configure brush drawing configurations
    context.lineCap = 'round';
    context.lineJoin = 'round';
    contextRef.current = context;
  }, []);

  // Update stroke size or color dynamically on the state transitions
  useEffect(() => {
    if (contextRef.current) {
      contextRef.current.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
      contextRef.current.lineWidth = brushSize;
    }
  }, [color, brushSize, tool]);

  // Dynamic ResizeObserver setup according to responsive standards
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const backupCanvas = document.createElement('canvas');
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        
        // Save current canvas drawings before resizing
        const ctx = canvas.getContext('2d');
        if (ctx && canvas.width > 0 && canvas.height > 0) {
          backupCanvas.width = canvas.width;
          backupCanvas.height = canvas.height;
          backupCanvas.getContext('2d')?.drawImage(canvas, 0, 0);
        }

        // Adjust dimensions to fit physical container size
        canvas.width = width;
        canvas.height = height;

        // Restore context properties
        const newCtx = canvas.getContext('2d');
        if (newCtx) {
          newCtx.lineCap = 'round';
          newCtx.lineJoin = 'round';
          newCtx.lineWidth = brushSize;
          newCtx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
          
          // Re-draw saved pixels onto resized dimensions
          if (backupCanvas.width > 0) {
            newCtx.drawImage(backupCanvas, 0, 0);
          }
        }
      }
    });

    resizeObserver.observe(container);
    return () => {
      resizeObserver.disconnect();
    };
  }, [color, brushSize, tool]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !contextRef.current) return;

    const coords = getCoordinates(e, canvas);
    contextRef.current.beginPath();
    contextRef.current.moveTo(coords.x, coords.y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !contextRef.current || !canvasRef.current) return;

    const coords = getCoordinates(e, canvasRef.current);
    contextRef.current.lineTo(coords.x, coords.y);
    contextRef.current.stroke();
  };

  const stopDrawing = () => {
    if (!contextRef.current) return;
    contextRef.current.closePath();
    setIsDrawing(false);
  };

  // Safe offset extractor for mouse or mobile touches
  const getCoordinates = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>,
    canvas: HTMLCanvasElement
  ) => {
    const rect = canvas.getBoundingClientRect();
    
    // Check if touch event
    if ('touches' in e) {
      if (e.touches.length === 0) return { x: 0, y: 0 };
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    } else {
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || !contextRef.current) return;
    
    contextRef.current.clearRect(0, 0, canvas.width, canvas.height);
  };

  const downloadSketch = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      const link = document.createElement('a');
      link.download = `digital-sketch-${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error('Download failed', err);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Title & info box */}
      <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            🎨 Біла дошка • Полотно ідей
          </h2>
          <p className="text-sm text-slate-500 mt-1">Вільне малювання, концептуальне планування, ескізи та графічні замітки прямо на сторінці</p>
        </div>
        <div className="flex gap-2 self-start md:self-center">
          <button
            onClick={clearCanvas}
            className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-100 rounded-xl px-3.5 py-2.5 hover:bg-rose-100 transition-all cursor-pointer"
            title="Очистити все"
          >
            <Trash2 className="w-4 h-4" /> Очистити полотно
          </button>
          
          <button
            onClick={downloadSketch}
            className="flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-xl px-3.5 py-2.5 hover:bg-indigo-100 transition-all cursor-pointer"
            title="Зберегти як PNG у завантаження"
          >
            <Download className="w-4 h-4" /> Завантажити ескіз
          </button>
        </div>
      </div>

      {/* Drawing board layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Color / Brush tools column */}
        <div className="lg:col-span-3 bg-white border border-slate-100 rounded-2xl p-5 shadow-sm space-y-6">
          <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50/70 border border-indigo-100 rounded-md px-2 py-0.5 inline-block">
            НАЛАШТУВАННЯ ПЕНЗЛЯ
          </span>

          {/* Tools switch brush vs eraser */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-400">ІНСТРУМЕНТ</h4>
            <div className="grid grid-cols-2 gap-2 bg-slate-50 p-1 rounded-xl border border-slate-150">
              <button
                type="button"
                onClick={() => setTool('brush')}
                className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  tool === 'brush' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-700'
                }`}
              >
                <Brush className="w-3.5 h-3.5" /> Пензель
              </button>
              <button
                type="button"
                onClick={() => setTool('eraser')}
                className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  tool === 'eraser' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-700'
                }`}
              >
                <Eraser className="w-3.5 h-3.5" /> Ластик
              </button>
            </div>
          </div>

          {/* Width slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <h4 className="font-bold text-slate-400">ШИРИНА ЛІНІЇ</h4>
              <span className="font-mono text-indigo-600 font-bold">{brushSize}px</span>
            </div>
            <input
              type="range"
              min="1"
              max="25"
              value={brushSize}
              onChange={(e) => setBrushSize(parseInt(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer"
            />
          </div>

          {/* Colors palette */}
          {tool === 'brush' && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-400">ПАЛІТРА ЧОРНИЛ</h4>
              <div className="flex flex-col gap-2">
                {inkColors.map((clr) => (
                  <button
                    key={clr.value}
                    type="button"
                    onClick={() => {
                      setColor(clr.value);
                      setTool('brush');
                    }}
                    className={`flex items-center gap-2.5 p-2 rounded-xl border text-left text-xs font-semibold cursor-pointer transition-all ${
                      color === clr.value && tool === 'brush' 
                        ? 'bg-slate-50 border-slate-300 font-bold' 
                        : 'border-transparent bg-transparent hover:bg-slate-50'
                    }`}
                  >
                    <span 
                      className="w-4.5 h-4.5 rounded-full border border-slate-300 flex-shrink-0 flex items-center justify-center" 
                      style={{ backgroundColor: clr.value }}
                    >
                      {color === clr.value && tool === 'brush' && (
                        <Check className="w-2.5 h-2.5 text-white mix-blend-difference" />
                      )}
                    </span>
                    <span className="text-slate-700">{clr.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Real drawing canvas column */}
        <div className="lg:col-span-9">
          <div 
            ref={containerRef} 
            className="w-full h-[500px] border border-slate-150 rounded-2xl bg-white shadow-inner relative cursor-crosshair overflow-hidden p-0"
          >
            {/* Real HTML5 drawing grid */}
            <canvas
              ref={canvasRef}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
              className="absolute inset-0 bg-slate-50/30"
              style={{ display: 'block' }}
            />
          </div>
        </div>

      </div>

    </div>
  );
}
