import React, { useEffect, useState } from 'react';
import './Shimmer.css';

export const MAX_SHIMMER_MS = 3000;

export function useCappedShimmer(isLoading, maxMs = MAX_SHIMMER_MS) {
  const [visible, setVisible] = useState(Boolean(isLoading));

  useEffect(() => {
    if (!isLoading) {
      setVisible(false);
      return undefined;
    }
    setVisible(true);
    const timer = setTimeout(() => {
      setVisible(false);
    }, maxMs);
    return () => clearTimeout(timer);
  }, [isLoading, maxMs]);

  return visible;
}

export function ShimmerBlock({ width = '100%', height = 16, radius = 8, style = {} }) {
  return (
    <span
      className="bee-shimmer-bar"
      style={{ width, height, borderRadius: radius, ...style }}
      aria-hidden="true"
    />
  );
}

export function ShimmerKpiGrid({ count = 4 }) {
  return (
    <div className="bee-shimmer-kpi-grid" aria-busy="true" aria-label="Loading summary cards">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="bee-shimmer-surface">
          <div className="bee-shimmer-kpi-top">
            <ShimmerBlock width="52%" height={13} radius={6} />
            <ShimmerBlock width={34} height={34} radius={10} />
          </div>
          <ShimmerBlock width="38%" height={28} radius={8} style={{ marginBottom: 10 }} />
          <ShimmerBlock width="70%" height={11} radius={6} />
        </div>
      ))}
    </div>
  );
}

export function ShimmerCards({ count = 6, withImage = false }) {
  return (
    <div className="bee-shimmer-cards-grid" aria-busy="true" aria-label="Loading cards">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="bee-shimmer-surface">
          {withImage && <ShimmerBlock width="100%" height={128} radius={12} style={{ marginBottom: 14 }} />}
          <div className="bee-shimmer-card-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
              <ShimmerBlock width={38} height={38} radius={10} />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <ShimmerBlock width="68%" height={15} radius={6} />
                <ShimmerBlock width="45%" height={11} radius={6} />
              </div>
            </div>
            <ShimmerBlock width={72} height={24} radius={999} />
          </div>
          <div className="bee-shimmer-card-body">
            <ShimmerBlock width="92%" height={12} radius={6} />
            <ShimmerBlock width="74%" height={12} radius={6} />
            <div className="bee-shimmer-card-row" style={{ marginTop: 4 }}>
              <ShimmerBlock width="44%" height={34} radius={10} />
              <ShimmerBlock width="44%" height={34} radius={10} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ShimmerTable({ rows = 6, columns = 6 }) {
  const colsTemplate = `repeat(${columns}, minmax(0, 1fr))`;
  return (
    <div className="bee-shimmer-table-card" aria-busy="true" aria-label="Loading table">
      <div className="bee-shimmer-table-head" style={{ gridTemplateColumns: colsTemplate }}>
        {Array.from({ length: columns }).map((_, cIdx) => (
          <ShimmerBlock key={cIdx} width={cIdx === 0 ? '70%' : '58%'} height={12} radius={6} />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div key={rIdx} className="bee-shimmer-table-row" style={{ gridTemplateColumns: colsTemplate }}>
          {Array.from({ length: columns }).map((_, cIdx) => (
            <div key={cIdx} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <ShimmerBlock width={cIdx === columns - 1 ? 82 : '84%'} height={cIdx === columns - 1 ? 26 : 13} radius={6} />
              {cIdx < 2 && <ShimmerBlock width="54%" height={10} radius={5} />}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
