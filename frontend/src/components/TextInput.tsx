import { FileText } from 'lucide-react';

interface TextInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function TextInput({ 
  value, 
  onChange, 
  placeholder = "Paste your legal document text here...",
  disabled 
}: TextInputProps) {
  return (
    <div className="flex flex-col gap-3 p-4">
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className="w-full h-64 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none disabled:opacity-50 disabled:cursor-not-allowed bg-white text-gray-900"
      />
      <div className="flex justify-between items-center">
        <p className="text-xs text-gray-400">
          Supported formats: Plain text, PDF
        </p>
        <p className="text-xs font-medium text-indigo-600">
          {value.length} characters
        </p>
      </div>
    </div>
  );
}

export default TextInput;
