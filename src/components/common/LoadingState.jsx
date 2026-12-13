import React from 'react';
import { ShimmerCards, ShimmerKpiGrid, ShimmerTable, useCappedShimmer } from './Shimmer';

export default function LoadingState({ variant = 'cards', rows = 5, columns = 5, count = 4 }) {
  const showShimmer = useCappedShimmer(true, 3000);
  if (!showShimmer) return null;

  if (variant === 'table') {
    return <ShimmerTable rows={rows} columns={columns} />;
  }

  if (variant === 'dashboard') {
    return (
      <div className="bee-shimmer-wrap">
        <ShimmerKpiGrid count={4} />
        <ShimmerCards count={4} />
      </div>
    );
  }

  return <ShimmerCards count={count} />;
}
