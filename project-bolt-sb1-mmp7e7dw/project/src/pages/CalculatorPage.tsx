import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Delete } from 'lucide-react';

export function CalculatorPage() {
  const [display, setDisplay] = useState('0');
  const [previousValue, setPreviousValue] = useState<number | null>(null);
  const [operation, setOperation] = useState<string | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);
  const [message, setMessage] = useState('');
  const { user } = useAuth();

  const inputDigit = (digit: string) => {
    if (waitingForOperand) {
      setDisplay(digit);
      setWaitingForOperand(false);
    } else {
      setDisplay(display === '0' ? digit : display + digit);
    }
  };

  const inputDecimal = () => {
    if (waitingForOperand) {
      setDisplay('0.');
      setWaitingForOperand(false);
    } else if (display.indexOf('.') === -1) {
      setDisplay(display + '.');
    }
  };

  const clear = () => {
    setDisplay('0');
    setPreviousValue(null);
    setOperation(null);
    setWaitingForOperand(false);
  };

  const performOperation = (nextOperation: string) => {
    const inputValue = parseFloat(display);

    if (previousValue === null) {
      setPreviousValue(inputValue);
    } else if (operation) {
      const currentValue = previousValue;
      const newValue = calculate(currentValue, inputValue, operation);

      setDisplay(String(newValue));
      setPreviousValue(newValue);
    }

    setWaitingForOperand(true);
    setOperation(nextOperation);
  };

  const calculate = (firstOperand: number, secondOperand: number, op: string): number => {
    switch (op) {
      case '+':
        return firstOperand + secondOperand;
      case '-':
        return firstOperand - secondOperand;
      case '*':
        return firstOperand * secondOperand;
      case '/':
        return firstOperand / secondOperand;
      default:
        return secondOperand;
    }
  };

  const saveCalculation = async (expr: string, result: number, op: string, op1: number, op2: number) => {
    if (!user) return;

    try {
      const { error } = await supabase.from('calculations').insert({
        user_id: user.id,
        expression: expr,
        result,
        operation: op,
        operand1: op1,
        operand2: op2,
      });

      if (error) throw error;

      setMessage('Calculation saved!');
      setTimeout(() => setMessage(''), 2000);
    } catch (error) {
      console.error('Error saving calculation:', error);
    }
  };

  const performEquals = () => {
    const inputValue = parseFloat(display);

    if (previousValue !== null && operation) {
      const result = calculate(previousValue, inputValue, operation);
      const expression = `${previousValue} ${operation} ${inputValue}`;

      saveCalculation(expression, result, operation, previousValue, inputValue);

      setDisplay(String(result));
      setPreviousValue(null);
      setOperation(null);
      setWaitingForOperand(true);
    }
  };

  const buttons = [
    ['7', '8', '9', '/'],
    ['4', '5', '6', '*'],
    ['1', '2', '3', '-'],
    ['0', '.', '=', '+'],
  ];

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
        <div className="bg-slate-900 text-white text-right p-6 rounded-xl mb-6 min-h-[80px] flex items-center justify-end">
          <div>
            {operation && previousValue !== null && (
              <div className="text-sm text-slate-400 mb-1">
                {previousValue} {operation}
              </div>
            )}
            <div className="text-4xl font-light break-all">{display}</div>
          </div>
        </div>

        {message && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-2 rounded-lg text-sm mb-4 text-center">
            {message}
          </div>
        )}

        <div className="grid grid-cols-4 gap-3 mb-4">
          {buttons.map((row, i) => (
            row.map((btn) => {
              const isOperation = ['+', '-', '*', '/'].includes(btn);
              const isEquals = btn === '=';

              return (
                <button
                  key={`${i}-${btn}`}
                  onClick={() => {
                    if (btn === '=') {
                      performEquals();
                    } else if (isOperation) {
                      performOperation(btn);
                    } else if (btn === '.') {
                      inputDecimal();
                    } else {
                      inputDigit(btn);
                    }
                  }}
                  className={`
                    h-16 rounded-xl font-semibold text-lg transition-all
                    ${isEquals
                      ? 'bg-green-600 hover:bg-green-700 text-white'
                      : isOperation
                      ? 'bg-blue-600 hover:bg-blue-700 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                    }
                    ${btn === '0' ? 'col-span-1' : ''}
                  `}
                >
                  {btn}
                </button>
              );
            })
          ))}
        </div>

        <button
          onClick={clear}
          className="w-full h-14 bg-red-600 hover:bg-red-700 text-white rounded-xl font-semibold flex items-center justify-center gap-2 transition-all"
        >
          <Delete className="w-5 h-5" />
          Clear
        </button>
      </div>
    </div>
  );
}
