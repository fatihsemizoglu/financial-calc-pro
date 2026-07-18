import { useState } from 'react';
import { Terminal, Play, Loader2, AlertTriangle } from 'lucide-react';
import DOMPurify from 'dompurify';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { CalculationData } from '@/lib/api';

interface PythonCalculatorProps {
  calculation: CalculationData;
}

export default function PythonCalculator({ calculation }: PythonCalculatorProps) {
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [result, setResult] = useState<Record<string, any> | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Parse input fields
  const fields = (() => {
    if (!calculation?.fields) return [];
    if (Array.isArray(calculation.fields)) return calculation.fields;
    if (typeof calculation.fields === 'string') {
      try {
        const parsed = JSON.parse(calculation.fields.trim());
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }
    return [];
  })();

  const handleInputChange = (name: string, value: string) => {
    setInputs((prev) => ({ ...prev, [name]: value }));
  };

  const handleCalculate = async () => {
    setIsRunning(true);
    setError(null);
    setResult(null);

    try {
      const pythonCode = calculation.pythonCode || '';
      const inputValues = { ...inputs };

      // Use Pyodide (Python in browser)
      // Load Pyodide from CDN
      const pyodideScript = await loadPyodide();

      // Create Python runtime
      const pyodide = await pyodideScript.loadPyodide();

      // Convert inputs to Python dict
      const inputsJson = JSON.stringify(inputValues);
      pyodide.runPython(`
import json
inputs = json.loads('${inputsJson}')
      `);

      // Run user's Python code
      await pyodide.runPythonAsync(pythonCode);

      // Get result from Python
      const resultObj = pyodide.runPython(`
result if 'result' in dir() else {}
      `).toJs
        ? pyodide.runPython(`result`).toJs()
        : {};

      setResult(resultObj);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Python kodu çalıştırılamadı';
      setError(message);
      console.error('Python execution error:', err);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Input Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {fields.map((field: any) => (
          <div key={field.name} className="space-y-2">
            <Label htmlFor={field.name}>{field.label}</Label>
            <Input
              id={field.name}
              type={field.type === 'number' ? 'number' : 'text'}
              value={inputs[field.name] || ''}
              onChange={(e) => handleInputChange(field.name, e.target.value)}
              placeholder={field.placeholder || field.label}
              step={field.type === 'number' ? 'any' : undefined}
            />
          </div>
        ))}
      </div>

      {/* Calculate Button */}
      <Button
        onClick={handleCalculate}
        disabled={isRunning}
        className="w-full bg-emerald-600 hover:bg-emerald-700"
      >
        {isRunning ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            Hesaplanıyor...
          </>
        ) : (
          <>
            <Play className="h-4 w-4 mr-2" />
            Hesapla
          </>
        )}
      </Button>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-start gap-2">
            <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
            <div>
              <p className="font-medium text-red-800">Python Hatası</p>
              <pre className="text-sm text-red-700 mt-1 whitespace-pre-wrap font-mono">{error}</pre>
            </div>
          </div>
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-lg">
          <div className="flex items-center gap-2 mb-4">
            <Terminal className="h-5 w-5 text-emerald-600" />
            <h3 className="text-lg font-semibold text-emerald-800">Sonuçlar</h3>
          </div>

          {/* Render output template with result values */}
          {calculation.outputTemplate ? (
            <div
              className="prose prose-emerald max-w-none"
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(renderTemplate(calculation.outputTemplate, result), {
                  ALLOWED_TAGS: [
                    'p',
                    'br',
                    'strong',
                    'em',
                    'b',
                    'i',
                    'u',
                    's',
                    'h1',
                    'h2',
                    'h3',
                    'h4',
                    'h5',
                    'h6',
                    'ul',
                    'ol',
                    'li',
                    'a',
                    'span',
                    'div',
                    'table',
                    'thead',
                    'tbody',
                    'tfoot',
                    'tr',
                    'th',
                    'td',
                    'blockquote',
                    'code',
                    'pre',
                    'img',
                    'hr',
                  ],
                  ALLOWED_ATTR: ['href', 'title', 'src', 'alt', 'class', 'style'],
                  ALLOW_DATA_ATTR: false,
                }),
              }}
            />
          ) : (
            <div className="grid gap-3">
              {Object.entries(result).map(([key, value]) => (
                <div
                  key={key}
                  className="flex items-center justify-between p-3 bg-white rounded-lg"
                >
                  <span className="text-sm font-medium text-emerald-700">{key}</span>
                  <span className="text-lg font-bold text-emerald-900">{String(value)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Simple template renderer
function renderTemplate(template: string, data: Record<string, any>): string {
  return template.replace(/\{(\w+)\}/g, (match, key) => {
    return data[key] !== undefined ? String(data[key]) : match;
  });
}

// Load Pyodide from CDN
async function loadPyodide() {
  // Check if already loaded
  if ((window as any).pyodideInstance) {
    return (window as any).pyodideInstance;
  }

  // Load script tag
  if (!(window as any).loadPyodide) {
    await new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/pyodide.js';
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Pyodide CDN yüklenemedi'));
      document.head.appendChild(script);
    });
  }

  // Initialize Pyodide
  const pyodide = await (window as any).loadPyodide();
  (window as any).pyodideInstance = pyodide;
  return pyodide;
}
