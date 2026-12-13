import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Briefcase } from 'lucide-react';
import { Workservice } from '../services/Workservice';
import JobCard from '../components/jobs/JobCard';
import JobTable from '../components/jobs/JobTable';
import SearchAndFilters from '../components/common/SearchAndFilters';
import LoadingState from '../components/common/LoadingState';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';

export default function MyWorks() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialStatus = searchParams.get('status') || 'ALL';

  const [Works, setWorks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(initialStatus);
  const [priority, setPriority] = useState('ALL');
  const [sort, setSort] = useState('newest');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table'

  const fetchWorks = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await Workservice.getAssignedWorks({
        search,
        status,
        priority,
        sort
      });
      setWorks(data);
    } catch (err) {
      setError(err.message || 'Failed to retrieve assigned Works.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorks();
  }, [search, status, priority, sort]);

  const handleClearFilters = () => {
    setSearch('');
    setStatus('ALL');
    setPriority('ALL');
    setSort('newest');
    setSearchParams({});
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title-group">
          <h1>My Assigned Works</h1>
          <p>
            Agency-allocated work orders and service requests. Assignments are automatically synchronized.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <SearchAndFilters
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={(val) => {
          setStatus(val);
          if (val !== 'ALL') setSearchParams({ status: val });
          else setSearchParams({});
        }}
        priority={priority}
        onPriorityChange={setPriority}
        sort={sort}
        onSortChange={setSort}
        onClear={handleClearFilters}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {/* Content Rendering */}
      {loading ? (
        <LoadingState variant={viewMode === 'table' ? 'table' : 'cards'} count={6} rows={6} columns={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchWorks} />
      ) : Works.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No Works found matching criteria"
          message="Try adjusting your search terms or clearing the status/priority filters."
          action={
            <button className="btn-secondary btn-sm" onClick={handleClearFilters}>
              Reset Filters
            </button>
          }
        />
      ) : viewMode === 'grid' ? (
        <div className="job-cards-grid">
          {Works.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      ) : (
        <JobTable Works={Works} />
      )}
    </div>
  );
}
