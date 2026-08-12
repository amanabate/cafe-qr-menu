'use client';

import React from 'react';
import { QRCodeSVG } from 'qrcode.react';

export interface QrCardCustomization {
  cafeLogo: string;
  cafeName: string;
  tableNumber: string;
  headerMessage: string;
  subMessage: string;
  actionTagline: string;
  footerMessage: string;
  cardSize: 'A5' | 'A6' | 'TABLETOP';
}

export const DEFAULT_QR_CARD_CONFIG: QrCardCustomization = {
  cafeLogo: '☕',
  cafeName: 'Artisan Café',
  tableNumber: '12',
  headerMessage: 'Your table.\nYour menu.',
  subMessage: 'Scan to explore our menu',
  actionTagline: 'Scan • Explore • Choose',
  footerMessage: 'Freshly brewed. Made with care.',
  cardSize: 'A5',
};

interface TableQrCardProps {
  config?: Partial<QrCardCustomization>;
  baseUrl?: string;
  className?: string;
  showShadow?: boolean;
}

export const TableQrCard: React.FC<TableQrCardProps> = ({
  config = {},
  baseUrl,
  className = '',
  showShadow = true,
}) => {
  const mergedConfig: QrCardCustomization = {
    ...DEFAULT_QR_CARD_CONFIG,
    ...config,
  };

  // Derive target URL for QR code scan
  const currentOrigin =
    baseUrl ||
    (typeof window !== 'undefined' ? window.location.origin : 'https://artisancafe.app');

  // Format table param nicely (e.g., if tableNumber is "Table 12" or "12" or "TBL-012")
  const cleanTableNum = mergedConfig.tableNumber
    .replace(/^table\s*/i, '')
    .trim() || '12';

  const qrTargetUrl = `${currentOrigin}/?table=${encodeURIComponent(cleanTableNum)}`;

  // Size scaling based on format selection
  const sizeAspectMap = {
    A5: 'max-w-[340px] aspect-[148/210]',
    A6: 'max-w-[290px] aspect-[105/148]',
    TABLETOP: 'max-w-[270px] aspect-[90/130]',
  };

  return (
    <div
      className={`relative overflow-hidden rounded-[28px] border border-white/15 p-6 sm:p-7 flex flex-col justify-between text-center select-none ${
        sizeAspectMap[mergedConfig.cardSize] || sizeAspectMap.A5
      } ${
        showShadow
          ? 'shadow-[0_25px_60px_-15px_rgba(0,0,0,0.85)] ring-1 ring-white/10'
          : ''
      } ${className}`}
      style={{
        backgroundColor: '#1a1512',
        color: '#ffffff',
      }}
    >
      {/* Subtle Grain & Radial Glow Overlays */}
      <div
        className="aria-hidden:true pointer-events-none absolute inset-0 opacity-40 mix-blend-soft-light"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 20%, rgba(200, 121, 31, 0.25) 0%, transparent 70%)',
        }}
      />
      <div
        className="aria-hidden:true pointer-events-none absolute -top-24 -left-24 w-48 h-48 rounded-full blur-3xl opacity-20"
        style={{ backgroundColor: '#c8791f' }}
      />
      <div
        className="aria-hidden:true pointer-events-none absolute -bottom-24 -right-24 w-48 h-48 rounded-full blur-3xl opacity-15"
        style={{ backgroundColor: '#c8791f' }}
      />

      {/* Outer Fine Glassmorphism Frame Line */}
      <div className="absolute inset-2.5 rounded-[22px] border border-white/10 pointer-events-none" />

      {/* TOP SECTION: Logo, Brand & Messages */}
      <div className="relative z-10 space-y-3 pt-1">
        {/* Café Logo Icon */}
        <div className="flex justify-center">
          {mergedConfig.cafeLogo.startsWith('http') || mergedConfig.cafeLogo.startsWith('/') ? (
            <img
              src={mergedConfig.cafeLogo}
              alt="Logo"
              className="w-10 h-10 object-contain rounded-full border border-white/20 p-1 bg-[#241c17]"
            />
          ) : (
            <div className="w-11 h-11 rounded-2xl bg-[#281e18] border border-white/15 flex items-center justify-center text-2xl shadow-md ring-1 ring-[#c8791f]/30">
              {mergedConfig.cafeLogo || '☕'}
            </div>
          )}
        </div>

        {/* Café Name */}
        <div>
          <h2 className="font-display text-lg sm:text-xl font-black uppercase tracking-wider text-white">
            {mergedConfig.cafeName}
          </h2>
          {/* Small Elegant Line Divider */}
          <div
            className="w-12 h-[2px] mx-auto my-2 rounded-full"
            style={{ backgroundColor: '#c8791f' }}
          />
        </div>

        {/* Short Premium Message */}
        <div className="space-y-1">
          <p className="font-display text-sm sm:text-base font-extrabold text-white leading-tight whitespace-pre-line">
            {mergedConfig.headerMessage}
          </p>
          <p
            className="text-[11px] font-medium tracking-wide uppercase"
            style={{ color: '#d4cfc9' }}
          >
            {mergedConfig.subMessage}
          </p>
        </div>
      </div>

      {/* CENTER SECTION: QR Code in Clean Light / White Quiet Zone */}
      <div className="relative z-10 my-3 flex flex-col items-center justify-center">
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl shadow-2xl ring-4 ring-white/10 border border-white/20 transition-transform duration-300 hover:scale-[1.02]">
          <QRCodeSVG
            id={`qr-card-svg-${cleanTableNum}`}
            value={qrTargetUrl}
            size={130}
            bgColor="#FFFFFF"
            fgColor="#120e0b"
            level="H"
            includeMargin={true}
          />
        </div>

        {/* Tagline under QR Code */}
        <div className="mt-3">
          <p
            className="text-[11px] font-bold tracking-wider uppercase flex items-center justify-center gap-1.5"
            style={{ color: '#d4cfc9' }}
          >
            {mergedConfig.actionTagline.split('•').map((part, idx, arr) => (
              <React.Fragment key={idx}>
                <span>{part.trim()}</span>
                {idx < arr.length - 1 && (
                  <span className="text-[10px]" style={{ color: '#c8791f' }}>
                    •
                  </span>
                )}
              </React.Fragment>
            ))}
          </p>
        </div>
      </div>

      {/* BOTTOM SECTION: Language Badges, Table Number & Footer */}
      <div className="relative z-10 space-y-3.5 pb-1">
        {/* Language Badges */}
        <div className="flex items-center justify-center gap-2 text-[10px] font-bold text-zinc-300">
          <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 flex items-center gap-1">
            <span>🌐</span>
            <span>English</span>
          </span>
          <span className="text-zinc-600">•</span>
          <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 flex items-center gap-1">
            <span>🌐</span>
            <span>Afaan Oromoo</span>
          </span>
          <span className="text-zinc-600">•</span>
          <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 flex items-center gap-1">
            <span>🌐</span>
            <span>አማርኛ</span>
          </span>
        </div>

        {/* TABLE IDENTIFICATION BADGE */}
        <div className="flex justify-center">
          <div
            className="px-4 py-1.5 rounded-xl border font-display text-xs sm:text-sm font-black tracking-widest uppercase shadow-md flex items-center gap-2"
            style={{
              backgroundColor: '#281d17',
              borderColor: 'rgba(200, 121, 31, 0.4)',
              color: '#ffffff',
            }}
          >
            <span style={{ color: '#c8791f' }}>TABLE</span>
            <span className="text-white text-sm sm:text-base font-mono">
              {cleanTableNum}
            </span>
          </div>
        </div>

        {/* Footer Tagline */}
        <p
          className="text-[10px] font-medium tracking-wide italic"
          style={{ color: '#d4cfc9' }}
        >
          &quot;{mergedConfig.footerMessage}&quot;
        </p>
      </div>
    </div>
  );
};
