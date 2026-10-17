import React from 'react';
import { Search, X, LayoutGrid, List } from 'lucide-react';

export default function SearchAndFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  priority,
  onPriorityChange,
  sort,
  onSortChange,
  onClear,
  viewMode = 'grid',
  onViewModeChange = null,
  statusOptions = [
    { label: 'All Statuses', value: 'ALL' },
    { label: 'Assigned', value: 'ASSIGNED' },
    { label: 'In Progress', value: 'IN_PROGRESS' },
    { label: 'On Hold', value: 'ON_HOLD' },
    { label: 'Completed', value: 'COMPLETED' },
    { label: 'Verified', value: 'VERIFIED' },
    { label: 'Rework Required', value: 'REWORK_REQUIRED' }
  ]
}) {
  const hasFilters = !!search || (status && status !== 'ALL') || (priority && priority !== 'ALL');

  return (
    <div className="filter-bar">
      <div className="search-input-group">
        <Search size={16} />
        <input
          type="text"
          placeholder="Search by Job ID, complaint title, or property..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
        <select
          className="filter-select"
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
          aria-label="Filter by Status"
        >
          {statusOptions.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>

        <select
          className="filter-select"
          value={priority}
          onChange={(e) => onPriorityChange(e.target.value)}
          aria-label="Filter by Priority"
        >
          <option value="ALL">All Priorities</option>
          <option value="URGENT">Urgent</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </select>

        <select
          className="filter-select"
          value={sort}
          onChange={(e) => onSortChange(e.target.value)}
          aria-label="Sort Orders"
        >
          <option value="newest">Newest Assigned</option>
          <option value="oldest">Oldest Assigned</option>
          <option value="deadline">Nearest Deadline</option>
        </select>

        {hasFilters && (
          <button
            type="button"
            className="btn-outline btn-sm"
            onClick={onClear}
            title="Clear all filters"
          >
            <X size={14} />
            <span>Clear</span>
          </button>
        )}

        {onViewModeChange && (
          <div style={{ display: 'flex', gap: '2px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', padding: '2px' }}>
            <button
              type="button"
              className={viewMode === 'grid' ? 'btn-primary btn-sm' : 'btn-outline btn-sm'}
              style={{ padding: '4px 6px', border: 'none' }}
              onClick={() => onViewModeChange('grid')}
              title="Card Grid View"
            >
              <LayoutGrid size={14} />
            </button>
            <button
              type="button"
              className={viewMode === 'table' ? 'btn-primary btn-sm' : 'btn-outline btn-sm'}
              style={{ padding: '4px 6px', border: 'none' }}
              onClick={() => onViewModeChange('table')}
              title="Compact Table View"
            >
              <List size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
