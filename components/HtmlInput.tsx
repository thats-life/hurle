
import React from 'react';
import { ExtractIcon, SpinnerIcon } from './Icons';

interface HtmlInputProps {
  htmlContent: string;
  setHtmlContent: (content: string) => void;
  onExtract: () => void;
  isLoading: boolean;
}

const HtmlInput: React.FC<HtmlInputProps> = ({ htmlContent, setHtmlContent, onExtract, isLoading }) => {
  return (
    <div className="flex flex-col bg-slate-800 rounded-lg shadow-2xl p-6 h-full">
      <h2 className="text-lg font-semibold text-slate-200 mb-4">Paste HTML Content</h2>
      <textarea
        value={htmlContent}
        onChange={(e) => setHtmlContent(e.target.value)}
        placeholder="<html>...</html>"
        className="flex-grow w-full p-4 bg-slate-900/50 border border-slate-700 rounded-md focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition duration-200 resize-none text-slate-300 font-mono text-sm"
        spellCheck="false"
      />
      <button
        onClick={onExtract}
        disabled={isLoading || !htmlContent}
        className="mt-6 w-full flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-cyan-600 hover:bg-cyan-700 disabled:bg-slate-600 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-cyan-500 transition-all duration-300 transform hover:scale-105 disabled:scale-100"
      >
        {isLoading ? (
          <>
            <SpinnerIcon className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" />
            Extracting...
          </>
        ) : (
          <>
            <ExtractIcon className="-ml-1 mr-3 h-5 w-5" />
            Extract URLs
          </>
        )}
      </button>
    </div>
  );
};

export default HtmlInput;
