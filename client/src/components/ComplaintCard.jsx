import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import SlaTimer from './SlaTimer';

export default function ComplaintCard({ complaint, basePath = '/citizen/complaints' }) {
  return (
    <Link
      to={`${basePath}/${complaint._id}`}
      className="block bg-white rounded-xl border border-slate-200 p-4 hover:border-teal-400 hover:shadow-sm transition"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-xs font-mono text-slate-500">{complaint.ticketId}</span>
          <h3 className="font-semibold text-slate-900 mt-0.5 line-clamp-1">{complaint.title}</h3>
        </div>
        <StatusBadge status={complaint.status} />
      </div>

      <p className="text-sm text-slate-600 mt-2 line-clamp-2">{complaint.description}</p>

      <div className="mt-2">
        <SlaTimer
          slaDeadline={complaint.slaDeadline}
          status={complaint.status}
          escalationLevel={complaint.escalationLevel}
          isEscalated={complaint.isEscalated}
        />
      </div>

      <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>
          {complaint.category?.replace('_', ' ')} • {complaint.ward?.name || 'Ward'}
        </span>
        <span>
          {complaint.upvoteCount > 0 ? `${complaint.upvoteCount} upvotes • ` : ''}
          {new Date(complaint.createdAt).toLocaleDateString()}
        </span>
      </div>
    </Link>
  );
}
