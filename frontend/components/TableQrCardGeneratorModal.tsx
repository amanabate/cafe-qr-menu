'use client';

import React, { useState } from 'react';
import { X, Printer, Download, Sparkles, RefreshCw, Layers } from 'lucide-react';
import { TableQrCard, QrCardCustomization, DEFAULT_QR_CARD_CONFIG } from './TableQrCard';

export interface TableItem {
  id: string;
  name: string;
  location: string;
  status: 'ACTIVE' | 'INACTIVE';
}

interface TableQrCardGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  tables: TableItem[];
  initialTableId?: string;
  cafeName?: string;
}

export const TableQrCardGeneratorModal: React.FC<TableQrCardGeneratorModalProps> = ({
  isOpen,
  onClose,
  tables,
  initialTableId,
  cafeName = 'Artisan Café',
}) => {
  // Find initial table
  const defaultTable = tables.find((t) => t.id === initialTableId) || tables[0] || {
    id: 'TBL-012',
    name: 'Table 12',
    location: 'Patio Deck',
    status: 'ACTIVE',
  };

  const initialTableNum = defaultTable.name.replace(/^table\s*/i, '') || '12';

  // Config State
  const [config, setConfig] = useState<QrCardCustomization>({
    ...DEFAULT_QR_CARD_CONFIG,
    cafeName: cafeName || DEFAULT_QR_CARD_CONFIG.cafeName,
    tableNumber: initialTableNum,
  });

  const [selectedTableId, setSelectedTableId] = useState<string>(defaultTable.id);
  const [isDownloading, setIsDownloading] = useState(false);

  if (!isOpen) return null;

  // Handle table selector change
  const handleSelectTable = (tableId: string) => {
    setSelectedTableId(tableId);
    const targetTable = tables.find((t) => t.id === tableId);
    if (targetTable) {
      const num = targetTable.name.replace(/^table\s*/i, '') || targetTable.id;
      setConfig((prev) => ({ ...prev, tableNumber: num }));
    }
  };

  // Helper to trigger single card print window
  const handlePrintCard = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const cleanNum = config.tableNumber.replace(/^table\s*/i, '').trim();
    const qrUrl = `${origin}/?table=${encodeURIComponent(cleanNum)}`;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Print Physical Table Card - ${config.cafeName} Table ${cleanNum}</title>
          <style>
            @page {
              size: A5 portrait;
              margin: 0;
            }
            body {
              margin: 0;
              padding: 0;
              background-color: #110d0b;
              font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
              display: flex;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            .card-container {
              width: 148mm;
              height: 210mm;
              background-color: #1a1512;
              color: #ffffff;
              padding: 12mm 10mm;
              box-sizing: border-box;
              display: flex;
              flex-direction: column;
              justify-content: space-between;
              text-align: center;
              position: relative;
              border: 1px solid rgba(255, 255, 255, 0.15);
              border-radius: 12mm;
              margin: auto;
              overflow: hidden;
            }
            .inner-frame {
              position: absolute;
              top: 5mm;
              left: 5mm;
              right: 5mm;
              bottom: 5mm;
              border: 1px solid rgba(255, 255, 255, 0.1);
              border-radius: 9mm;
              pointer-events: none;
            }
            .logo-badge {
              width: 14mm;
              height: 14mm;
              border-radius: 4mm;
              background-color: #281e18;
              border: 1px solid rgba(255, 255, 255, 0.15);
              margin: 0 auto 3mm auto;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 8mm;
            }
            .title {
              font-size: 6.5mm;
              font-weight: 900;
              text-transform: uppercase;
              letter-spacing: 1.5px;
              color: #ffffff;
              margin: 0;
            }
            .divider {
              width: 15mm;
              height: 0.6mm;
              background-color: #c8791f;
              margin: 3mm auto;
              border-radius: 1mm;
            }
            .header-msg {
              font-size: 4.8mm;
              font-weight: 800;
              color: #ffffff;
              line-height: 1.25;
              white-space: pre-line;
              margin: 2mm 0 1mm 0;
            }
            .sub-msg {
              font-size: 3.2mm;
              color: #d4cfc9;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            .qr-box {
              background-color: #ffffff;
              padding: 4.5mm;
              border-radius: 5mm;
              display: inline-block;
              margin: 3mm auto;
              box-shadow: 0 4px 20px rgba(0,0,0,0.5);
            }
            .qr-box img {
              width: 48mm;
              height: 48mm;
              display: block;
            }
            .action-tag {
              font-size: 3.2mm;
              font-weight: 700;
              color: #d4cfc9;
              text-transform: uppercase;
              letter-spacing: 0.8px;
              margin-top: 2mm;
            }
            .dot {
              color: #c8791f;
              margin: 0 1mm;
            }
            .lang-bar {
              font-size: 2.8mm;
              color: #d4cfc9;
              display: flex;
              justify-content: center;
              gap: 2mm;
              margin-top: 3mm;
            }
            .lang-chip {
              background: rgba(255,255,255,0.08);
              border: 1px solid rgba(255,255,255,0.12);
              padding: 1mm 2.5mm;
              border-radius: 3mm;
            }
            .table-badge {
              background-color: #281d17;
              border: 1px solid rgba(200, 121, 31, 0.4);
              padding: 2mm 5mm;
              border-radius: 3.5mm;
              display: inline-block;
              margin: 3mm auto;
            }
            .table-label {
              color: #c8791f;
              font-weight: 900;
              font-size: 3.8mm;
              letter-spacing: 1px;
            }
            .table-num {
              color: #ffffff;
              font-weight: 900;
              font-size: 4.5mm;
              margin-left: 2mm;
            }
            .footer-msg {
              font-size: 2.8mm;
              font-style: italic;
              color: #d4cfc9;
              margin-top: 1mm;
            }
          </style>
        </head>
        <body>
          <div class="card-container">
            <div class="inner-frame"></div>
            <div>
              <div class="logo-badge">${config.cafeLogo}</div>
              <h1 class="title">${config.cafeName}</h1>
              <div class="divider"></div>
              <div class="header-msg">${config.headerMessage}</div>
              <div class="sub-msg">${config.subMessage}</div>
            </div>

            <div>
              <div class="qr-box">
                <img src="https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(qrUrl)}" />
              </div>
              <div class="action-tag">
                ${config.actionTagline.replace(/•/g, '<span class="dot">•</span>')}
              </div>
            </div>

            <div>
              <div class="lang-bar">
                <span class="lang-chip">🌐 English</span>
                <span class="lang-chip">🌐 Afaan Oromoo</span>
                <span class="lang-chip">🌐 አማርኛ</span>
              </div>

              <div class="table-badge">
                <span class="table-label">TABLE</span>
                <span class="table-num">${cleanNum}</span>
              </div>

              <div class="footer-msg">&quot;${config.footerMessage}&quot;</div>
            </div>
          </div>
          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
              }, 400);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Helper to trigger batch print for all active tables
  const handlePrintAllTables = () => {
    const activeTables = tables.filter((t) => t.status === 'ACTIVE');
    if (activeTables.length === 0) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const origin = typeof window !== 'undefined' ? window.location.origin : '';

    const cardsHtml = activeTables
      .map((t) => {
        const cleanNum = t.name.replace(/^table\s*/i, '').trim() || t.id;
        const qrUrl = `${origin}/?table=${encodeURIComponent(cleanNum)}`;

        return `
          <div class="page-break">
            <div class="card-container">
              <div class="inner-frame"></div>
              <div>
                <div class="logo-badge">${config.cafeLogo}</div>
                <h1 class="title">${config.cafeName}</h1>
                <div class="divider"></div>
                <div class="header-msg">${config.headerMessage}</div>
                <div class="sub-msg">${config.subMessage}</div>
              </div>

              <div>
                <div class="qr-box">
                  <img src="https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(qrUrl)}" />
                </div>
                <div class="action-tag">
                  ${config.actionTagline.replace(/•/g, '<span class="dot">•</span>')}
                </div>
              </div>

              <div>
                <div class="lang-bar">
                  <span class="lang-chip">🌐 English</span>
                  <span class="lang-chip">🌐 Afaan Oromoo</span>
                  <span class="lang-chip">🌐 አማርኛ</span>
                </div>

                <div class="table-badge">
                  <span class="table-label">TABLE</span>
                  <span class="table-num">${cleanNum}</span>
                </div>

                <div class="footer-msg">&quot;${config.footerMessage}&quot;</div>
              </div>
            </div>
          </div>
        `;
      })
      .join('');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Batch Print Table QR Cards - ${config.cafeName}</title>
          <style>
            @page {
              size: A5 portrait;
              margin: 0;
            }
            body {
              margin: 0;
              padding: 0;
              background-color: #110d0b;
              font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            .page-break {
              page-break-after: always;
              height: 100vh;
              display: flex;
              align-items: center;
              justify-content: center;
            }
            .card-container {
              width: 148mm;
              height: 210mm;
              background-color: #1a1512;
              color: #ffffff;
              padding: 12mm 10mm;
              box-sizing: border-box;
              display: flex;
              flex-direction: column;
              justify-content: space-between;
              text-align: center;
              position: relative;
              border: 1px solid rgba(255, 255, 255, 0.15);
              border-radius: 12mm;
              margin: auto;
              overflow: hidden;
            }
            .inner-frame {
              position: absolute;
              top: 5mm;
              left: 5mm;
              right: 5mm;
              bottom: 5mm;
              border: 1px solid rgba(255, 255, 255, 0.1);
              border-radius: 9mm;
              pointer-events: none;
            }
            .logo-badge {
              width: 14mm;
              height: 14mm;
              border-radius: 4mm;
              background-color: #281e18;
              border: 1px solid rgba(255, 255, 255, 0.15);
              margin: 0 auto 3mm auto;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 8mm;
            }
            .title {
              font-size: 6.5mm;
              font-weight: 900;
              text-transform: uppercase;
              letter-spacing: 1.5px;
              color: #ffffff;
              margin: 0;
            }
            .divider {
              width: 15mm;
              height: 0.6mm;
              background-color: #c8791f;
              margin: 3mm auto;
              border-radius: 1mm;
            }
            .header-msg {
              font-size: 4.8mm;
              font-weight: 800;
              color: #ffffff;
              line-height: 1.25;
              white-space: pre-line;
              margin: 2mm 0 1mm 0;
            }
            .sub-msg {
              font-size: 3.2mm;
              color: #d4cfc9;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            .qr-box {
              background-color: #ffffff;
              padding: 4.5mm;
              border-radius: 5mm;
              display: inline-block;
              margin: 3mm auto;
              box-shadow: 0 4px 20px rgba(0,0,0,0.5);
            }
            .qr-box img {
              width: 48mm;
              height: 48mm;
              display: block;
            }
            .action-tag {
              font-size: 3.2mm;
              font-weight: 700;
              color: #d4cfc9;
              text-transform: uppercase;
              letter-spacing: 0.8px;
              margin-top: 2mm;
            }
            .dot {
              color: #c8791f;
              margin: 0 1mm;
            }
            .lang-bar {
              font-size: 2.8mm;
              color: #d4cfc9;
              display: flex;
              justify-content: center;
              gap: 2mm;
              margin-top: 3mm;
            }
            .lang-chip {
              background: rgba(255,255,255,0.08);
              border: 1px solid rgba(255,255,255,0.12);
              padding: 1mm 2.5mm;
              border-radius: 3mm;
            }
            .table-badge {
              background-color: #281d17;
              border: 1px solid rgba(200, 121, 31, 0.4);
              padding: 2mm 5mm;
              border-radius: 3.5mm;
              display: inline-block;
              margin: 3mm auto;
            }
            .table-label {
              color: #c8791f;
              font-weight: 900;
              font-size: 3.8mm;
              letter-spacing: 1px;
            }
            .table-num {
              color: #ffffff;
              font-weight: 900;
              font-size: 4.5mm;
              margin-left: 2mm;
            }
            .footer-msg {
              font-size: 2.8mm;
              font-style: italic;
              color: #d4cfc9;
              margin-top: 1mm;
            }
          </style>
        </head>
        <body>
          ${cardsHtml}
          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
              }, 600);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Helper to download current card SVG as PNG image
  const handleDownloadPng = () => {
    setIsDownloading(true);
    const cleanNum = config.tableNumber.replace(/^table\s*/i, '').trim() || '12';
    const svgElement = document.getElementById(`qr-card-svg-${cleanNum}`);

    if (svgElement) {
      const svgData = new XMLSerializer().serializeToString(svgElement);
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      const URL = window.URL || window.webkitURL || window;
      const blobURL = URL.createObjectURL(svgBlob);
      const image = new window.Image();

      image.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 600;
        canvas.height = 840;
        const ctx = canvas.getContext('2d');

        if (ctx) {
          // Fill Rustic-modern dark background
          ctx.fillStyle = '#1a1512';
          ctx.fillRect(0, 0, 600, 840);

          // Draw outer subtle border
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
          ctx.lineWidth = 4;
          ctx.strokeRect(20, 20, 560, 800);

          // Draw Inner Frame Line
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
          ctx.lineWidth = 2;
          ctx.strokeRect(32, 32, 536, 776);

          // Header Text
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 32px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(config.cafeName.toUpperCase(), 300, 95);

          // Divider Line
          ctx.fillStyle = '#c8791f';
          ctx.fillRect(250, 115, 100, 4);

          // Header message
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 24px sans-serif';
          const lines = config.headerMessage.split('\n');
          lines.forEach((line, index) => {
            ctx.fillText(line, 300, 160 + index * 32);
          });

          // Sub message
          ctx.fillStyle = '#d4cfc9';
          ctx.font = '16px sans-serif';
          ctx.fillText(config.subMessage.toUpperCase(), 300, 240);

          // Draw White Box for QR Code
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(180, 280, 240, 240);

          // Draw QR Code Image
          ctx.drawImage(image, 200, 300, 200, 200);

          // Action Tagline
          ctx.fillStyle = '#d4cfc9';
          ctx.font = 'bold 18px sans-serif';
          ctx.fillText(config.actionTagline.toUpperCase(), 300, 560);

          // Language bar
          ctx.fillStyle = '#d4cfc9';
          ctx.font = '16px sans-serif';
          ctx.fillText('English  •  Afaan Oromoo  •  አማርኛ', 300, 615);

          // Table Identification Badge
          ctx.fillStyle = '#281d17';
          ctx.fillRect(200, 650, 200, 55);
          ctx.strokeStyle = 'rgba(200, 121, 31, 0.6)';
          ctx.lineWidth = 3;
          ctx.strokeRect(200, 650, 200, 55);

          ctx.fillStyle = '#c8791f';
          ctx.font = 'bold 22px sans-serif';
          ctx.fillText(`TABLE ${cleanNum}`, 300, 686);

          // Footer Message
          ctx.fillStyle = '#d4cfc9';
          ctx.font = 'italic 16px sans-serif';
          ctx.fillText(`"${config.footerMessage}"`, 300, 755);

          // Trigger download
          const pngUrl = canvas.toDataURL('image/png');
          const a = document.createElement('a');
          a.href = pngUrl;
          a.download = `${config.cafeName.replace(/\s+/g, '_')}_Table_${cleanNum}_QR_Card.png`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        }
        setIsDownloading(false);
      };
      image.src = blobURL;
    } else {
      setIsDownloading(false);
      alert('Unable to capture QR SVG element.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#16110e] border border-amber-500/30 rounded-3xl max-w-4xl w-full p-6 sm:p-8 space-y-6 shadow-2xl text-white my-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center text-xl shadow-md">
              🎨
            </div>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
                <span>Premium Table QR Card Studio</span>
                <span className="text-[10px] bg-amber-500/20 text-amber-400 border border-amber-500/40 px-2.5 py-0.5 rounded-full uppercase font-bold">
                  Print Ready
                </span>
              </h2>
              <p className="text-xs text-zinc-400">
                Customize, generate & print physical QR cards tailored for every café table.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Studio Grid: Left Customizer Form & Right Live Card Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Panel: Form Controls */}
          <div className="lg:col-span-7 space-y-4 text-xs bg-[#1f1713] p-5 sm:p-6 rounded-2xl border border-white/5">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <span className="font-bold text-amber-400 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Card Content Customizer</span>
              </span>
              <button
                type="button"
                onClick={() => setConfig({ ...DEFAULT_QR_CARD_CONFIG, cafeName })}
                className="text-zinc-400 hover:text-amber-400 flex items-center gap-1 text-[11px] font-bold cursor-pointer transition-colors"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Reset Defaults</span>
              </button>
            </div>

            {/* Target Table Selector */}
            <div>
              <label className="font-bold text-zinc-300">Target Table</label>
              <select
                value={selectedTableId}
                onChange={(e) => handleSelectTable(e.target.value)}
                className="w-full mt-1.5 p-3 rounded-xl bg-zinc-900 border border-zinc-700 text-white font-bold focus:border-amber-500 focus:outline-none"
              >
                {tables.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.location}) - {t.status}
                  </option>
                ))}
              </select>
            </div>

            {/* Logo & Café Name */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="font-semibold text-zinc-300">Logo Icon</label>
                <input
                  type="text"
                  value={config.cafeLogo}
                  onChange={(e) => setConfig((p) => ({ ...p, cafeLogo: e.target.value }))}
                  placeholder="☕"
                  className="w-full mt-1.5 p-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-white text-center font-bold"
                />
              </div>

              <div className="col-span-2">
                <label className="font-semibold text-zinc-300">Café Brand Name</label>
                <input
                  type="text"
                  value={config.cafeName}
                  onChange={(e) => setConfig((p) => ({ ...p, cafeName: e.target.value }))}
                  placeholder="Artisan Café"
                  className="w-full mt-1.5 p-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-white font-bold"
                />
              </div>
            </div>

            {/* Header Short Message */}
            <div>
              <label className="font-semibold text-zinc-300">Header Short Message</label>
              <textarea
                rows={2}
                value={config.headerMessage}
                onChange={(e) => setConfig((p) => ({ ...p, headerMessage: e.target.value }))}
                placeholder="Your table.&#10;Your menu."
                className="w-full mt-1.5 p-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-white font-medium"
              />
            </div>

            {/* Sub Headline */}
            <div>
              <label className="font-semibold text-zinc-300">Sub-headline Prompt</label>
              <input
                type="text"
                value={config.subMessage}
                onChange={(e) => setConfig((p) => ({ ...p, subMessage: e.target.value }))}
                placeholder="Scan to explore our menu"
                className="w-full mt-1.5 p-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-white"
              />
            </div>

            {/* Action Tagline under QR */}
            <div>
              <label className="font-semibold text-zinc-300">Action Steps Tagline</label>
              <input
                type="text"
                value={config.actionTagline}
                onChange={(e) => setConfig((p) => ({ ...p, actionTagline: e.target.value }))}
                placeholder="Scan • Explore • Choose"
                className="w-full mt-1.5 p-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-white"
              />
            </div>

            {/* Footer Tagline */}
            <div>
              <label className="font-semibold text-zinc-300">Footer Tagline</label>
              <input
                type="text"
                value={config.footerMessage}
                onChange={(e) => setConfig((p) => ({ ...p, footerMessage: e.target.value }))}
                placeholder="Freshly brewed. Made with care."
                className="w-full mt-1.5 p-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-white"
              />
            </div>

            {/* Card Size Selector */}
            <div>
              <label className="font-bold text-zinc-300">Card Print Format Size</label>
              <div className="grid grid-cols-3 gap-2 mt-1.5">
                {[
                  { id: 'A5', label: 'A5 Standard', sub: '148 x 210 mm' },
                  { id: 'A6', label: 'A6 Compact', sub: '105 x 148 mm' },
                  { id: 'TABLETOP', label: 'Tabletop Stand', sub: '90 x 130 mm' },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() =>
                      setConfig((p) => ({ ...p, cardSize: s.id as 'A5' | 'A6' | 'TABLETOP' }))
                    }
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      config.cardSize === s.id
                        ? 'bg-amber-500/20 border-amber-500 text-amber-400 font-bold'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    <p className="text-xs">{s.label}</p>
                    <p className="text-[10px] text-zinc-500 mt-0.5">{s.sub}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Panel: Real-time Live Physical Card Preview & Actions */}
          <div className="lg:col-span-5 flex flex-col items-center space-y-5">
            <div className="w-full bg-[#120e0c] p-4 sm:p-6 rounded-3xl border border-white/10 flex flex-col items-center justify-center min-h-[460px] shadow-2xl relative overflow-hidden">
              <div className="absolute top-3 left-4 text-[10px] font-black uppercase text-amber-500/80 tracking-widest flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Live Physical Card Preview</span>
              </div>

              {/* Live Physical Table Card Component */}
              <TableQrCard config={config} showShadow={true} className="mt-4" />
            </div>

            {/* Action Buttons Grid */}
            <div className="w-full space-y-2.5">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handlePrintCard}
                  className="py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg active:scale-95"
                >
                  <Printer className="w-4 h-4 stroke-[2.5]" />
                  <span>Print Single Card</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadPng}
                  disabled={isDownloading}
                  className="py-3 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                >
                  <Download className="w-4 h-4" />
                  <span>{isDownloading ? 'Exporting...' : 'Download PNG'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handlePrintAllTables}
                className="w-full py-3 px-4 rounded-xl bg-[#281d17] hover:bg-[#34261f] border border-amber-500/40 text-amber-400 font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md active:scale-95"
              >
                <Layers className="w-4 h-4" />
                <span>Batch Print All Active Tables ({tables.filter((t) => t.status === 'ACTIVE').length})</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
