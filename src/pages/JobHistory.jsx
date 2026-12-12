import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { History, Search, ChevronRight, CheckCircle2, ShieldCheck, MapPin, Calendar } from 'lucide-react';
import { Workservice } from '../services/Workservice';
import StatusBadge from '../components/common/StatusBadge';
import LoadingState from '../components/common/LoadingState';
import EmptyState from '../components/common/EmptyState';

export default function JobHistory() {
  const [historyWorks, setHistoryWorks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [property, setProperty] = useState('ALL');
  const navigate = useNavigate();

  const loadHistory = async () => {
    try {
      setLoading(true);
      const data = await Workservice.getJobHistory({
        search,
        status,
        property
      });
      setHistoryWorks(data);
    } catch (err) {
      console.error('Failed to load job history', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [search, status, property]);

  return (
    <div>
      <div className="page-header">
        <div className="page-title-group">
          <h1>Historical Job Archive</h1>
          <p>Review completed, verified, and closed Works with full completion records and verification reports.</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="filter-bar">
        <div className="search-input-group">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search past Works by ID, complaint title, or property..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="filter-select"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Filter status"
        >
          <option value="ALL">All Final Statuses</option>
          <option value="COMPLETED">Completed</option>
          <option value="VERIFIED">Verified</option>
        </select>

        <select
          className="filter-select"
          value={property}
          onChange={(e) => setProperty(e.target.value)}
          aria-label="Filter property"
        >
          <option value="ALL">All Properties</option>
          <option value="Greenview Residences">Greenview Residences</option>
          <option value="Skyline Heights">Skyline Heights</option>
          <option value="Oakwood Gardens">Oakwood Gardens</option>
          <option value="Lakeside Villas">Lakeside Villas</option>
        </select>
      </div>

      {loading ? (
        <LoadingState message="Retrieving archived service records..." />
      ) : historyWorks.length === 0 ? (
        <EmptyState
          icon={History}
          title="No archived Works found"
          message="No completed or closed work orders match the selected filters."
        />
      ) : (
        <div className="table-responsive">
          <table className="table-compact">
            <thead>
              <tr>
                <th>Job / Case ID</th>
                <th>Complaint Title</th>
                <th>Property</th>
                <th>Completed Date</th>
                <th>Job Status</th>
                <th>Verification Result</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {historyWorks.map(job => (
                <tr key={job.id} onClick={() => navigate(`/Works/${job.id}`)}>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--color-primary)', fontFamily: 'monospace' }}>
                      {job.id}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)' }}>
                      {job.complaintId}
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{job.complaintTitle}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
                      {job.serviceCategory} • {job.subCategory}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <MapPin size={12} style={{ color: 'var(--color-text-muted)' }} />
                      <span>{job.property.name} ({job.property.unit})</span>
                    </div>
                  </td>
                  <td style={{ fontSize: 'var(--font-size-xs)', whiteSpace: 'nowrap' }}>
                    {job.completion?.submittedAt ? (
                      new Date(job.completion.submittedAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })
                    ) : (
                      'N/A'
                    )}
                  </td>
                  <td>
                    <StatusBadge status={job.status} />
                  </td>
                  <td>
                    {job.verification?.status === 'VERIFIED' ? (
                      <span className="badge badge-status-completed">
                        <ShieldCheck size={11} />
                        <span>Verified</span>
                      </span>
                    ) : (
                      <span className="badge badge-status-in-progress">
                        <span>Awaiting Verification</span>
                      </span>
                    )}
                  </td>
                  <td>
                    <button
                      className="btn-outline btn-sm"
                      onClick={(e) => { e.stopPropagation(); navigate(`/Works/${job.id}`); }}
                    >
                      <span>Review Details</span>
                      <ChevronRight size={12} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
