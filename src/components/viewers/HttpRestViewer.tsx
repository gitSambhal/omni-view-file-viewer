/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 * HTTP & REST Client Request Studio
 */

import React, { useState, useMemo } from 'react';
import {
  Send,
  Copy,
  Check,
  Code,
  Terminal,
  Globe,
  Sliders,
  FileText,
  Search,
  Clock,
  CheckCircle2,
  AlertCircle,
  Play,
  RotateCcw,
  Layers,
  ChevronDown,
  ChevronRight,
  Filter,
  ShieldAlert,
  ShieldCheck,
  Server
} from 'lucide-react';
import { LocalhostPermissionModal } from '../LocalhostPermissionModal';

interface HttpRestViewerProps {
  textContent?: string;
  filename?: string;
}

interface ParsedRequest {
  id: string;
  title: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'HEAD' | 'OPTIONS';
  url: string;
  rawUrl: string;
  headers: Record<string, string>;
  queryParams: Array<{ key: string; value: string }>;
  body: string;
  comment?: string;
  lineNumber: number;
}

interface ResponseState {
  status: number;
  statusText: string;
  durationMs: number;
  headers: Record<string, string>;
  body: string;
  isJson: boolean;
  sizeBytes: number;
  error?: string;
}

export function isLocalhostUrl(urlStr: string): boolean {
  if (!urlStr) return false;
  try {
    const formatted = urlStr.startsWith('http://') || urlStr.startsWith('https://') ? urlStr : `http://${urlStr}`;
    const parsed = new URL(formatted);
    const host = parsed.hostname.toLowerCase();
    return (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host === '[::1]' ||
      host.endsWith('.local') ||
      host.startsWith('192.168.') ||
      host.startsWith('10.') ||
      /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(host)
    );
  } catch (_) {
    return urlStr.toLowerCase().includes('localhost') || urlStr.includes('127.0.0.1');
  }
}

export const HttpRestViewer: React.FC<HttpRestViewerProps> = ({
  textContent = '',
  filename = 'request.http'
}) => {
  const [selectedReqIndex, setSelectedReqIndex] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [methodFilter, setMethodFilter] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'visual' | 'raw'>('visual');
  const [responseTab, setResponseTab] = useState<'body' | 'headers' | 'curl'>('body');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [copiedCurl, setCopiedCurl] = useState<boolean>(false);
  const [copiedResponse, setCopiedResponse] = useState<boolean>(false);
  const [responses, setResponses] = useState<Record<string, ResponseState>>({});

  // Localhost permission state
  const [isLocalhostPermissionGranted, setIsLocalhostPermissionGranted] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('omniview_localhost_permission') === 'granted';
    } catch (_) {
      return false;
    }
  });
  const [isLocalhostModalOpen, setIsLocalhostModalOpen] = useState<boolean>(false);
  const [pendingReqToExecute, setPendingReqToExecute] = useState<ParsedRequest | null>(null);

  // 1. Parse .http / .rest file contents
  const { variables, requests } = useMemo(() => {
    const vars: Record<string, string> = {};
    const reqList: ParsedRequest[] = [];
    const lines = textContent.split('\n');

    let currentReq: Partial<ParsedRequest> | null = null;
    let inBody = false;
    let bodyLines: string[] = [];
    let currentComment = '';

    const finalizeCurrentReq = () => {
      if (currentReq && currentReq.url && currentReq.method) {
        const bodyStr = bodyLines.join('\n').trim();
        let finalUrl = currentReq.url;

        // Resolve variables {{varName}} or @varName
        Object.entries(vars).forEach(([k, v]) => {
          finalUrl = finalUrl.replace(new RegExp(`\\{\\{${k}\\}\\}`, 'g'), v);
        });

        // Parse query params from URL
        const queryParams: Array<{ key: string; value: string }> = [];
        try {
          const qIdx = finalUrl.indexOf('?');
          if (qIdx !== -1) {
            const searchParams = new URLSearchParams(finalUrl.slice(qIdx + 1));
            searchParams.forEach((value, key) => {
              queryParams.push({ key, value });
            });
          }
        } catch (_) {}

        reqList.push({
          id: `req-${reqList.length + 1}`,
          title: currentReq.title || currentComment || `${currentReq.method} ${currentReq.url.slice(0, 40)}`,
          method: (currentReq.method.toUpperCase() as any) || 'GET',
          url: finalUrl,
          rawUrl: currentReq.url,
          headers: currentReq.headers || {},
          queryParams,
          body: bodyStr,
          comment: currentComment,
          lineNumber: currentReq.lineNumber || 1
        });
      }
      currentReq = null;
      inBody = false;
      bodyLines = [];
      currentComment = '';
    };

    lines.forEach((line, idx) => {
      const trimmed = line.trim();

      // Check for variables @baseUrl = https://...
      if (trimmed.startsWith('@')) {
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx !== -1) {
          const varName = trimmed.slice(1, eqIdx).trim();
          const varVal = trimmed.slice(eqIdx + 1).trim();
          vars[varName] = varVal;
        }
        return;
      }

      // Separator ### or ### Request Title
      if (trimmed.startsWith('###')) {
        finalizeCurrentReq();
        currentComment = trimmed.replace(/^###\s*/, '').trim();
        return;
      }

      // Comments
      if (trimmed.startsWith('#') || trimmed.startsWith('//')) {
        if (!currentComment) {
          currentComment = trimmed.replace(/^[#/]+\s*/, '').trim();
        }
        return;
      }

      // Blank line separating headers and body
      if (trimmed === '' && currentReq && !inBody) {
        inBody = true;
        return;
      }

      if (inBody) {
        bodyLines.push(line);
        return;
      }

      // HTTP Method & URL line (e.g. GET https://api.example.com/v1/users HTTP/1.1)
      const methodMatch = line.match(/^\s*(GET|POST|PUT|DELETE|PATCH|HEAD|OPTIONS)\s+(https?:\/\/[^\s]+|[^\s]+)/i);
      if (methodMatch) {
        finalizeCurrentReq();
        currentReq = {
          method: methodMatch[1].toUpperCase() as any,
          url: methodMatch[2],
          headers: {},
          lineNumber: idx + 1
        };
        return;
      }

      // Header line (e.g. Content-Type: application/json)
      if (currentReq && !inBody && trimmed.includes(':')) {
        const colonIdx = trimmed.indexOf(':');
        const hKey = trimmed.slice(0, colonIdx).trim();
        let hVal = trimmed.slice(colonIdx + 1).trim();

        // Resolve header variables
        Object.entries(vars).forEach(([k, v]) => {
          hVal = hVal.replace(new RegExp(`\\{\\{${k}\\}\\}`, 'g'), v);
        });

        currentReq.headers = currentReq.headers || {};
        currentReq.headers[hKey] = hVal;
      }
    });

    finalizeCurrentReq();

    return { variables: vars, requests: reqList };
  }, [textContent]);

  // Filter requests
  const filteredRequests = useMemo(() => {
    return requests.filter(r => {
      const matchMethod = methodFilter === 'ALL' || r.method === methodFilter;
      const matchSearch =
        searchQuery === '' ||
        r.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.method.toLowerCase().includes(searchQuery.toLowerCase());
      return matchMethod && matchSearch;
    });
  }, [requests, methodFilter, searchQuery]);

  const activeRequest = filteredRequests[selectedReqIndex] || requests[0] || null;

  // Generate cURL command
  const generatedCurl = useMemo(() => {
    if (!activeRequest) return '';
    let curl = `curl -X ${activeRequest.method} "${activeRequest.url}"`;
    Object.entries(activeRequest.headers).forEach(([k, v]) => {
      curl += ` \\\n  -H "${k}: ${v}"`;
    });
    if (activeRequest.body && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(activeRequest.method)) {
      curl += ` \\\n  -d '${activeRequest.body.replace(/'/g, "\\'")}'`;
    }
    return curl;
  }, [activeRequest]);

  // Actual execution routine
  const executeRequestActual = async (reqToRun: ParsedRequest) => {
    setIsLoading(true);
    const startTime = performance.now();

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      const fetchHeaders: Record<string, string> = { ...reqToRun.headers };

      // If localhost, hint private network access
      if (isLocalhostUrl(reqToRun.url)) {
        // Safe hint
        fetchHeaders['X-Requested-With'] = 'OmniView-Studio';
      }

      const response = await fetch(reqToRun.url, {
        method: reqToRun.method,
        headers: fetchHeaders,
        body: ['POST', 'PUT', 'PATCH', 'DELETE'].includes(reqToRun.method) && reqToRun.body
          ? reqToRun.body
          : undefined,
        signal: controller.signal,
        mode: 'cors'
      });

      clearTimeout(timeoutId);
      const durationMs = Math.round(performance.now() - startTime);

      const resHeaders: Record<string, string> = {};
      response.headers.forEach((value, key) => {
        resHeaders[key] = value;
      });

      const text = await response.text();
      let isJson = false;
      let formattedBody = text;
      try {
        const parsed = JSON.parse(text);
        formattedBody = JSON.stringify(parsed, null, 2);
        isJson = true;
      } catch (_) {}

      setResponses(prev => ({
        ...prev,
        [reqToRun.id]: {
          status: response.status,
          statusText: response.statusText || 'OK',
          durationMs,
          headers: resHeaders,
          body: formattedBody,
          isJson,
          sizeBytes: new Blob([text]).size
        }
      }));
    } catch (err: any) {
      const durationMs = Math.round(performance.now() - startTime);
      const isLocal = isLocalhostUrl(reqToRun.url);
      setResponses(prev => ({
        ...prev,
        [reqToRun.id]: {
          status: 0,
          statusText: 'Client / Network Timeout or CORS',
          durationMs,
          headers: {},
          body: `Request Execution Note:\n${err.message || 'Network error / CORS restriction'}\n\n${
            isLocal
              ? 'Localhost Connection Tips:\n1. Verify your local backend service is running and listening on the specified port.\n2. Ensure CORS is enabled on your local server (Access-Control-Allow-Origin: *).\n3. If your browser blocks HTTPS-to-HTTP mixed content, you can copy the generated cURL command to run directly in terminal without any restrictions.'
              : 'Tips:\n- Target API must permit CORS headers for in-browser requests.\n- You can copy the generated cURL command to run directly in terminal.'
          }`,
          isJson: false,
          sizeBytes: 0,
          error: err.message
        }
      }));
    } finally {
      setIsLoading(false);
    }
  };

  // Execute request trigger with Localhost Interceptor
  const handleExecuteRequest = () => {
    if (!activeRequest) return;

    if (isLocalhostUrl(activeRequest.url) && !isLocalhostPermissionGranted) {
      setPendingReqToExecute(activeRequest);
      setIsLocalhostModalOpen(true);
      return;
    }

    executeRequestActual(activeRequest);
  };

  const handleGrantLocalhostPermission = (rememberSession: boolean) => {
    if (rememberSession) {
      try {
        sessionStorage.setItem('omniview_localhost_permission', 'granted');
      } catch (_) {}
    }
    setIsLocalhostPermissionGranted(true);
    const target = pendingReqToExecute || activeRequest;
    if (target) {
      executeRequestActual(target);
    }
    setPendingReqToExecute(null);
  };

  const handleCopyCurl = () => {
    navigator.clipboard.writeText(generatedCurl);
    setCopiedCurl(true);
    setTimeout(() => setCopiedCurl(false), 2000);
  };

  const activeResponse = activeRequest ? responses[activeRequest.id] : null;

  const getMethodColor = (m: string) => {
    switch (m.toUpperCase()) {
      case 'GET':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30';
      case 'POST':
        return 'bg-primary/10 text-primary border-primary/30';
      case 'PUT':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30';
      case 'PATCH':
        return 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/30';
      case 'DELETE':
        return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30';
      default:
        return 'bg-muted text-muted-foreground border-border';
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-background text-foreground font-sans overflow-hidden">
      {/* Slim Header Bar */}
      <div className="min-h-9 px-3 py-1 bg-surface-subtle border-b border-border flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <Globe className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
          <span className="font-medium text-xs text-foreground truncate">{filename}</span>
          {Object.keys(variables).length > 0 && (
            <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-sm bg-background text-muted-foreground border border-border text-[10px] font-mono tabular-nums">
              <Sliders className="w-2.5 h-2.5" />
              {Object.keys(variables).length} vars
            </span>
          )}
          <span className="text-[11px] text-muted-foreground font-mono tabular-nums whitespace-nowrap">
            {requests.length} {requests.length === 1 ? 'request' : 'requests'}
          </span>
        </div>

        <div className="apple-segmented-track shrink-0">
          <button
            onClick={() => setViewMode('visual')}
            className={`apple-segmented-item flex items-center gap-1 cursor-pointer whitespace-nowrap ${
              viewMode === 'visual' ? 'apple-segmented-item-active' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Send className="w-3 h-3" />
            <span>Runner</span>
          </button>
          <button
            onClick={() => setViewMode('raw')}
            className={`apple-segmented-item flex items-center gap-1 cursor-pointer whitespace-nowrap ${
              viewMode === 'raw' ? 'apple-segmented-item-active' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <FileText className="w-3 h-3" />
            <span>Raw .http</span>
          </button>
        </div>
      </div>

      {viewMode === 'raw' ? (
        <div className="flex-1 min-h-0 overflow-auto p-4 font-mono text-xs bg-background text-foreground leading-relaxed select-text">
          <pre>{textContent}</pre>
        </div>
      ) : (
        <div className="flex-1 flex flex-col md:flex-row min-h-0 min-w-0 overflow-hidden">
          {/* Left Sidebar: Requests List */}
          <div className="w-full md:w-72 flex flex-col bg-surface-subtle border-b md:border-b-0 md:border-r border-border shrink-0 max-h-56 md:max-h-none">
            <div className="p-2.5 border-b border-border space-y-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Filter endpoints..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-7 pl-8 pr-3 text-xs bg-background border border-border rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60"
                />
              </div>

              <div className="flex items-center gap-1 overflow-x-auto text-[11px] font-mono no-scrollbar">
                {['ALL', 'GET', 'POST', 'PUT', 'DELETE', 'PATCH'].map((m) => (
                  <button
                    key={m}
                    onClick={() => setMethodFilter(m)}
                    className={`px-1.5 py-0.5 rounded-sm cursor-pointer transition-colors whitespace-nowrap shrink-0 border ${
                      methodFilter === m
                        ? 'bg-background text-foreground font-semibold border-border'
                        : 'border-transparent text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-1.5 space-y-1">
              {filteredRequests.length === 0 ? (
                <div className="text-center p-6 text-muted-foreground text-xs">No matching requests</div>
              ) : (
                filteredRequests.map((req, idx) => {
                  const isSelected = activeRequest?.id === req.id;
                  const res = responses[req.id];
                  return (
                    <button
                      key={req.id}
                      onClick={() => setSelectedReqIndex(idx)}
                      className={`w-full text-left p-2 rounded-md border transition-colors cursor-pointer flex flex-col gap-1 ${
                        isSelected
                          ? 'bg-primary/10 border-primary/30 text-foreground'
                          : 'border-transparent hover:bg-muted/60 text-foreground'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-sm border uppercase shrink-0 ${getMethodColor(
                            req.method
                          )}`}
                        >
                          {req.method}
                        </span>
                        {res && (
                          <span
                            className={`text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-sm tabular-nums ${
                              res.status >= 200 && res.status < 300
                                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {res.status || 'ERR'}
                          </span>
                        )}
                      </div>
                      <div className="font-medium text-xs text-foreground truncate">{req.title}</div>
                      <div className="font-mono text-[11px] text-muted-foreground truncate">{req.url}</div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Main Stage */}
          {activeRequest ? (
            <div className="flex-1 flex flex-col min-h-0 min-w-0 bg-background overflow-y-auto">
              <div className="p-3.5 bg-surface-subtle/50 border-b border-border space-y-2.5">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <div className="flex items-center bg-background border border-border rounded-md overflow-hidden flex-1">
                    <span
                      className={`px-2.5 py-1.5 text-xs font-mono font-semibold uppercase shrink-0 border-r border-border ${getMethodColor(
                        activeRequest.method
                      )}`}
                    >
                      {activeRequest.method}
                    </span>
                    <input
                      type="text"
                      readOnly
                      value={activeRequest.url}
                      className="w-full bg-transparent px-3 py-1.5 text-xs font-mono text-foreground focus:outline-none select-all"
                    />
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={handleExecuteRequest}
                      disabled={isLoading}
                      className="flex-1 sm:flex-initial h-8 flex items-center justify-center gap-1.5 px-3.5 bg-primary hover:bg-primary/90 disabled:opacity-50 text-primary-foreground text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {isLoading ? (
                        <div className="w-3.5 h-3.5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Play className="w-3.5 h-3.5 fill-current" />
                      )}
                      <span>Send Request</span>
                    </button>

                    <button
                      onClick={handleCopyCurl}
                      className="h-8 flex items-center gap-1.5 px-2.5 bg-background hover:bg-muted text-foreground text-xs font-medium rounded-md transition-colors border border-border cursor-pointer whitespace-nowrap"
                      title="Copy as cURL"
                    >
                      {copiedCurl ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 text-muted-foreground" />}
                      <span className="hidden sm:inline">{copiedCurl ? 'Copied' : 'cURL'}</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground font-mono tabular-nums">
                  {isLocalhostUrl(activeRequest.url) && (
                    <button
                      onClick={() => {
                        setPendingReqToExecute(activeRequest);
                        setIsLocalhostModalOpen(true);
                      }}
                      className={`flex items-center gap-1.5 px-2 py-0.5 rounded-sm border text-[11px] font-sans font-medium cursor-pointer transition-colors ${
                        isLocalhostPermissionGranted
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                          : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30'
                      }`}
                    >
                      {isLocalhostPermissionGranted ? (
                        <>
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Localhost Allowed</span>
                        </>
                      ) : (
                        <>
                          <ShieldAlert className="w-3.5 h-3.5" />
                          <span>Localhost Permission Required</span>
                        </>
                      )}
                    </button>
                  )}

                  <span className="bg-background px-2 py-0.5 rounded-sm border border-border">
                    {Object.keys(activeRequest.headers).length} headers
                  </span>
                  {activeRequest.queryParams.length > 0 && (
                    <span className="bg-background px-2 py-0.5 rounded-sm border border-border">
                      {activeRequest.queryParams.length} params
                    </span>
                  )}
                  {activeRequest.body && (
                    <span className="bg-primary/10 text-primary px-2 py-0.5 rounded-sm border border-primary/20">
                      {activeRequest.body.length.toLocaleString()} chars body
                    </span>
                  )}
                </div>
              </div>

              <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-3.5 p-3.5 min-h-0 overflow-y-auto">
                {/* Left Col: Request Config */}
                <div className="flex flex-col bg-card border border-border rounded-lg p-3.5 space-y-3">
                  <div className="flex items-center justify-between border-b border-border pb-2">
                    <span className="font-semibold text-xs text-foreground">Request Configuration</span>
                    <span className="text-[11px] font-mono tabular-nums text-muted-foreground">Line {activeRequest.lineNumber}</span>
                  </div>

                  {Object.keys(activeRequest.headers).length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Headers</span>
                      <div className="bg-surface-subtle rounded-md border border-border divide-y divide-border text-xs font-mono">
                        {Object.entries(activeRequest.headers).map(([k, v]) => (
                          <div key={k} className="flex items-center justify-between p-2 gap-2">
                            <span className="text-primary font-medium shrink-0">{k}:</span>
                            <span className="text-foreground truncate">{v}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeRequest.body ? (
                    <div className="flex-1 flex flex-col space-y-1.5 min-h-[120px]">
                      <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Body Payload</span>
                      <div className="flex-1 bg-surface-subtle rounded-md border border-border p-3 font-mono text-xs text-foreground overflow-auto select-text">
                        <pre>{activeRequest.body}</pre>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-md bg-surface-subtle border border-border text-center text-muted-foreground text-xs">
                      No request body payload
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">cURL</span>
                      <button
                        onClick={handleCopyCurl}
                        className="text-[11px] text-primary hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Copy className="w-3 h-3" /> Copy
                      </button>
                    </div>
                    <pre className="p-2.5 bg-surface-subtle border border-border rounded-md text-[11px] font-mono text-foreground overflow-x-auto select-all">
                      {generatedCurl}
                    </pre>
                  </div>
                </div>

                {/* Right Col: Response Inspector */}
                <div className="flex flex-col bg-card border border-border rounded-lg p-3.5 space-y-3">
                  <div className="flex items-center justify-between border-b border-border pb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-xs text-foreground">Response</span>
                      {activeResponse && (
                        <span
                          className={`text-[11px] font-mono font-semibold px-1.5 py-0.5 rounded-sm border tabular-nums ${
                            activeResponse.status >= 200 && activeResponse.status < 300
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
                              : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/25'
                          }`}
                        >
                          {activeResponse.status} {activeResponse.statusText}
                        </span>
                      )}
                    </div>

                    {activeResponse && (
                      <div className="flex items-center gap-3 text-[11px] font-mono tabular-nums text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {activeResponse.durationMs}ms
                        </span>
                        {activeResponse.sizeBytes > 0 && <span>{(activeResponse.sizeBytes / 1024).toFixed(1)} KB</span>}
                      </div>
                    )}
                  </div>

                  {activeResponse ? (
                    <div className="flex-1 flex flex-col space-y-2 min-h-0">
                      <div className="apple-segmented-track self-start">
                        <button
                          onClick={() => setResponseTab('body')}
                          className={`apple-segmented-item cursor-pointer ${
                            responseTab === 'body' ? 'apple-segmented-item-active' : 'text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          Body {activeResponse.isJson ? '(JSON)' : ''}
                        </button>
                        <button
                          onClick={() => setResponseTab('headers')}
                          className={`apple-segmented-item cursor-pointer ${
                            responseTab === 'headers' ? 'apple-segmented-item-active' : 'text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          Headers ({Object.keys(activeResponse.headers).length})
                        </button>
                      </div>

                      {responseTab === 'body' ? (
                        <div className="flex-1 bg-surface-subtle rounded-md border border-border p-3 font-mono text-xs text-foreground overflow-auto select-text">
                          <pre>{activeResponse.body}</pre>
                        </div>
                      ) : (
                        <div className="flex-1 bg-surface-subtle rounded-md border border-border divide-y divide-border text-xs font-mono overflow-auto">
                          {Object.entries(activeResponse.headers).map(([k, v]) => (
                            <div key={k} className="p-2 flex items-center justify-between gap-2">
                              <span className="text-primary shrink-0">{k}:</span>
                              <span className="text-foreground select-all truncate">{v}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-2 bg-surface-subtle/50 rounded-md border border-dashed border-border">
                      <div className="w-9 h-9 rounded-md bg-background border border-border flex items-center justify-center text-muted-foreground">
                        <Send className="w-4 h-4" />
                      </div>
                      <p className="text-xs font-medium text-foreground">Ready to execute</p>
                      <p className="text-[11px] text-muted-foreground max-w-xs">
                        Click "Send Request" or copy the generated cURL command.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center p-8 text-muted-foreground text-xs">
              No request selected
            </div>
          )}
        </div>
      )}

      {activeRequest && (
        <LocalhostPermissionModal
          isOpen={isLocalhostModalOpen}
          onClose={() => {
            setIsLocalhostModalOpen(false);
            setPendingReqToExecute(null);
          }}
          onGrantPermission={handleGrantLocalhostPermission}
          targetUrl={activeRequest.url}
          method={activeRequest.method}
          curlCommand={generatedCurl}
        />
      )}
    </div>
  );
};
