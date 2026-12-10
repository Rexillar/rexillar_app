'use client';

export default function Logo({ size = 'md', showText = true, subtitle = 'Organization workspace', className = '' }) {
  const dimensions = { sm: { iconSize: 24, wordmarkWidth: 102, subSize: 10, gap: 8 }, md: { iconSize: 32, wordmarkWidth: 132, subSize: 11, gap: 10 }, lg: { iconSize: 44, wordmarkWidth: 176, subSize: 12, gap: 12 }, xl: { iconSize: 56, wordmarkWidth: 220, subSize: 13, gap: 14 } };
  const config = dimensions[size] || dimensions.md;
  return <div className={`ops-logo-container ${className}`} style={{ display: 'inline-flex', alignItems: 'center', gap: config.gap, userSelect: 'none' }}>
    <img src="/rexillar-monogram.png" alt="" width={config.iconSize} height={config.iconSize} style={{ flexShrink: 0, objectFit: 'contain' }} />
    {showText && <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}><img src="/rexillar-wordmark.png" alt="REXILLAR" width={config.wordmarkWidth} height={Math.round(config.wordmarkWidth * 0.18)} style={{ display: 'block', objectFit: 'contain', objectPosition: 'left center' }} />{subtitle && <span style={{ fontSize: config.subSize, fontWeight: 600, color: 'var(--text-secondary)', letterSpacing: '0.3px', marginTop: 4 }}>{subtitle}</span>}</div>}
  </div>;
}
