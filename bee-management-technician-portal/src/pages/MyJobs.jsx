import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Briefcase } from 'lucide-react';
import { jobService } from '../services/jobService';
import JobCard from '../components/jobs/JobCard';
import JobTable from '../components/jobs/JobTable';
import SearchAndFilters from '../components/common/SearchAndFilters';
import LoadingState from '../components/common/LoadingState';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';

export default function MyJobs() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialStatus = searchParams.get('status') || 'ALL';

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(initialStatus);
  const [priority, setPriority] = useState('ALL');
  const [sort, setSort] = useState('newest');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table'

  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await jobService.getAssignedJobs({
        search,
        status,
        priority,
        sort
      });
      setJobs(data);
    } catch (err) {
      setError(err.message || 'Failed to retrieve assigned jobs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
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
          <h1>My Assigned Jobs</h1>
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
        <LoadingState message="Synchronizing assigned jobs..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchJobs} />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No jobs found matching criteria"
          message="Try adjusting your search terms or clearing the status/priority filters."
          action={
            <button className="btn-secondary btn-sm" onClick={handleClearFilters}>
              Reset Filters
            </button>
          }
        />
      ) : viewMode === 'grid' ? (
        <div className="job-cards-grid">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      ) : (
        <JobTable jobs={jobs} />
      )}
    </div>
  );
}
