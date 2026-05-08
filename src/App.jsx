import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Delete, Divide, Minus, Plus, X, RotateCcw, Equal } from 'lucide-react';

const App = () => {
  const [display, setDisplay] = useState('0');
  const [equation, setEquation] = useState('');
  const [isDone, setIsDone] = useState(false);
  const displayRef = useRef(null);

  const handleNumber = useCallback((num) => {
    if (isDone) {
      setDisplay(num);
      setEquation('');
      setIsDone(false);
    } else {
      setDisplay(prev => prev === '0' && num !== '0' ? num : prev === '0' && num === '0' ? '0' : prev + num);
    }
  }, [isDone]);

  const handleOperator = useCallback((op) => {
    setIsDone(false);
    if (isDone) {
      setEquation(display + ' ' + op);
      setDisplay('0');
    } else if (display !== '0' || op === '-') {
      setEquation(prev => prev + display + ' ' + op);
      setDisplay('0');
    }
  }, [display, isDone]);

  const calculate = useCallback(() => {
    try {
      if (equation === '' && display === '0') return;
      
      const fullEquation = equation + display;
      const sanitizedEquation = fullEquation
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/--/g, '+')
        .trim();

      if (sanitizedEquation.includes('/0') && !sanitizedEquation.includes('/0.')) {
        throw new Error('Division by zero');
      }

      const result = new Function('return ' + sanitizedEquation)();
      
      if (!isFinite(result)) {
        throw new Error('Invalid result');
      }

      const formattedResult = Number.isInteger(result) 
        ? result.toString() 
        : parseFloat(result.toFixed(10)).toString();

      setEquation(fullEquation + ' =');
      setDisplay(formattedResult);
      setIsDone(true);
    } catch (error) {
      setDisplay('Error');
      setEquation('');
      setTimeout(() => clear(), 1500);
    }
  }, [display, equation]);

  const clear = useCallback(() => {
    setDisplay('0');
    setEquation('');
    setIsDone(false);
  }, []);

  const deleteLast = useCallback(() => {
    if (isDone) {
      clear();
    } else {
      setDisplay(prev => prev.length > 1 ? prev.slice(0, -1) : '0');
    }
  }, [isDone, clear]);

  const handleDecimal = useCallback(() => {
    if (isDone) {
      setDisplay('0.');
      setEquation('');
      setIsDone(false);
    } else if (!display.includes('.')) {
      setDisplay(prev => prev + '.');
    }
  }, [isDone, display]);

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (/[0-9]/.test(e.key)) {
        handleNumber(e.key);
      } else if (['+', '-', '*', '/'].test(e.key)) {
        const ops = { '*': '×', '/': '÷', '+': '+', '-': '-' };
        handleOperator(ops[e.key]);
      } else if (e.key === 'Enter' || e.key === '=') {
        calculate();
      } else if (e.key === 'Backspace') {
        deleteLast();
      } else if (e.key === 'Escape') {
        clear();
      } else if (e.key === '.') {
        handleDecimal();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNumber, handleOperator, calculate, deleteLast, clear, handleDecimal]);

  // Auto-resize display text
  useEffect(() => {
    if (displayRef.current) {
      const length = display.length;
      const baseSize = 4; // 4rem for short numbers
      const minSize = 2; // 2rem for very long numbers
      const newSize = Math.max(minSize, baseSize - (length - 8) * 0.3);
      displayRef.current.style.fontSize = `${newSize}rem`;
    }
  }, [display]);

  const Button = ({ children, onClick, variant = 'default', className = '' }) => {
    const variants = {
      default: 'bg-[#F5F0E8] hover:bg-[#EDE5D8] text-[#2C1810] border border-[#D4C5B2]',
      operator: 'bg-[#8B7355] hover:bg-[#6B5B45] text-[#F5F0E8] border border-[#6B5B45] shadow-lg',
      action: 'bg-[#D4C5B2] hover:bg-[#C4B5A2] text-[#2C1810] border border-[#C4B5A2]',
      danger: 'bg-[#E8DDD0] hover:bg-[#D8CDC0] text-[#8B4513] border border-[#D4C5B2]'
    };

    return (
      <button
        onClick={onClick}
        className={`h-16 w-full rounded-lg text-xl transition-all duration-200 active:scale-95 
          flex items-center justify-center ${variants[variant]} ${className}
          font-serif tracking-wide shadow-sm hover:shadow-md`}
      >
        {children}
      </button>
    );
  };

  <Equal size={28} strokeWidth={2.5} />

  return (
    <div className="min-h-screen flex items-center justify-center p-4 font-sans"
      style={{
        background: 'linear-gradient(135deg, #2C1810 0%, #4A3728 50%, #2C1810 100%)',
        backgroundImage: `
          radial-gradient(circle at 20% 50%, rgba(139, 115, 85, 0.1) 0%, transparent 50%),
          radial-gradient(circle at 80% 50%, rgba(139, 115, 85, 0.1) 0%, transparent 50%),
          linear-gradient(135deg, #2C1810 0%, #4A3728 50%, #2C1810 100%)
        `
      }}>
      <div className="w-full max-w-sm rounded-[2rem] p-8 shadow-2xl border-2 border-[#8B7355]"
        style={{
          background: 'linear-gradient(180deg, #F5F0E8 0%, #EDE5D8 100%)',
          boxShadow: '0 25px 50px -12px rgba(44, 24, 16, 0.5), 0 0 0 1px rgba(139, 115, 85, 0.3)'
        }}>
        
        {/* Header / Brand */}
        <div className="flex justify-between items-center mb-8 px-2">
          <div className="flex items-center gap-2">
            <div className="text-xs font-bold tracking-[0.2em] uppercase text-[#6B5B45] font-serif">
              Deeman & Co.
            </div>
            <div className="text-[10px] text-[#8B7355] font-serif italic">Est. 1847</div>
          </div>
          <div className="flex gap-1.5 items-center">
            <div className="w-1.5 h-1.5 rounded-full bg-[#8B7355] shadow-md" />
            <div className="w-1.5 h-1.5 rounded-full bg-[#6B5B45] shadow-md" />
            <div className="w-1.5 h-1.5 rounded-full bg-[#4A3728] shadow-md" />
          </div>
        </div>

        {/* Display Area */}
        <div className="mb-6 px-4 py-4 bg-[#FDFBF7] rounded-xl border-2 border-[#D4C5B2] shadow-inner">
          <div className="h-6 text-[#8B7355] text-sm font-medium mb-1 overflow-hidden whitespace-nowrap font-mono tracking-tight">
            {equation || '\u00A0'}
          </div>
          <div 
            ref={displayRef}
            className="text-5xl font-light text-[#2C1810] overflow-hidden text-ellipsis whitespace-nowrap font-serif transition-all duration-200"
          >
            {display}
          </div>
        </div>

        {/* Controls */}
        <div className="grid grid-cols-4 gap-2.5">
          <Button variant="danger" onClick={clear}>
            <RotateCcw size={18} strokeWidth={1.5} />
          </Button>
          <Button variant="action" onClick={deleteLast}>
            <Delete size={18} strokeWidth={1.5} />
          </Button>
          <Button variant="action" onClick={() => handleOperator('÷')}>
            <Divide size={18} strokeWidth={1.5} />
          </Button>
          <Button variant="operator" onClick={() => handleOperator('×')}>
            <X size={18} strokeWidth={2} />
          </Button>

          {[7, 8, 9].map(n => (
            <Button key={n} onClick={() => handleNumber(n.toString())}>{n}</Button>
          ))}
          <Button variant="operator" onClick={() => handleOperator('-')}>
            <Minus size={18} strokeWidth={2} />
          </Button>

          {[4, 5, 6].map(n => (
            <Button key={n} onClick={() => handleNumber(n.toString())}>{n}</Button>
          ))}
          <Button variant="operator" onClick={() => handleOperator('+')}>
            <Plus size={18} strokeWidth={2} />
          </Button>

          {[1, 2, 3].map(n => (
            <Button key={n} onClick={() => handleNumber(n.toString())}>{n}</Button>
          ))}
          <Button variant="operator" className="row-span-2 !h-auto bg-[#4A3728] hover:bg-[#3A2718]" onClick={calculate}>
  <Equal size={28} strokeWidth={2.5} />
</Button>

          <Button className="col-span-2" onClick={() => handleNumber('0')}>0</Button>
          <Button onClick={handleDecimal}>.</Button>
        </div>
        
        {/* Decorative footer */}
        <div className="mt-8 flex justify-center items-center gap-4">
          <div className="w-12 h-px bg-[#D4C5B2]" />
          <div className="text-[10px] text-[#8B7355] font-serif italic tracking-widest">Handcrafted</div>
          <div className="w-12 h-px bg-[#D4C5B2]" />
        </div>
      </div>
    </div>
  );
};

export default App;