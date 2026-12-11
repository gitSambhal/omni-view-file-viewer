/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 */

import React, { useState, useMemo } from 'react';
import { MapPin, Layers, Globe, Code, Search } from 'lucide-react';

interface GeoJsonViewerProps {
  textContent?: string;
  filename: string;
}

export const GeoJsonViewer: React.FC<GeoJsonViewerProps> = ({ textContent = '', filename }) => {
  const [activeTab, setActiveTab] = useState<'features' | 'map' | 'raw'>('features');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const parsedGeoJson = useMemo(() => {
    if (!textContent) return null;
    try {
      return JSON.parse(textContent);
    } catch {
      return null;
    }
  }, [textContent]);

  const features = useMemo(() => {
    if (!parsedGeoJson) return [];
    if (parsedGeoJson.type === 'FeatureCollection' && Array.isArray(parsedGeoJson.features)) {
      return parsedGeoJson.features;
    }
    if (parsedGeoJson.type === 'Feature') {
      return [parsedGeoJson];
    }
    return [];
  }, [parsedGeoJson]);

  const filteredFeatures = useMemo(() => {
    if (!searchTerm) return features;
    const term = searchTerm.toLowerCase();
    return features.filter((f: any) => {
      const propsStr = JSON.stringify(f.properties || {}).toLowerCase();
      const geomType = String(f.geometry?.type || '').toLowerCase();
      return propsStr.includes(term) || geomType.includes(term);
    });
  }, [features, searchTerm]);

  return (
    <div className="flex flex-col flex-1 h-full min-h-0 min-w-0 bg-background text-foreground font-sans text-xs overflow-hidden">
      {/* Quiet View Switch Strip */}
      <div className="h-8 px-4 border-b border-border/50 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <MapPin className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
          <span className="text-[11px] text-muted-foreground font-mono tabular-nums whitespace-nowrap">
            {features.length.toLocaleString()} spatial features
          </span>
        </div>

        <div className="apple-segmented-track shrink-0">
          <button
            onClick={() => setActiveTab('features')}
            className={`apple-segmented-item flex items-center gap-1 cursor-pointer whitespace-nowrap ${
              activeTab === 'features' ? 'apple-segmented-item-active' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Layers className="w-3 h-3" />
            <span>Features</span>
          </button>
          <button
            onClick={() => setActiveTab('map')}
            className={`apple-segmented-item flex items-center gap-1 cursor-pointer whitespace-nowrap ${
              activeTab === 'map' ? 'apple-segmented-item-active' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Globe className="w-3 h-3" />
            <span>Spatial</span>
          </button>
          <button
            onClick={() => setActiveTab('raw')}
            className={`apple-segmented-item flex items-center gap-1 cursor-pointer whitespace-nowrap ${
              activeTab === 'raw' ? 'apple-segmented-item-active' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Code className="w-3 h-3" />
            <span>Raw JSON</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-h-0 overflow-auto p-4 bg-background">
        {activeTab === 'features' && (
          <div className="space-y-3 max-w-5xl mx-auto">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-muted-foreground font-mono">Feature Properties & Geometry</span>
              <div className="flex items-center h-7 bg-surface-subtle px-2.5 rounded-md border border-border text-xs focus-within:border-primary/60">
                <Search className="w-3 h-3 text-muted-foreground mr-1.5" />
                <input
                  type="text"
                  placeholder="Filter properties..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-transparent text-foreground placeholder:text-muted-foreground/70 focus:outline-none w-44 text-xs font-mono"
                />
              </div>
            </div>

            {filteredFeatures.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground border border-border rounded-lg bg-card">
                No GeoJSON features found or invalid format.
              </div>
            ) : (
              filteredFeatures.map((feat: any, idx: number) => (
                <div key={idx} className="bg-card p-4 rounded-lg border border-border space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-primary font-semibold tabular-nums">Feature #{idx + 1}</span>
                    <span className="bg-surface-subtle text-foreground border border-border px-1.5 py-0.5 rounded-sm text-[10px] font-medium">
                      {feat.geometry?.type || 'Unknown Geometry'}
                    </span>
                  </div>

                  {feat.properties && Object.keys(feat.properties).length > 0 && (
                    <div className="bg-surface-subtle p-2.5 rounded-md border border-border">
                      <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider block mb-1.5">
                        Properties
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-mono">
                        {Object.entries(feat.properties).map(([k, v]) => (
                          <div key={k} className="bg-background px-2 py-1.5 rounded-sm border border-border/60">
                            <span className="text-muted-foreground block text-[10px] truncate">{k}</span>
                            <span className="text-foreground font-medium truncate block">{String(v)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="bg-surface-subtle px-2.5 py-1.5 rounded-sm border border-border text-[11px] font-mono text-muted-foreground overflow-x-auto tabular-nums">
                    <span className="text-foreground/70">Coordinates: </span>
                    {JSON.stringify(feat.geometry?.coordinates || []).substring(0, 150)}
                    {JSON.stringify(feat.geometry?.coordinates || []).length > 150 ? '…' : ''}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'map' && (
          <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-card rounded-lg border border-border space-y-2.5 max-w-3xl mx-auto">
            <div className="w-10 h-10 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center justify-center">
              <Globe className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-semibold text-foreground">Spatial Vector Summary</h3>
            <p className="text-xs text-muted-foreground max-w-md leading-relaxed tabular-nums">
              Parsed {features.length.toLocaleString()} vector features from {filename}. Coordinates and attributes are extracted locally for offline GIS inspection.
            </p>
          </div>
        )}

        {activeTab === 'raw' && (
          <pre className="p-4 bg-card rounded-lg border border-border text-xs font-mono text-foreground overflow-auto whitespace-pre-wrap max-w-5xl mx-auto">
            {textContent}
          </pre>
        )}
      </div>
    </div>
  );
};
