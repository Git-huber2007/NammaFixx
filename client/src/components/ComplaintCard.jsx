import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import StatusBadge from './StatusBadge';
import SlaTimer from './SlaTimer';

export default function ComplaintCard({ complaint, basePath = '/citizen/complaints', index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: Math.min(index * 0.04, 0.24), ease: [0.2, 0.8, 0.2, 1] }}
      whileHover={{ y: -2 }}
    >
      <Link
        to={`${basePath}/${complaint._id}`}
        className="group block mi-surface p-5 hover:border-[var(--ink)] transition-colors"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-label text-accent-ink">{complaint.ticketId}</span>
              {(complaint.upvoteCount || 0) >= 5 && (
                <span className="px-1.5 py-0.5 bg-[var(--accent)] text-white font-mono-label text-[9px]">
                  COMMUNITY PRIORITY
                </span>
              )}
            </div>
            <h3 className="font-display text-lg font-semibold text-ink mt-1 line-clamp-1 group-hover:text-accent-ink transition-colors">
              {complaint.title}
            </h3>
          </div>
          <StatusBadge status={complaint.status} />
        </div>

        <p className="text-sm text-ink-2 mt-2 line-clamp-2 leading-relaxed">
          {complaint.description}
        </p>

        <div className="mt-3">
          <SlaTimer
            slaDeadline={complaint.slaDeadline}
            status={complaint.status}
            escalationLevel={complaint.escalationLevel}
            isEscalated={complaint.isEscalated}
          />
        </div>

        <div className="mt-4 pt-3 border-t border-[var(--rule)] flex items-center justify-between gap-2 font-mono-label text-ink-3">
          <span>
            {complaint.category?.replace('_', ' ')} · {complaint.ward?.name || 'Ward'}
          </span>
          <span className="inline-flex items-center gap-1 text-ink-2 group-hover:text-ink">
            {complaint.upvoteCount > 0 ? `${complaint.upvoteCount} ▲ · ` : ''}
            {new Date(complaint.createdAt).toLocaleDateString()}
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </Link>
    </motion.div>
  );
}
