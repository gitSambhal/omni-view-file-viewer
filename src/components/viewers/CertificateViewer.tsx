/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 * SSL/TLS Certificate & Cryptographic Key Inspector
 */

import React, { useState, useMemo } from 'react';
import { ShieldCheck, Key, Lock, Copy, Check, Code } from 'lucide-react';

interface CertificateViewerProps {
  textContent?: string;
  arrayBuffer?: ArrayBuffer;
  filename?: string;
}

interface PemBlock {
  type: string;
  body: string;
  raw: string;
  lineStart: number;
}

export const CertificateViewer: React.FC<CertificateViewerProps> = ({
  textContent = '',
  filename = 'certificate.pem',
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'visual' | 'raw'>('visual');

  const pemBlocks = useMemo<PemBlock[]>(() => {
    const blocks: PemBlock[] = [];
    const regex = /-----BEGIN ([A-Z0-9 -]+)-----([\s\S]*?)-----END \1-----/g;
    let match;
    while ((match = regex.exec(textContent)) !== null) {
      blocks.push({
        type: match[1].trim(),
        body: match[2].replace(/\s+/g, ''),
        raw: match[0],
        lineStart: textContent.slice(0, match.index).split('\n').length,
      });
    }
    return blocks;
  }, [textContent]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="flex flex-col h-full w-full bg-background text-foreground font-sans overflow-hidden">
      {/* Slim Header Bar */}
      <div className="h-9 px-3 bg-surface-subtle border-b border-border flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
          <span className="font-medium text-xs text-foreground truncate">{filename}</span>
          <span className="px-1.5 py-0.5 rounded-sm bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-[10px] font-mono tabular-nums whitespace-nowrap">
            {pemBlocks.length > 0 ? `${pemBlocks.length} PEM Object${pemBlocks.length > 1 ? 's' : ''}` : 'Binary / DER'}
          </span>
        </div>

        <div className="apple-segmented-track shrink-0">
          <button
            onClick={() => setActiveTab('visual')}
            className={`apple-segmented-item flex items-center gap-1 cursor-pointer whitespace-nowrap ${
              activeTab === 'visual' ? 'apple-segmented-item-active' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <ShieldCheck className="w-3 h-3" />
            <span>Inspector</span>
          </button>
          <button
            onClick={() => setActiveTab('raw')}
            className={`apple-segmented-item flex items-center gap-1 cursor-pointer whitespace-nowrap ${
              activeTab === 'raw' ? 'apple-segmented-item-active' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Code className="w-3 h-3" />
            <span>Raw PEM</span>
          </button>
        </div>
      </div>

      {activeTab === 'raw' ? (
        <div className="flex-1 min-h-0 overflow-auto p-4 font-mono text-xs bg-background text-foreground leading-relaxed select-text">
          <pre>{textContent}</pre>
        </div>
      ) : (
        <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6">
          <div className="space-y-4 max-w-4xl mx-auto">
            {pemBlocks.length === 0 ? (
              <div className="bg-card border border-border rounded-lg p-6 text-center space-y-3">
                <div className="w-10 h-10 rounded-lg bg-amber-500/10 text-amber-500 border border-amber-500/20 flex items-center justify-center mx-auto">
                  <Lock className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-semibold text-sm text-foreground">Binary or DER Certificate Object</h4>
                  <p className="text-xs text-muted-foreground max-w-md mx-auto">
                    This file uses binary DER/PKCS#12 encoding or raw credential bytes.
                  </p>
                </div>
                <div className="p-3 bg-surface-subtle rounded-md border border-border font-mono text-xs text-foreground text-left overflow-auto max-h-60">
                  <pre>{textContent || 'Binary credentials stream'}</pre>
                </div>
              </div>
            ) : (
              pemBlocks.map((block, idx) => {
                const isPrivate = block.type.includes('PRIVATE');
                const isCert = block.type.includes('CERTIFICATE') && !block.type.includes('REQUEST');
                const approxBits = block.body.length * 6;

                return (
                  <div
                    key={idx}
                    className="bg-card border border-border rounded-lg p-5 space-y-4 overflow-hidden"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-md border flex items-center justify-center shrink-0 ${
                            isPrivate
                              ? 'bg-rose-500/10 text-rose-500 border-rose-500/20'
                              : isCert
                              ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                              : 'bg-primary/10 text-primary border-primary/20'
                          }`}
                        >
                          {isPrivate ? <Key className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-semibold text-sm text-foreground flex items-center gap-2 flex-wrap">
                            <span>{block.type}</span>
                            {isPrivate && (
                              <span className="text-[10px] bg-rose-500/10 text-rose-500 border border-rose-500/25 px-1.5 py-0.5 rounded-sm uppercase font-mono">
                                Private Key
                              </span>
                            )}
                          </h3>
                          <p className="text-[11px] text-muted-foreground font-mono tabular-nums">
                            Object #{idx + 1} · Line {block.lineStart}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => handleCopy(block.raw, `block-${idx}`)}
                        className="h-7 px-2.5 bg-background hover:bg-muted text-foreground text-xs font-medium rounded-md border border-border transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {copiedKey === `block-${idx}` ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="w-3.5 h-3.5 text-muted-foreground" />
                        )}
                        <span>{copiedKey === `block-${idx}` ? 'Copied PEM' : 'Copy PEM'}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs font-mono">
                      <div className="p-2.5 bg-surface-subtle rounded-md border border-border space-y-0.5">
                        <span className="text-[11px] text-muted-foreground font-sans">Category</span>
                        <p className="text-foreground font-semibold">
                          {isPrivate ? 'Asymmetric Private Key' : isCert ? 'X.509 Certificate' : 'Public Key / Request'}
                        </p>
                      </div>

                      <div className="p-2.5 bg-surface-subtle rounded-md border border-border space-y-0.5">
                        <span className="text-[11px] text-muted-foreground font-sans">Estimated Strength</span>
                        <p className="text-emerald-600 dark:text-emerald-400 font-semibold tabular-nums">
                          {approxBits > 3000 ? '4096-bit RSA/ECC' : approxBits > 1500 ? '2048-bit RSA' : 'ECC / Standard'}
                        </p>
                      </div>

                      <div className="p-2.5 bg-surface-subtle rounded-md border border-border space-y-0.5">
                        <span className="text-[11px] text-muted-foreground font-sans">Payload Length</span>
                        <p className="text-primary font-semibold tabular-nums">{block.body.length.toLocaleString()} base64 chars</p>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                        PEM Encoded Structure
                      </span>
                      <pre className="p-3 bg-surface-subtle border border-border rounded-md font-mono text-[11px] text-foreground overflow-x-auto max-h-48 select-all leading-relaxed">
                        {block.raw}
                      </pre>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
