import React from 'react';
import { useNavigate } from 'react-router-dom';
import StatusBadge from '../common/StatusBadge';
import PriorityBadge from '../common/PriorityBadge';
import GatePassBadge from '../common/GatePassBadge';
import { ChevronRight, Camera } from 'lucide-react';

export default function JobTable({ Works }) {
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
            <th>Photo Proof</th>
            <th>Deadline</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {Works.map((job) => {
            const hasBefore = (job.beforePhotos && job.beforePhotos.length > 0) || (job.attachments && job.attachments.length > 0);
            const hasAfter = (job.afterPhotos && job.afterPhotos.length > 0) || (job.completion?.afterPhotos && job.completion.afterPhotos.length > 0);

            return (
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
                <td>
                  {hasAfter ? (
                    <span className="badge badge-status-completed" style={{ fontSize: '0.7rem' }}>
                      <Camera size={11} />
                      <span>Before & After</span>
                    </span>
                  ) : hasBefore ? (
                    <span className="badge badge-status-assigned" style={{ fontSize: '0.7rem' }}>
                      <Camera size={11} />
                      <span>Issue Photo</span>
                    </span>
                  ) : (
                    <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>Pending</span>
                  )}
                </td>
                <td style={{ fontSize: 'var(--font-size-xs)', whiteSpace: 'nowrap' }}>
                  {new Date(job.deadline).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </td>
                <td>
                  <button
                    className="btn-outline btn-sm"
                    onClick={(e) => { e.stopPropagation(); navigate(`/Works/${job.id}`); }}
                  >
                    <span>View</span>
                    <ChevronRight size={12} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
