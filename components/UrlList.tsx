
import React from 'react';
import { FileJsonIcon, FileTextIcon, InfoIcon, WarningIcon, CsvIcon, ClearIcon } from './Icons';

interface UrlListProps {
  extractedUrls: string[];
  filteredUrls: string[];
  selectedUrls: Set<string>;
  setSelectedUrls: (urls: Set<string>) => void;
  isLoading: boolean;
  error: string | null;
  filters: {
    domain: string;
    setDomain: (domain: string) => void;
    protocols: Set<string>;
    setProtocols: (protocols: Set<string>) => void;
    keyword: string;
    setKeyword: (keyword: string) => void;
    availableProtocols: string[];
  };
}

const UrlListItem: React.FC<{
    url: string;
    isSelected: boolean;
    onToggle: (url: string) => void;
}> = React.memo(({ url, isSelected, onToggle }) => {
    return (
        <li className="flex items-center justify-between p-3 bg-slate-800/50 hover:bg-slate-700/50 rounded-md transition-colors duration-200 group">
            <label className="flex items-center space-x-3 cursor-pointer flex-grow min-w-0">
                <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => onToggle(url)}
                    className="h-5 w-5 rounded bg-slate-900 border-slate-600 text-cyan-500 focus:ring-cyan-600 focus:ring-offset-slate-800"
                />
                <span className="text-slate-300 group-hover:text-cyan-300 truncate text-sm" title={url}>
                    {url}
                </span>
            </label>
        </li>
    );
});

const FilterControls: React.FC<Pick<UrlListProps, 'filters'>> = ({ filters }) => {
  const {
    domain, setDomain,
    protocols, setProtocols,
    keyword, setKeyword,
    availableProtocols
  } = filters;

  const handleProtocolToggle = (protocol: string) => {
    const newProtocols = new Set(protocols);
    if (newProtocols.has(protocol)) {
      newProtocols.delete(protocol);
    } else {
      newProtocols.add(protocol);
    }
    setProtocols(newProtocols);
  };

  const clearFilters = () => {
    setDomain('');
    setProtocols(new Set());
    setKeyword('');
  };

  const hasActiveFilters = domain || protocols.size > 0 || keyword;

  return (
    <div className="p-4 border-b border-slate-700 bg-slate-800/50">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <input
          type="text"
          placeholder="Filter by keyword..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          className="w-full px-3 py-2 bg-slate-900/50 border border-slate-700 rounded-md focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition duration-200 text-slate-300 text-sm"
        />
        <input
          type="text"
          placeholder="Filter by domain..."
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          className="w-full px-3 py-2 bg-slate-900/50 border border-slate-700 rounded-md focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition duration-200 text-slate-300 text-sm"
        />
      </div>
      {availableProtocols.length > 0 && (
        <div className="mt-4">
          <p className="text-sm text-slate-400 mb-2">Filter by protocol:</p>
          <div className="flex flex-wrap gap-2">
            {availableProtocols.map(proto => (
              <button
                key={proto}
                onClick={() => handleProtocolToggle(proto)}
                className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
                  protocols.has(proto)
                    ? 'bg-cyan-500 text-slate-900'
                    : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
                }`}
              >
                {proto.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      )}
      {hasActiveFilters && (
        <button
          onClick={clearFilters}
          className="mt-4 w-full flex items-center justify-center text-sm text-cyan-400 hover:text-cyan-300 transition-colors"
        >
          <ClearIcon className="h-4 w-4 mr-2" />
          Clear All Filters
        </button>
      )}
    </div>
  );
};


const UrlList: React.FC<UrlListProps> = ({
  extractedUrls,
  filteredUrls,
  selectedUrls,
  setSelectedUrls,
  isLoading,
  error,
  filters
}) => {
  const handleToggle = (url: string) => {
    const newSelection = new Set(selectedUrls);
    if (newSelection.has(url)) {
      newSelection.delete(url);
    } else {
      newSelection.add(url);
    }
    setSelectedUrls(newSelection);
  };

  const handleSelectAllFiltered = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newSelection = new Set(selectedUrls);
    if (e.target.checked) {
      filteredUrls.forEach(url => newSelection.add(url));
    } else {
      filteredUrls.forEach(url => newSelection.delete(url));
    }
    setSelectedUrls(newSelection);
  };
  
  const handleExport = (format: 'txt' | 'json' | 'csv') => {
    if (selectedUrls.size === 0) return;

    const contentArray = Array.from(selectedUrls).sort();
    let fileContent: string;
    let mimeType: string;
    let fileExtension: string;

    switch (format) {
      case 'json':
        fileContent = JSON.stringify(contentArray, null, 2);
        mimeType = 'application/json';
        fileExtension = 'json';
        break;
      case 'csv':
        const header = 'url\\n';
        fileContent = header + contentArray.join('\\n');
        mimeType = 'text/csv';
        fileExtension = 'csv';
        break;
      case 'txt':
      default:
        fileContent = contentArray.join('\\n');
        mimeType = 'text/plain';
        fileExtension = 'txt';
        break;
    }

    const blob = new Blob([fileContent], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `extracted_urls.${fileExtension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const isAllFilteredSelected = filteredUrls.length > 0 && filteredUrls.every(url => selectedUrls.has(url));
  
  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-slate-500">
          <p>Loading...</p>
        </div>
      );
    }

    if (error) {
       return (
        <div className="flex flex-col items-center justify-center h-full text-yellow-400 p-4 bg-yellow-900/20 rounded-lg">
          <WarningIcon className="h-12 w-12 mb-4"/>
          <p className="text-center font-semibold">{error}</p>
        </div>
      );
    }

    if (extractedUrls.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-slate-500 p-4">
          <InfoIcon className="h-12 w-12 mb-4" />
          <p className="text-center">Paste HTML content and click "Extract URLs" to see the results here.</p>
        </div>
      );
    }
    
    return (
       <>
        <div className="sticky top-0 z-20 bg-slate-800 shadow-sm">
          <FilterControls filters={filters} />
        </div>

        {filteredUrls.length === 0 && (
           <div className="flex flex-col items-center justify-center flex-grow text-slate-500 p-4">
            <InfoIcon className="h-12 w-12 mb-4" />
            <p className="text-center">No URLs match the current filters.</p>
          </div>
        )}

        {filteredUrls.length > 0 && (
          <>
            <div className="flex items-center justify-between p-3 border-b border-t border-slate-700 sticky top-0 z-10 bg-slate-800">
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAllFilteredSelected}
                  onChange={handleSelectAllFiltered}
                  className="h-5 w-5 rounded bg-slate-900 border-slate-600 text-cyan-500 focus:ring-cyan-600 focus:ring-offset-slate-800"
                  aria-label="Select all filtered URLs"
                />
                <span className="font-semibold text-slate-300">Select All ({filteredUrls.length})</span>
              </label>
              <span className="text-sm text-slate-400">{selectedUrls.size} selected</span>
            </div>
            <ul className="space-y-2 p-3">
              {filteredUrls.map((url, index) => (
                <UrlListItem
                    key={`${url}-${index}`}
                    url={url}
                    isSelected={selectedUrls.has(url)}
                    onToggle={handleToggle}
                />
              ))}
            </ul>
            <div className="mt-auto p-4 border-t border-slate-700 sticky bottom-0 bg-slate-800 z-10">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-300">Export Selected:</p>
                <div className="flex space-x-3">
                  <button onClick={() => handleExport('txt')} disabled={selectedUrls.size === 0} className="flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-md bg-slate-700 hover:bg-slate-600 disabled:bg-slate-700/50 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors">
                    <FileTextIcon className="h-4 w-4"/>
                    <span>TXT</span>
                  </button>
                  <button onClick={() => handleExport('csv')} disabled={selectedUrls.size === 0} className="flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-md bg-slate-700 hover:bg-slate-600 disabled:bg-slate-700/50 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors">
                    <CsvIcon className="h-4 w-4"/>
                    <span>CSV</span>
                  </button>
                  <button onClick={() => handleExport('json')} disabled={selectedUrls.size === 0} className="flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-md bg-slate-700 hover:bg-slate-600 disabled:bg-slate-700/50 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors">
                    <FileJsonIcon className="h-4 w-4"/>
                    <span>JSON</span>
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
       </>
    )
  }

  return (
    <div className="flex flex-col bg-slate-800 rounded-lg shadow-2xl h-full max-h-[calc(100vh-12rem)] relative overflow-y-auto">
      {renderContent()}
    </div>
  );
};

export default UrlList;
