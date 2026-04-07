import { useState, useEffect } from 'react';
import { ArrowRight, Sparkles, FileText, Upload } from 'lucide-react';
import { Header } from './components/Header';
import { LanguageSelector } from './components/LanguageSelector';
import { TextInput } from './components/TextInput';
import { FileUpload } from './components/FileUpload';
import { LoadingSpinner } from './components/LoadingSpinner';
import { ResultsDisplay } from './components/ResultsDisplay';
import { apiService } from './services/api';
import type { Language, InputMode } from './types';

function App() {
  const [languages, setLanguages] = useState<Language[]>([]);
  const [geminiConfigured, setGeminiConfigured] = useState(false);
  const [inputMode, setInputMode] = useState<InputMode>('text');
  const [sourceLanguage, setSourceLanguage] = useState('hin_Deva');
  const [targetLanguage, setTargetLanguage] = useState('eng_Latn');
  const [inputText, setInputText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [translatedText, setTranslatedText] = useState('');
  const [simplifiedText, setSimplifiedText] = useState('');
  const [isSimplifyEnabled, setIsSimplifyEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasTranslated, setHasTranslated] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        const [langs, health] = await Promise.all([
          apiService.getLanguages(),
          apiService.healthCheck(),
        ]);
        setLanguages(langs);
        setGeminiConfigured(health.gemini_configured);
      } catch (err) {
        console.error('Failed to initialize:', err);
        setError('Failed to connect to backend. Please ensure the server is running.');
      }
    };
    init();
  }, []);

  const handleTranslate = async () => {
    if (!inputText.trim() && !selectedFile) {
      setError('Please provide text or upload a PDF file.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setTranslatedText('');
    setSimplifiedText('');
    setHasTranslated(false);

    try {
      const result = await apiService.translate(
        inputText,
        sourceLanguage,
        targetLanguage,
        selectedFile || undefined
      );

      setTranslatedText(result.translated_text);
      setHasTranslated(true);

      if (isSimplifyEnabled && geminiConfigured && result.translated_text) {
        const simplifyResult = await apiService.simplify(result.translated_text, true);
        setSimplifiedText(simplifyResult.simplified_text);
      }
    } catch (err) {
      console.error('Translation error:', err);
      setError(err instanceof Error ? err.message : 'Translation failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    const content = isSimplifyEnabled && simplifiedText ? simplifiedText : translatedText;
    await navigator.clipboard.writeText(content);
  };

  const handleDownload = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <Header geminiConfigured={geminiConfigured} />

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="space-y-6">
            <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-600" />
                Input Configuration
              </h2>

              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <LanguageSelector
                    label="Source Language"
                    languages={languages}
                    value={sourceLanguage}
                    onChange={setSourceLanguage}
                  />
                  <LanguageSelector
                    label="Target Language"
                    languages={languages}
                    value={targetLanguage}
                    onChange={setTargetLanguage}
                  />
                </div>

                {/* Input Mode Buttons */}
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-3">Input Method</p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setInputMode('text')}
                      className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-sm font-medium transition-all ${inputMode === 'text'
                          ? 'bg-indigo-600 text-white shadow-md'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                      <FileText className="w-4 h-4" />
                      Text Input
                    </button>
                    <button
                      onClick={() => setInputMode('pdf')}
                      className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-sm font-medium transition-all ${inputMode === 'pdf'
                          ? 'bg-indigo-600 text-white shadow-md'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                      <Upload className="w-4 h-4" />
                      PDF Upload
                    </button>
                  </div>
                </div>

                {/* Input Content */}
                <div className="border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
                  {inputMode === 'text' ? (
                    <TextInput
                      value={inputText}
                      onChange={(text) => {
                        setInputText(text);
                        setError(null);
                      }}
                    />
                  ) : (
                    <FileUpload onFileSelect={handleFileSelect} />
                  )}
                </div>

                {/* Simplify Checkbox */}
                {geminiConfigured && (
                  <div className="mt-4 p-4 bg-indigo-50 border border-indigo-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        id="simplify"
                        checked={isSimplifyEnabled}
                        onChange={(e) => setIsSimplifyEnabled(e.target.checked)}
                        className="w-5 h-5 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500 cursor-pointer"
                      />
                      <label htmlFor="simplify" className="text-sm text-gray-700 flex items-center gap-2 cursor-pointer">
                        <Sparkles className="w-4 h-4 text-indigo-600" />
                        Generate plain-language summary
                      </label>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-4 rounded-lg">
                <p className="font-medium">Error</p>
                <p className="text-sm">{error}</p>
              </div>
            )}

            {/* Translate Button */}
            <button
              onClick={handleTranslate}
              disabled={isLoading || (!inputText.trim() && !selectedFile)}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg disabled:shadow-md"
            >
              {isLoading ? (
                <LoadingSpinner message="Translating..." />
              ) : (
                <>
                  <ArrowRight className="w-5 h-5" />
                  Translate Document
                </>
              )}
            </button>
          </div>

          {/* Output Section */}
          <div className="space-y-6">
            <ResultsDisplay
              translatedText={translatedText}
              simplifiedText={simplifiedText}
              isSimplifyEnabled={isSimplifyEnabled && geminiConfigured}
              showSimplified={hasTranslated}
              onCopy={handleCopy}
              onDownload={handleDownload}
              loading={isLoading}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
