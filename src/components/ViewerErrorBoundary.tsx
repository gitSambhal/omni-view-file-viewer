/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 */

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Binary, FileText, Download, Trash2 } from 'lucide-react';
import { Button } from './ui/button';
import { isChunkLoadError, reloadOnceForNewVersion } from '../services/staleChunk';

interface ViewerErrorBoundaryProps {
  children: ReactNode;
  filename: string;
  fileSize?: number;
  hasFileRaw?: boolean;
  onRetry?: () => void;
  onInspectHex?: () => void;
  onOpenAsText?: () => void;
  onDownload?: () => void;
  onFreeMemory?: () => void;
}

interface ViewerErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ViewerErrorBoundary extends Component<ViewerErrorBoundaryProps, ViewerErrorBoundaryState> {
  public state: ViewerErrorBoundaryState = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): ViewerErrorBoundaryState {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(`[ViewerErrorBoundary] Failed rendering "${this.props.filename}":`, error, errorInfo);
    // A stale tab after a new deploy: reload once to get the new files.
    if (isChunkLoadError(error)) reloadOnceForNewVersion();
  }

  private isMemoryError(err: Error | null): boolean {
    if (!err) return false;
    const msg = `${err.name} ${err.message}`.toLowerCase();
    return (
      msg.includes('out of memory') ||
      msg.includes('oom') ||
      msg.includes('allocation') ||
      msg.includes('invalid array length') ||
      msg.includes('invalid string length') ||
      msg.includes('call stack') ||
      err instanceof RangeError
    );
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    this.props.onRetry?.();
  };

  private handleFreeAndRetry = () => {
    this.props.onFreeMemory?.();
    this.setState({ hasError: false, error: null });
    this.props.onRetry?.();
  };

  public render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const memoryIssue = this.isMemoryError(this.state.error);
    const errorMessage =
      this.state.error?.message || 'An unexpected parsing or rendering error occurred while displaying this file.';

    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-8 bg-background text-foreground overflow-auto">
        <div className="studio-surface max-w-md w-full rounded-[6px] border border-border bg-card p-6 space-y-4 text-left">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-md bg-destructive/10 text-destructive border border-destructive/20 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div className="min-w-0 space-y-1">
              <h3 className="font-display text-sm font-semibold text-foreground text-balance">
                {memoryIssue ? 'Browser Memory Limit Reached' : 'Unable to Render File Preview'}
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed break-words">
                {memoryIssue
                  ? `"${this.props.filename}" exhausted available browser heap memory during structured rendering.`
                  : `The preview engine encountered an error reading "${this.props.filename}".`}
              </p>
            </div>
          </div>

          <div className="py-2.5 border-y border-border text-[11px] font-mono text-muted-foreground break-all max-h-24 overflow-auto">
            {errorMessage}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {this.props.onInspectHex && (
              <Button size="sm" onClick={this.props.onInspectHex} className="gap-1.5 text-xs">
                <Binary className="w-3.5 h-3.5" />
                <span>Stream in Hex</span>
              </Button>
            )}

            {memoryIssue && this.props.onFreeMemory ? (
              <Button variant="outline" size="sm" onClick={this.handleFreeAndRetry} className="gap-1.5 text-xs">
                <Trash2 className="w-3.5 h-3.5" />
                <span>Free RAM &amp; Retry</span>
              </Button>
            ) : (
              <Button variant="outline" size="sm" onClick={this.handleReset} className="gap-1.5 text-xs">
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </Button>
            )}

            {this.props.onOpenAsText && (
              <Button variant="outline" size="sm" onClick={this.props.onOpenAsText} className="gap-1.5 text-xs">
                <FileText className="w-3.5 h-3.5" />
                <span>Stream as Text</span>
              </Button>
            )}

            {this.props.onDownload && (
              <Button variant="ghost" size="sm" onClick={this.props.onDownload} className="gap-1.5 text-xs">
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }
}
