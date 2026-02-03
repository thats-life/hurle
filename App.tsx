
import React, { useState, useCallback, useMemo } from 'react';
import Header from './components/Header';
import HtmlInput from './components/HtmlInput';
import UrlList from './components/UrlList';

const App: React.FC = () => {
  const [htmlContent, setHtmlContent] = useState<string>('');
  const [extractedUrls, setExtractedUrls] = useState<string[]>([]);
  const [selectedUrls, setSelectedUrls] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Filter states
  const [domainFilter, setDomainFilter] = useState<string>('');
  const [protocolFilters, setProtocolFilters] = useState<Set<string>>(new Set());
  const [keywordFilter, setKeywordFilter] = useState<string>('');

  const handleExtractUrls = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setExtractedUrls([]);
    setSelectedUrls(new Set());
    // Reset filters
    setDomainFilter('');
    setProtocolFilters(new Set());
    setKeywordFilter('');

    setTimeout(() => {
      try {
        if (!htmlContent.trim()) {
          setError("HTML content cannot be empty.");
          setIsLoading(false);
          return;
        }

        const parser = new DOMParser();
        const doc = parser.parseFromString(htmlContent, 'text/html');
        
        const links = Array.from(doc.querySelectorAll('a'));
        const urls = links
          .map(link => link.getAttribute('href'))
          .filter((href): href is string => {
            if (!href) return false;
            // Expanded filter to catch more link types
            return href.startsWith('http') || href.startsWith('ftp') || href.startsWith('mailto') || href.startsWith('/') || href.startsWith('#');
          });

        const uniqueUrls = [...new Set(urls)];
        
        if(uniqueUrls.length === 0) {
           setError("No URLs found in the provided HTML.");
        }
        
        setExtractedUrls(uniqueUrls.sort());
      } catch (e) {
        setError("Failed to parse HTML. Please provide valid HTML content.");
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    }, 500);
  }, [htmlContent]);

  const availableProtocols = useMemo(() => {
    const protocols = new Set<string>();
    extractedUrls.forEach(urlStr => {
      try {
        const url = new URL(urlStr);
        protocols.add(url.protocol.slice(0, -1));
      } catch (e) {
        // Not an absolute URL, ignore for protocol filtering
      }
    });
    return Array.from(protocols).sort();
  }, [extractedUrls]);

  const filteredUrls = useMemo(() => {
    const lowerCaseKeyword = keywordFilter.toLowerCase();
    const lowerCaseDomain = domainFilter.toLowerCase();

    if (!lowerCaseKeyword && !lowerCaseDomain && protocolFilters.size === 0) {
      return extractedUrls;
    }

    return extractedUrls.filter(urlStr => {
      if (lowerCaseKeyword && !urlStr.toLowerCase().includes(lowerCaseKeyword)) {
        return false;
      }

      let urlObj: URL | null = null;
      try {
        urlObj = new URL(urlStr);
      } catch (e) {
        if (protocolFilters.size > 0 || lowerCaseDomain) {
          return false;
        }
      }

      if (urlObj && protocolFilters.size > 0 && !protocolFilters.has(urlObj.protocol.slice(0, -1))) {
        return false;
      }

      if (urlObj && lowerCaseDomain && !urlObj.hostname.toLowerCase().includes(lowerCaseDomain)) {
        return false;
      }

      return true;
    });
  }, [extractedUrls, keywordFilter, protocolFilters, domainFilter]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
        <HtmlInput 
          htmlContent={htmlContent}
          setHtmlContent={setHtmlContent}
          onExtract={handleExtractUrls}
          isLoading={isLoading}
        />
        <UrlList
          extractedUrls={extractedUrls}
          filteredUrls={filteredUrls}
          selectedUrls={selectedUrls}
          setSelectedUrls={setSelectedUrls}
          isLoading={isLoading}
          error={error}
          filters={{
            domain: domainFilter,
            setDomain: setDomainFilter,
            protocols: protocolFilters,
            setProtocols: setProtocolFilters,
            keyword: keywordFilter,
            setKeyword: setKeywordFilter,
            availableProtocols: availableProtocols
          }}
        />
      </main>
    </div>
  );
};

export default App;
