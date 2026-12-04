import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, UserX } from 'lucide-react';
import api, { friendlyError } from '../../utils/api';

const ACTION_LABELS = {
  approve: { confirm: 'approve this request', done: 'Request approved successfully' },
  reject: { confirm: 'reject this request', done: 'Request rejected successfully' },
  revoke: {
    confirm: 'mark this access as removed? Do this only after you have removed the user from the indicator on TradingView',
    done: 'Access marked as removed',
  },
};

const AdminApprovals = () => {
  const [approvals, setApprovals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');   // 'all' | 'pending' | 'needs_removal'

  const handleAction = async (id, action) => {
    const labels = ACTION_LABELS[action];
    if (!window.confirm(`Are you sure you want to ${labels.confirm}?`)) return;

    try {
      const res = await api.post(`/admin/approvals/${id}`, { action });
      if (res.data.success) {
        alert(labels.done);
        fetchApprovals();
      } else {
        alert(friendlyError({ response: { data: res.data } }, `We could not ${action} this request. Please try again.`));
      }
    } catch (err) {
      alert(friendlyError(err, `We could not ${action} this request. Please try again.`));
    }
  };

  async function fetchApprovals() {
    try {
      const res = await api.get('/admin/approvals');
      if (res.data.success) {
        setApprovals(res.data.approvals);
      }
    } catch (err) {
      console.error("Failed to fetch approvals", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchApprovals();
  }, []);

  if (loading) return <div className="loader-container"><div className="loader"></div></div>;

  const pendingCount = approvals.filter(a => a.status === 'pending').length;
  const removalCount = approvals.filter(a => a.needs_removal).length;
  const visible = approvals.filter(a => {
    if (filter === 'pending') return a.status === 'pending';
    if (filter === 'needs_removal') return a.needs_removal;
    return true;
  });

  const filterBtn = (value, label) => (
    <button
      type="button"
      onClick={() => setFilter(value)}
      className={filter === value ? 'primary-btn' : 'outline-btn'}
      style={{ padding: '0.4rem 0.9rem', fontSize: '0.85rem' }}
    >
      {label}
    </button>
  );

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1>TradingView Approvals</h1>
        <p>Manage access to your TradingView indicators.</p>
      </div>

      {removalCount > 0 && (
        <div style={{
          marginBottom: '1rem', padding: '0.85rem 1rem', borderRadius: '10px',
          background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#fca5a5',
        }}>
          {removalCount} subscription{removalCount === 1 ? ' has' : 's have'} expired but still {removalCount === 1 ? 'has' : 'have'} access.
          Remove {removalCount === 1 ? 'that user' : 'those users'} from the indicator on TradingView, then click
          <strong> Mark access removed</strong>.
        </div>
      )}

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        {filterBtn('all', `All (${approvals.length})`)}
        {filterBtn('pending', `Pending (${pendingCount})`)}
        {filterBtn('needs_removal', `Needs removal (${removalCount})`)}
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>User Email</th>
              <th>Indicator</th>
              <th>TradingView ID</th>
              <th>Plan</th>
              <th>Expires</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map(approval => (
              <tr key={approval.id}>
                <td>#{approval.id}</td>
                <td>{approval.user_email}</td>
                <td>{approval.script_name}</td>
                <td style={{fontFamily: 'monospace', color: 'var(--accent-primary)'}}>{approval.tradingview_id || 'Not Provided'}</td>
                <td style={{ textTransform: 'capitalize' }}>{approval.subscription_type || '—'}</td>
                <td style={{ color: approval.is_expired ? '#f87171' : undefined }}>
                  {approval.expires_at ? new Date(approval.expires_at).toLocaleDateString() : '—'}
                  {approval.is_expired && <div style={{ fontSize: '0.75rem' }}>Expired</div>}
                </td>
                <td>
                  <span className={`status-badge ${approval.status}`}>{approval.status}</span>
                </td>
                <td>{new Date(approval.created_at).toLocaleDateString()}</td>
                <td>
                  {approval.status === 'pending' ? (
                    <div className="flex-gap">
                      <button onClick={() => handleAction(approval.id, 'approve')} className="action-btn approve" title="Approve Access">
                        <CheckCircle size={18} />
                      </button>
                      <button onClick={() => handleAction(approval.id, 'reject')} className="action-btn reject" title="Reject Request">
                        <XCircle size={18} />
                      </button>
                    </div>
                  ) : approval.needs_removal ? (
                    <button
                      onClick={() => handleAction(approval.id, 'revoke')}
                      className="outline-btn"
                      title="Record that access was removed on TradingView"
                      style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', whiteSpace: 'nowrap' }}
                    >
                      <UserX size={14} /> Mark access removed
                    </button>
                  ) : (
                    <span style={{ color: 'var(--text-secondary)' }}>No actions</span>
                  )}
                </td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr>
                <td colSpan="9" className="text-center">No approval requests found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminApprovals;
