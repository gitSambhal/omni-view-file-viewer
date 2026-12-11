/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 * OmniView File Studio - Google Sheets Inspired Spreadsheet Viewer (Material Design 3)
 */

import React, { useState, useEffect, useMemo } from 'react';
import * as XLSX from 'xlsx';
import {
  Table,
  Search,
  Download,
  Copy,
  BarChart2,
  Check,
  ArrowUpDown,
  Plus,
  Filter,
  FileSpreadsheet
} from 'lucide-react';

interface ExcelViewerProps {
  arrayBuffer?: ArrayBuffer;
  textContent?: string;
  filename: string;
}

export const ExcelViewer: React.FC<ExcelViewerProps> = ({ arrayBuffer, textContent, filename }) => {
  const [workbook, setWorkbook] = useState<XLSX.WorkBook | null>(null);
  const [sheetNames, setSheetNames] = useState<string[]>([]);
  const [activeSheet, setActiveSheet] = useState<string>('');
  const [tableData, setTableData] = useState<any[][]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortCol, setSortCol] = useState<number | null>(null);
  const [sortAsc, setSortAsc] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCell, setSelectedCell] = useState<{ r: number; c: number }>({ r: 0, c: 0 });
  const [page, setPage] = useState<number>(0);
  const ROWS_PER_PAGE = 250;

  useEffect(() => {
    try {
      setLoading(true);
      setError(null);
      let wb: XLSX.WorkBook;

      if (arrayBuffer) {
        wb = XLSX.read(arrayBuffer, { type: 'array' });
      } else if (textContent) {
        wb = XLSX.read(textContent, { type: 'string' });
      } else {
        setLoading(false);
        return;
      }

      setWorkbook(wb);
      setSheetNames(wb.SheetNames);
      if (wb.SheetNames.length > 0) {
        setActiveSheet(wb.SheetNames[0]);
      }
    } catch (err: any) {
      console.error('Error loading spreadsheet:', err);
      setError(err?.message || 'Unable to parse spreadsheet contents. The file may be corrupt or encrypted.');
    } finally {
      setLoading(false);
    }
  }, [arrayBuffer, textContent]);

  useEffect(() => {
    if (!workbook || !activeSheet) return;
    const worksheet = workbook.Sheets[activeSheet];
    if (worksheet) {
      const json: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
      setTableData(json);
      setSortCol(null);
      setSelectedCell({ r: 0, c: 0 });
    }
  }, [workbook, activeSheet]);

  const headers = useMemo(() => {
    if (tableData.length === 0) return [];
    return tableData[0] || [];
  }, [tableData]);

  const rows = useMemo(() => {
    if (tableData.length <= 1) return [];
    let r = tableData.slice(1);

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      r = r.filter(row => row.some(cell => String(cell).toLowerCase().includes(term)));
    }

    if (sortCol !== null) {
      r = [...r].sort((a, b) => {
        const valA = a[sortCol] ?? '';
        const valB = b[sortCol] ?? '';
        const numA = Number(valA);
        const numB = Number(valB);

        if (!isNaN(numA) && !isNaN(numB) && valA !== '' && valB !== '') {
          return sortAsc ? numA - numB : numB - numA;
        }
        return sortAsc
          ? String(valA).localeCompare(String(valB))
          : String(valB).localeCompare(String(valA));
      });
    }

    return r;
  }, [tableData, searchTerm, sortCol, sortAsc]);

  useEffect(() => {
    setPage(0);
  }, [activeSheet, searchTerm, sortCol, sortAsc]);

  const totalRowPages = Math.max(1, Math.ceil(rows.length / ROWS_PER_PAGE));
  const pagedRows = useMemo(() => {
    const start = page * ROWS_PER_PAGE;
    return rows.slice(start, start + ROWS_PER_PAGE);
  }, [rows, page]);

  // Statistics for numeric columns (sampled up to first 5,000 rows for 60fps responsiveness)
  const stats = useMemo(() => {
    if (rows.length === 0 || headers.length === 0) return [];

    const sampleLimit = Math.min(rows.length, 5000);
    const result: { header: string; sum: number; avg: number; colIndex: number }[] = [];

    headers.forEach((h, colIndex) => {
      let numericCount = 0;
      let sum = 0;

      for (let i = 0; i < sampleLimit; i++) {
        const cellVal = rows[i][colIndex];
        const val = Number(cellVal);
        if (!isNaN(val) && cellVal !== '' && cellVal !== null) {
          sum += val;
          numericCount++;
        }
      }

      if (numericCount > 0 && numericCount >= sampleLimit * 0.4) {
        result.push({
          header: String(h || `Col ${colIndex + 1}`),
          sum,
          avg: sum / numericCount,
          colIndex
        });
      }
    });

    return result;
  }, [rows, headers]);

  const handleCopyTable = () => {
    if (tableData.length === 0) return;
    const tsv = tableData.map(row => row.join('\t')).join('\n');
    navigator.clipboard.writeText(tsv).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportCsv = () => {
    if (!workbook || !activeSheet) return;
    const worksheet = workbook.Sheets[activeSheet];
    const csv = XLSX.utils.sheet_to_csv(worksheet);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}_${activeSheet}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Convert column index to Excel column name (0 -> A, 1 -> B, 26 -> AA)
  const getColLetter = (colIndex: number) => {
    let temp = colIndex;
    let letter = '';
    while (temp >= 0) {
      letter = String.fromCharCode((temp % 26) + 65) + letter;
      temp = Math.floor(temp / 26) - 1;
    }
    return letter;
  };

  const activeCellCoord = `${getColLetter(selectedCell.c)}${selectedCell.r + 1}`;
  const activeCellValue =
    selectedCell.r === 0
      ? headers[selectedCell.c] ?? ''
      : rows[selectedCell.r - 1]?.[selectedCell.c] ?? '';

  return (
    <div className="flex flex-col flex-1 h-full min-h-0 min-w-0 bg-background text-foreground select-none overflow-hidden transition-colors font-sans">
      {/* Spreadsheet Action Sub-bar */}
      <div className="flex flex-wrap items-center justify-between px-3 py-1 bg-background border-b border-border/60 gap-2 shrink-0 min-h-9">
        <div className="flex items-center gap-2 text-xs text-muted-foreground whitespace-nowrap">
          <span className="font-medium text-foreground flex items-center gap-1.5">
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-500" />
            <span>Spreadsheet</span>
          </span>
          <span aria-hidden="true" className="text-border">·</span>
          <span>Rows: <strong className="text-foreground tabular-nums font-mono font-medium">{rows.length.toLocaleString()}</strong></span>
          <span aria-hidden="true" className="text-border">·</span>
          <span>Cols: <strong className="text-foreground tabular-nums font-mono font-medium">{headers.length}</strong></span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Search Table Input */}
          <div className="flex items-center bg-surface-subtle px-2.5 h-7 rounded-md text-xs text-foreground border border-border">
            <Search className="w-3 h-3 text-muted-foreground mr-1.5 shrink-0" />
            <input
              type="text"
              placeholder="Filter rows..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none w-28 sm:w-36 text-xs"
            />
          </div>

          <button
            onClick={handleCopyTable}
            className="flex items-center gap-1.5 bg-surface-subtle hover:bg-muted text-foreground px-2.5 h-7 rounded-md text-xs font-medium border border-border transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 text-muted-foreground" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 bg-primary hover:opacity-90 text-primary-foreground px-3 h-7 rounded-md text-xs font-medium transition-opacity cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Formula / Active Cell Bar */}
      <div className="flex items-center px-3 py-1 bg-background/70 border-b border-border/60 text-xs text-foreground gap-2 shrink-0">
        <div className="w-14 px-2 py-0.5 rounded bg-surface-subtle text-center font-mono font-semibold text-foreground text-xs border border-border shrink-0 tabular-nums">
          {activeCellCoord}
        </div>
        <div className="font-serif italic font-bold text-muted-foreground text-xs select-none shrink-0 px-1">
          fx
        </div>
        <div className="h-4 w-px bg-border shrink-0" />
        <div className="flex-1 px-2 py-0.5 rounded bg-surface-subtle border border-border text-xs font-mono text-foreground truncate min-h-[24px] flex items-center select-text">
          {String(activeCellValue)}
        </div>
      </div>

      {/* Numerical Stats Summary Bar */}
      {stats && stats.length > 0 && (
        <div className="flex items-center gap-2 px-3 py-1.5 bg-surface-subtle border-b border-border text-xs text-foreground overflow-x-auto shrink-0 no-scrollbar">
          <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold text-xs shrink-0">
            <BarChart2 className="w-3.5 h-3.5" />
            <span>Metrics</span>
          </div>
          {stats.slice(0, 4).map(st => (
            <div
              key={st.colIndex}
              className="bg-card px-2 py-0.5 rounded-sm border border-border flex items-center gap-2 whitespace-nowrap text-[11px]"
            >
              <span className="font-medium text-emerald-600 dark:text-emerald-400">{st.header}</span>
              <span className="text-muted-foreground">Sum <strong className="font-mono text-foreground tabular-nums font-medium">{st.sum.toLocaleString(undefined, { maximumFractionDigits: 2 })}</strong></span>
              <span className="text-border">·</span>
              <span className="text-muted-foreground">Avg <strong className="font-mono text-foreground tabular-nums font-medium">{st.avg.toLocaleString(undefined, { maximumFractionDigits: 2 })}</strong></span>
            </div>
          ))}
        </div>
      )}

      {/* Spreadsheet Grid Canvas */}
      <div className="flex-1 min-h-0 min-w-0 overflow-auto bg-card relative">
        {loading ? (
          <div className="flex items-center justify-center h-full text-muted-foreground text-xs gap-2">
            <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            <span>Parsing worksheet grid...</span>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6 space-y-2">
            <div className="text-destructive font-semibold text-sm">Unable to parse spreadsheet</div>
            <div className="text-xs text-muted-foreground max-w-md">{error}</div>
          </div>
        ) : headers.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground text-xs">
            Empty or unreadable spreadsheet worksheet.
          </div>
        ) : (
          <table className="w-full text-left text-xs border-collapse font-sans border-r border-b border-border">
            <thead className="sticky top-0 z-20 bg-surface-subtle">
              <tr className="border-b border-border text-muted-foreground text-[11px]">
                <th className="p-1.5 w-12 text-center border-r border-border font-normal select-none bg-surface-elevated">
                  ⌗
                </th>
                {headers.map((_, i) => (
                  <th
                    key={i}
                    className="p-1 text-center font-mono font-semibold text-muted-foreground border-r border-border select-none min-w-[120px]"
                  >
                    {getColLetter(i)}
                  </th>
                ))}
              </tr>

              {/* Real Header Row with Sorting */}
              <tr className="border-b border-border bg-card text-foreground font-semibold">
                <th className="p-2 w-12 text-center border-r border-border font-mono text-muted-foreground select-none bg-surface-subtle tabular-nums">
                  1
                </th>
                {headers.map((h, i) => (
                  <th
                    key={i}
                    onClick={() => {
                      if (sortCol === i) {
                        setSortAsc(!sortAsc);
                      } else {
                        setSortCol(i);
                        setSortAsc(true);
                      }
                      setSelectedCell({ r: 0, c: i });
                    }}
                    className={`p-2 border-r border-border cursor-pointer hover:bg-muted/60 transition-colors whitespace-nowrap min-w-[120px] ${
                      selectedCell.r === 0 && selectedCell.c === i
                        ? 'ring-2 ring-primary ring-inset bg-primary/8'
                        : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="truncate">{String(h || `Col ${i + 1}`)}</span>
                      <ArrowUpDown
                        className={`w-3 h-3 shrink-0 ${
                          sortCol === i ? 'text-primary' : 'text-muted-foreground/50'
                        }`}
                      />
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            {/* Windowed Row Data (250 rows/page for 60fps scrolling on large CSV/XLSX) */}
            <tbody className="divide-y divide-border bg-card">
              {pagedRows.map((row, localIdx) => {
                const rIdx = page * ROWS_PER_PAGE + localIdx;
                return (
                  <tr key={rIdx} className="hover:bg-muted/40 transition-colors">
                    <td className="p-1.5 w-12 border-r border-border text-center text-muted-foreground select-none bg-surface-subtle font-mono text-[11px] tabular-nums">
                      {rIdx + 2}
                    </td>
                    {headers.map((_, cIdx) => {
                      const isSelected = selectedCell.r === rIdx + 1 && selectedCell.c === cIdx;
                      return (
                        <td
                          key={cIdx}
                          onClick={() => setSelectedCell({ r: rIdx + 1, c: cIdx })}
                          className={`p-2 border-r border-border text-foreground whitespace-nowrap truncate max-w-xs cursor-cell font-mono text-xs tabular-nums ${
                            isSelected
                              ? 'ring-2 ring-primary ring-inset bg-primary/10'
                              : ''
                          }`}
                        >
                          {String(row[cIdx] ?? '')}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Bottom Sheet Tabs & Row Pagination Bar */}
      {(sheetNames.length > 0 || rows.length > ROWS_PER_PAGE) && (
        <div className="flex flex-wrap items-center justify-between px-3 py-1 bg-surface-subtle border-t border-border text-xs shrink-0 select-none gap-2 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1">
            {sheetNames.map(sheet => (
              <button
                key={sheet}
                type="button"
                onClick={() => setActiveSheet(sheet)}
                className={`px-3 py-1 text-xs font-sans font-medium transition-colors whitespace-nowrap rounded-sm cursor-pointer ${
                  activeSheet === sheet
                    ? 'bg-card text-primary font-semibold border border-border'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                }`}
              >
                {sheet}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-[11px] text-muted-foreground font-mono tabular-nums ml-auto">
            {rows.length > ROWS_PER_PAGE && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={page === 0}
                  onClick={() => setPage(p => Math.max(0, p - 1))}
                  className="px-2 py-0.5 bg-card border border-border rounded text-foreground disabled:opacity-40 cursor-pointer hover:bg-muted"
                >
                  Prev
                </button>
                <span>
                  Rows {(page * ROWS_PER_PAGE + 1).toLocaleString()}–{Math.min((page + 1) * ROWS_PER_PAGE, rows.length).toLocaleString()} of {rows.length.toLocaleString()}
                </span>
                <button
                  type="button"
                  disabled={page >= totalRowPages - 1}
                  onClick={() => setPage(p => Math.min(totalRowPages - 1, p + 1))}
                  className="px-2 py-0.5 bg-card border border-border rounded text-foreground disabled:opacity-40 cursor-pointer hover:bg-muted"
                >
                  Next
                </button>
              </div>
            )}
            <span>{sheetNames.length} sheet{sheetNames.length > 1 ? 's' : ''}</span>
          </div>
        </div>
      )}
    </div>
  );
};
