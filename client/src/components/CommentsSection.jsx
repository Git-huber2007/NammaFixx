import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { addCommentApi, getCommentsApi } from '../api/complaints.api';

export default function CommentsSection({ complaintId }) {
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getCommentsApi(complaintId)
      .then((res) => setComments(res.data?.data?.comments || []))
      .catch(() => {});
  }, [complaintId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    setSubmitting(true);
    try {
      const res = await addCommentApi(complaintId, text.trim());
      setComments((prev) => [...prev, res.data?.data?.comment]);
      setText('');
      toast.success('Comment posted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post comment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mi-surface p-6 space-y-4">
      <h2 className="font-display text-lg font-semibold text-ink">
        Comments ({comments.length})
      </h2>

      {comments.length === 0 ? (
        <p className="text-sm text-ink-3">No comments yet.</p>
      ) : (
        <ul className="space-y-3">
          {comments.map((c) => (
            <li key={c._id} className="mi-surface-2 p-3.5">
              <div className="flex items-center justify-between font-mono-label text-ink-3 mb-1">
                <span className="text-ink">
                  {c.author?.name || 'User'} · {c.role}
                </span>
                <span>{new Date(c.createdAt).toLocaleString()}</span>
              </div>
              <p className="text-sm text-ink-2">{c.text}</p>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleSubmit} className="flex gap-2 pt-2">
        <input
          type="text"
          maxLength={500}
          placeholder="Write a comment or update..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="flex-1 px-3 py-2 text-sm mi-input"
        />
        <button
          type="submit"
          disabled={submitting || !text.trim()}
          className="px-4 py-2 text-xs font-medium mi-btn-primary disabled:opacity-50"
        >
          {submitting ? 'Posting...' : 'Post'}
        </button>
      </form>
    </div>
  );
}
