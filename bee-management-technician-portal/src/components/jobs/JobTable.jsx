import React from 'react';
import { useNavigate } from 'react-router-dom';
import StatusBadge from '../common/StatusBadge';
import PriorityBadge from '../common/PriorityBadge';
import GatePassBadge from '../common/GatePassBadge';
import { ChevronRight } from 'lucide-react';

export default function JobTable({ jobs }) {
  const navigate = useNavigate();

  return (
    <div className="table-responsive">
      <table className="table-compact">
        <thead>
          <tr>
            <th>Job / Complaint ID</th>
            <th>Title & Category</th>
            <th>Property & Unit</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Gate Pass</th>
            <th>Deadline</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job.id} onClick={() => navigate(`/jobs/${job.id}`)}>
              <td>
                <div style={{ fontWeight: 600, color: 'var(--color-primary)', fontFamily: 'monospace' }}>
                  {job.id}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)' }}>
                  {job.complaintId}
                </div>
              </td>
              <td>
                <div style={{ fontWeight: 500, maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {job.complaintTitle}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
                  {job.serviceCategory} • {job.subCategory}
                </div>
              </td>
              <td>
                <div style={{ fontWeight: 500 }}>{job.property.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
                  {job.property.tower ? `${job.property.tower}, ` : ''}{job.property.unit}
                </div>
              </td>
              <td>
                <PriorityBadge priority={job.priority} />
              </td>
              <td>
                <StatusBadge status={job.status} />
              </td>
              <td>
                <GatePassBadge gatePassId={job.gatePassId} />
              </td>
              <td style={{ fontSize: 'var(--font-size-xs)', whiteSpace: 'nowrap' }}>
                {new Date(job.deadline).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </td>
              <td>
                <button 
                  className="btn-outline btn-sm" 
                  onClick={(e) => { e.stopPropagation(); navigate(`/jobs/${job.id}`); }}
                >
                  <span>View</span>
                  <ChevronRight size={12} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
