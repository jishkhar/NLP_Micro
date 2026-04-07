import { Scale, CheckCircle, AlertCircle } from 'lucide-react';

interface HeaderProps {
  geminiConfigured: boolean;
}

export function Header({ geminiConfigured }: HeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 py-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-xl shadow-md">
              <Scale className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Legal Aid Translator</h1>
              <p className="text-sm text-gray-500">Indian Languages → English with Simplification</p>
            </div>
          </div>
          
          <div className="px-4 py-2 rounded-full" style={{
            backgroundColor: geminiConfigured ? '#dcfce7' : '#fef3c7'
          }}>
            <div className="flex items-center gap-2">
              {geminiConfigured ? (
                <>
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="text-sm font-medium text-green-700">Simplification Active</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-5 h-5 text-amber-600" />
                  <span className="text-sm font-medium text-amber-700">Simplification Unavailable</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
