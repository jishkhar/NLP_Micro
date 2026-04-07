import { Copy, Download, FileText, Sparkles } from 'lucide-react';
import { useState } from 'react';

interface ResultsDisplayProps {
  translatedText: string;
  simplifiedText: string;
  isSimplifyEnabled: boolean;
  showSimplified: boolean;
  onCopy: () => void;
  onDownload: (content: string, filename: string) => void;
  loading?: boolean;
}

export function ResultsDisplay({
  translatedText,
  simplifiedText,
  isSimplifyEnabled,
  showSimplified,
  onCopy,
  onDownload,
  loading
}: ResultsDisplayProps) {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'translated' | 'simplified'>(
    showSimplified ? 'simplified' : 'translated'
  );

  const handleCopy = () => {
    onCopy();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = (content: string, filename: string) => {
    onDownload(content, filename);
  };

  const content = activeTab === 'simplified' ? simplifiedText : translatedText;

  if (loading) {
    return null;
  }

  if (!translatedText) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-12 text-center">
        <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500 font-medium">Translate a document to see the results here</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      {/* Tab Navigation */}
      <div className="flex border-b border-gray-200 bg-gray-50">
        {isSimplifyEnabled && showSimplified && (
          <button
            onClick={() => setActiveTab('simplified')}
            className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-colors ${
              activeTab === 'simplified'
                ? 'bg-white text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Simplified
          </button>
        )}
        <button
          onClick={() => setActiveTab('translated')}
          className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-colors ${
            activeTab === 'translated'
              ? 'bg-white text-indigo-600 border-b-2 border-indigo-600'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
          }`}
        >
          <FileText className="w-4 h-4" />
          Full Translation
        </button>
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Action Buttons */}
        <div className="flex justify-end gap-2 mb-4">
          <button
            onClick={handleCopy}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Copy className="w-4 h-4" />
            {copied ? 'Copied!' : 'Copy'}
          </button>
          <button
            onClick={() => handleDownload(content, `${activeTab}.txt`)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Download className="w-4 h-4" />
            Download
          </button>
        </div>
        
        {/* Text Display */}
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-6 max-h-96 overflow-y-auto border border-gray-200">
          <pre className="whitespace-pre-wrap text-sm text-gray-800 font-sans leading-relaxed">
            {content || 'No content available'}
          </pre>
        </div>
      </div>
    </div>
  );
}

export default ResultsDisplay;
