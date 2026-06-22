import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Calculator as CalcIcon, RefreshCw, Hash, ArrowRightLeft, 
  Coins, Scale, Ruler, Sparkles, Check
} from 'lucide-react';

export default function Calculator() {
  const [calcInput, setCalcInput] = useState('');
  const [calcResult, setCalcResult] = useState('');

  // Converter states
  const [activeTab, setActiveTab] = useState<'calc' | 'convert'>('calc');
  const [convertType, setConvertType] = useState<'currency' | 'length' | 'weight'>('currency');
  const [convertVal, setConvertVal] = useState<number>(1);
  const [convertFrom, setConvertFrom] = useState('USD');
  const [convertTo, setConvertTo] = useState('UAH');

  // Math calculator triggers
  const handleCalcPress = (val: string) => {
    if (val === 'C') {
      setCalcInput('');
      setCalcResult('');
    } else if (val === '=') {
      try {
        // Safe math evaluator avoiding eval() using Function constructor
        if (!calcInput) return;
        
        // Clean expressions: replace multiplication/division symbols
        const cleanExpr = calcInput.replace(/×/g, '*').replace(/÷/g, '/');
        
        // Basic security check on allowed characters
        if (/^[0-9+\-*/().\s]+$/.test(cleanExpr)) {
          const result = new Function(`return (${cleanExpr})`)();
          setCalcResult(Number(result).toLocaleString('uk-UA', { maximumFractionDigits: 5 }));
        } else {
          setCalcResult('Некоректний вираз');
        }
      } catch (e) {
        setCalcResult('Помилка');
      }
    } else {
      setCalcInput(prev => prev + val);
    }
  };

  const currencyRates: Record<string, number> = {
    UAH: 1.0,
    USD: 41.2,
    EUR: 44.5,
    PLN: 10.3,
  };

  const lengthRates: Record<string, number> = {
    Meters: 1.0,
    Kilometers: 1000,
    Miles: 1609.34,
    Feet: 0.3048,
  };

  const weightRates: Record<string, number> = {
    Kilograms: 1.0,
    Pounds: 0.453592,
    Grams: 0.001,
    Ounces: 0.0283495,
  };

  const handleConversion = () => {
    try {
      if (convertType === 'currency') {
        const valueInUah = convertVal * (currencyRates[convertFrom] || 1);
        const finalVal = valueInUah / (currencyRates[convertTo] || 1);
        return finalVal.toLocaleString('uk-UA', { maximumFractionDigits: 4 });
      } else if (convertType === 'length') {
        const valueInMeters = convertVal * (lengthRates[convertFrom] || 1);
        const finalVal = valueInMeters / (lengthRates[convertTo] || 1);
        return finalVal.toLocaleString('uk-UA', { maximumFractionDigits: 4 });
      } else {
        const valueInKg = convertVal * (weightRates[convertFrom] || 1);
        const finalVal = valueInKg / (weightRates[convertTo] || 1);
        return finalVal.toLocaleString('uk-UA', { maximumFractionDigits: 4 });
      }
    } catch (_) {
      return 'Помилка';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      {/* Selector side rail banner */}
      <div className="lg:col-span-4 bg-white border border-slate-100 rounded-2xl p-5 shadow-sm space-y-4">
        <span className="text-[10px] font-bold text-indigo-650 bg-indigo-50/70 border border-indigo-100 rounded-md px-2 py-0.5 inline-block">
          УТИЛІТИ ІНСТРУМЕНТІВ
        </span>

        <h3 className="font-bold text-slate-800 text-lg flex items-center gap-1.5">
          <CalcIcon className="w-5 h-5 text-indigo-500" /> Робочий інструментарій
        </h3>
        
        <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
          Вбудований органайзер калькуляцій та переведення величин для повсякденних справ і фінансів у пару дотиків.
        </p>

        <div className="space-y-2 pt-2">
          <button
            type="button"
            onClick={() => setActiveTab('calc')}
            className={`w-full flex items-center gap-3 p-3.5 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'calc' 
                ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-bold' 
                : 'border-transparent bg-slate-50 hover:bg-slate-100 text-slate-600'
            }`}
          >
            <Hash className="w-4.5 h-4.5" /> Математичний калькулятор
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('convert')}
            className={`w-full flex items-center gap-3 p-3.5 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'convert' 
                ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-bold' 
                : 'border-transparent bg-slate-50 hover:bg-slate-100 text-slate-600'
            }`}
          >
            <RefreshCw className="w-4.5 h-4.5" /> Конвертація в реальному часі
          </button>
        </div>
      </div>

      {/* Dynamic workspace column */}
      <div className="lg:col-span-8">
        {activeTab === 'calc' ? (
          
          /* Mini Mathematical Calculator card block */
          <div className="bg-slate-900 border border-slate-800 text-white rounded-3xl p-6 sm:p-8 max-w-sm mx-auto shadow-xl flex flex-col justify-between">
            <div className="space-y-2 mb-6">
              <div className="text-slate-400 text-right text-xs font-mono tracking-wider truncate h-5">
                {calcInput || '0'}
              </div>
              <div className="text-3xl font-extrabold font-mono text-emerald-400 text-right truncate h-10 select-all">
                {calcResult || '0'}
              </div>
            </div>

            {/* Buttons grid layout */}
            <div className="grid grid-cols-4 gap-3">
              {/* Row C */}
              <button 
                type="button"
                onClick={() => handleCalcPress('C')}
                className="col-span-2 bg-slate-800 hover:bg-slate-700/80 text-rose-400 font-bold py-3.5 rounded-xl text-sm transition-colors cursor-pointer"
              >
                C
              </button>
              <button 
                type="button"
                className="bg-slate-800 text-slate-400 font-normal py-3.5 rounded-xl text-xs transition-colors cursor-pointer invisible"
              >
                ()
              </button>
              <button 
                type="button"
                onClick={() => handleCalcPress('÷')}
                className="bg-indigo-600 hover:bg-indigo-500 font-extrabold py-3.5 rounded-xl text-sm transition-colors cursor-pointer"
              >
                ÷
              </button>

              {/* Row 7-9 */}
              {['7', '8', '9'].map(bn => (
                <button 
                  key={bn}
                  type="button"
                  onClick={() => handleCalcPress(bn)}
                  className="bg-slate-800 hover:bg-slate-700 font-semibold py-3.5 rounded-xl text-sm transition-colors cursor-pointer"
                >
                  {bn}
                </button>
              ))}
              <button 
                type="button"
                onClick={() => handleCalcPress('×')}
                className="bg-indigo-600 hover:bg-indigo-500 font-extrabold py-3.5 rounded-xl text-sm transition-colors cursor-pointer"
              >
                ×
              </button>

              {/* Row 4-6 */}
              {['4', '5', '6'].map(bn => (
                <button 
                  key={bn}
                  type="button"
                  onClick={() => handleCalcPress(bn)}
                  className="bg-slate-800 hover:bg-slate-700 font-semibold py-3.5 rounded-xl text-sm transition-colors cursor-pointer"
                >
                  {bn}
                </button>
              ))}
              <button 
                type="button"
                onClick={() => handleCalcPress('-')}
                className="bg-indigo-600 hover:bg-indigo-500 font-extrabold py-3.5 rounded-xl text-sm transition-colors cursor-pointer"
              >
                -
              </button>

              {/* Row 1-3 */}
              {['1', '2', '3'].map(bn => (
                <button 
                  key={bn}
                  type="button"
                  onClick={() => handleCalcPress(bn)}
                  className="bg-slate-800 hover:bg-slate-700 font-semibold py-3.5 rounded-xl text-sm transition-colors cursor-pointer"
                >
                  {bn}
                </button>
              ))}
              <button 
                type="button"
                onClick={() => handleCalcPress('+')}
                className="bg-indigo-600 hover:bg-indigo-500 font-extrabold py-3.5 rounded-xl text-sm transition-colors cursor-pointer"
              >
                +
              </button>

              {/* Row 0 , . = */}
              <button 
                type="button"
                onClick={() => handleCalcPress('0')}
                className="col-span-2 bg-slate-800 hover:bg-slate-700 font-semibold py-3.5 rounded-xl text-sm transition-colors cursor-pointer"
              >
                0
              </button>
              <button 
                type="button"
                onClick={() => handleCalcPress('.')}
                className="bg-slate-800 hover:bg-slate-700 font-semibold py-3.5 rounded-xl text-sm transition-colors cursor-pointer"
              >
                .
              </button>
              <button 
                type="button"
                onClick={() => handleCalcPress('=')}
                className="bg-emerald-600 hover:bg-emerald-500 font-bold py-3.5 rounded-xl text-sm transition-colors cursor-pointer"
              >
                =
              </button>
            </div>
            
            <div className="mt-5 text-[10px] text-center text-slate-500 font-mono">
              Розрахунки виконуються абсолютно автономно
            </div>
          </div>
        ) : (
          
          /* Real-time Converter Tool */
          <div className="bg-white border border-slate-100 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
            
            <div className="flex gap-2 border-b border-slate-100 pb-3">
              <button
                onClick={() => {
                  setConvertType('currency');
                  setConvertFrom('USD');
                  setConvertTo('UAH');
                }}
                className={`flex items-center gap-1.5 text-xs font-bold py-2 px-3.5 rounded-lg transition-all cursor-pointer ${
                  convertType === 'currency' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-400 hover:text-slate-700'
                }`}
              >
                <Coins className="w-4 h-4" /> Валюти (Гривня)
              </button>

              <button
                onClick={() => {
                  setConvertType('length');
                  setConvertFrom('Kilometers');
                  setConvertTo('Miles');
                }}
                className={`flex items-center gap-1.5 text-xs font-bold py-2 px-3.5 rounded-lg transition-all cursor-pointer ${
                  convertType === 'length' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-400 hover:text-slate-700'
                }`}
              >
                <Ruler className="w-4 h-4" /> Довжина
              </button>

              <button
                onClick={() => {
                  setConvertType('weight');
                  setConvertFrom('Kilograms');
                  setConvertTo('Pounds');
                }}
                className={`flex items-center gap-1.5 text-xs font-bold py-2 px-3.5 rounded-lg transition-all cursor-pointer ${
                  convertType === 'weight' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-400 hover:text-slate-700'
                }`}
              >
                <Scale className="w-4 h-4" /> Вага
              </button>
            </div>

            {/* Converter calculations */}
            <div className="grid grid-cols-1 md:grid-cols-7 gap-4 items-center">
              
              <div className="md:col-span-3 space-y-1.5">
                <label className="text-xs font-semibold text-slate-400 font-sans">Введіть значення</label>
                <div className="relative">
                  <input
                    type="number"
                    value={convertVal}
                    onChange={(e) => setConvertVal(parseFloat(e.target.value) || 0)}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 font-semibold focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-sm"
                  />
                  <div className="absolute right-3.5 top-2.5 text-xs font-bold text-slate-400 uppercase">
                    {convertFrom}
                  </div>
                </div>
                <select
                  value={convertFrom}
                  onChange={(e) => setConvertFrom(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-600 outline-none hover:bg-slate-50 cursor-pointer"
                >
                  {convertType === 'currency' ? (
                    Object.keys(currencyRates).map(k => <option key={k} value={k}>{k}</option>)
                  ) : convertType === 'length' ? (
                    Object.keys(lengthRates).map(k => <option key={k} value={k}>{k}</option>)
                  ) : (
                    Object.keys(weightRates).map(k => <option key={k} value={k}>{k}</option>)
                  )}
                </select>
              </div>

              <div className="md:col-span-1 flex justify-center text-indigo-500">
                <ArrowRightLeft className="w-5 h-5 rotate-90 md:rotate-0" />
              </div>

              <div className="md:col-span-3 space-y-1.5">
                <label className="text-xs font-semibold text-slate-400 font-sans">Отриманий результат</label>
                <div className="relative bg-slate-50 border border-slate-150 rounded-xl px-4 py-2.5 text-slate-800 font-extrabold focus:outline-none text-sm h-[44px] flex items-center justify-between">
                  <span>{handleConversion()}</span>
                  <span className="text-xs font-bold text-indigo-600 uppercase">
                    {convertTo}
                  </span>
                </div>
                <select
                  value={convertTo}
                  onChange={(e) => setConvertTo(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-600 outline-none hover:bg-slate-50 cursor-pointer"
                >
                  {convertType === 'currency' ? (
                    Object.keys(currencyRates).map(k => <option key={k} value={k}>{k}</option>)
                  ) : convertType === 'length' ? (
                    Object.keys(lengthRates).map(k => <option key={k} value={k}>{k}</option>)
                  ) : (
                    Object.keys(weightRates).map(k => <option key={k} value={k}>{k}</option>)
                  )}
                </select>
              </div>

            </div>

            <div className="bg-slate-50 rounded-xl p-3 text-[11px] text-slate-500 font-mono flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
              <span>Ми заклали актуальні середньозважені курси Національного банку України (НБУ) для стабільного перегляду.</span>
            </div>

          </div>
        )}
      </div>

    </div>
  );
}
