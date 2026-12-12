import { useEffect, useState } from 'react';
import { api } from '../api.js';
import InlineConfirm from '../components/InlineConfirm.jsx';

export default function SocietyLeadsPage() {
  const [leads, setLeads] = useState([]);
  const [societies, setSocieties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [statusFilter, setStatusFilter] = useState('pending');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ society_id: '', admin_notes: '' });
  const [pendingRejectId, setPendingRejectId] = useState(null); // lead waiting for "Yes" on reject

  async function loadLeads() {
    setLoading(true);
    setError('');
    try {
      const data = await api('admin-get-society-leads.php', {
        method: 'POST',
        body: { status: statusFilter }
      });
      setLeads(data.leads || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadSocieties() {
    try {
      const data = await api('admin-get-societies.php');
      setSocieties(data.societies || []);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadSocieties();
    loadLeads();
  }, [statusFilter]);

  async function approveLead(leadId, societyId) {
    if (!societyId) {
      setError('Please select a society');
      return;
    }
    try {
      await api('admin-update-society-lead.php', {
        method: 'POST',
        body: {
          lead_id: leadId,
          status: 'approved',
          society_id: societyId
        }
      });
      setMessage('Lead approved and linked to society');
      setEditingId(null);
      await loadLeads();
    } catch (err) {
      setError(err.message);
    }
  }

  async function rejectLead(leadId) {
    setPendingRejectId(null);
    try {
      await api('admin-update-society-lead.php', {
        method: 'POST',
        body: {
          lead_id: leadId,
          status: 'rejected',
          admin_notes: 'Rejected by admin'
        }
      });
      setMessage('Lead rejected');
      await loadLeads();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <h2>Society Leads Management</h2>
      <p style={{ color: '#666', fontSize: 14 }}>
        Manage leads from users who want to register their societies. Users can submit their society details here before the society is added to the system.
      </p>

      {message && <p style={{ color: '#2e7d32' }}>{message}</p>}
      {error && <p style={{ color: '#c62828' }}>{error}</p>}

      {/* Status Filter */}
      <div style={styles.filterBar}>
        <button
          onClick={() => setStatusFilter('pending')}
          style={{
            ...styles.filterButton,
            ...(statusFilter === 'pending' ? styles.filterActive : {})
          }}
        >
          Pending ({leads.filter(l => l.status === 'pending').length})
        </button>
        <button
          onClick={() => setStatusFilter('approved')}
          style={{
            ...styles.filterButton,
            ...(statusFilter === 'approved' ? styles.filterActive : {})
          }}
        >
          Approved ({leads.filter(l => l.status === 'approved').length})
        </button>
        <button
          onClick={() => setStatusFilter('rejected')}
          style={{
            ...styles.filterButton,
            ...(statusFilter === 'rejected' ? styles.filterActive : {})
          }}
        >
          Rejected ({leads.filter(l => l.status === 'rejected').length})
        </button>
      </div>

      {loading ? (
        <p>Loading leads...</p>
      ) : (
        <div style={styles.scroll}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Secretary Phone</th>
                <th style={styles.th}>Secretary Name</th>
                <th style={styles.th}>Submitted By</th>
                <th style={styles.th}>Submitted Date</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr key={lead.id}>
                  <td style={styles.td}>
                    <strong>{lead.secretary_phone}</strong>
                  </td>
                  <td style={styles.td}>{lead.secretary_name}</td>
                  <td style={styles.td}>
                    {lead.submitted_by_name && (
                      <>
                        <div>{lead.submitted_by_name}</div>
                        <small style={{ color: '#666' }}>{lead.submitted_by_phone}</small>
                      </>
                    )}
                  </td>
                  <td style={styles.td}>
                    {new Date(lead.created_at).toLocaleDateString()}
                  </td>
                  <td style={styles.td}>
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: 4,
                      fontSize: 12,
                      fontWeight: 600,
                      color: '#fff',
                      background: lead.status === 'pending' ? '#ff9800' : lead.status === 'approved' ? '#4caf50' : '#f44336'
                    }}>
                      {lead.status.toUpperCase()}
                    </span>
                  </td>
                  <td style={styles.td}>
                    {lead.status === 'pending' && (
                      <div style={styles.actionGroup}>
                        {editingId === lead.id ? (
                          <>
                            <select
                              value={editForm.society_id}
                              onChange={(e) => setEditForm({ ...editForm, society_id: e.target.value })}
                              style={styles.select}
                            >
                              <option value="">Select Society</option>
                              {societies.map((s) => (
                                <option key={s.id} value={s.id}>
                                  {s.name}
                                </option>
                              ))}
                            </select>
                            <button
                              onClick={() => approveLead(lead.id, editForm.society_id)}
                              style={{ ...styles.small, background: '#4caf50', color: '#fff' }}
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              style={styles.small}
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => {
                                setEditingId(lead.id);
                                setEditForm({ society_id: '', admin_notes: '' });
                              }}
                              style={{ ...styles.small, background: '#2196f3', color: '#fff' }}
                            >
                              Approve
                            </button>
                            {pendingRejectId === lead.id ? (
                              <InlineConfirm
                                question="Reject this lead?"
                                confirmLabel="Yes, reject"
                                onConfirm={() => rejectLead(lead.id)}
                                onCancel={() => setPendingRejectId(null)}
                              />
                            ) : (
                              <button
                                onClick={() => setPendingRejectId(lead.id)}
                                style={{ ...styles.small, color: '#f44336', borderColor: '#f44336' }}
                              >
                                Reject
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    )}
                    {lead.status === 'approved' && (
                      <span style={{ color: '#4caf50', fontSize: 12 }}>
                        ✓ Linked to Society #{lead.society_id}
                      </span>
                    )}
                    {lead.status === 'rejected' && (
                      <span style={{ color: '#f44336', fontSize: 12 }}>
                        ✗ Rejected
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && leads.length === 0 && (
        <p style={{ color: '#999', textAlign: 'center', padding: 20 }}>
          No {statusFilter} leads found
        </p>
      )}
    </section>
  );
}

const styles = {
  filterBar: { display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' },
  filterButton: {
    padding: '8px 16px',
    border: '1px solid #ddd',
    background: '#fff',
    borderRadius: 6,
    cursor: 'pointer',
    fontSize: 13,
    fontWeight: 500,
    transition: 'all 0.2s'
  },
  filterActive: { background: '#f15a0b', color: '#fff', borderColor: '#f15a0b' },
  scroll: { overflowX: 'auto', borderRadius: 8, marginTop: 20 },
  table: { width: '100%', borderCollapse: 'collapse', background: '#fff', borderRadius: 8 },
  th: { textAlign: 'left', padding: '10px 12px', background: '#fafafa', borderBottom: '1px solid #eee', fontSize: 12, fontWeight: 600 },
  td: { padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: 13 },
  small: { padding: '5px 8px', border: '1px solid #ccc', borderRadius: 4, background: '#fff', cursor: 'pointer', fontSize: 12, marginRight: 4 },
  select: { padding: '6px 8px', border: '1px solid #ccc', borderRadius: 4, fontSize: 12, marginRight: 8 },
  actionGroup: { display: 'flex', gap: 4, alignItems: 'center', flexWrap: 'wrap' }
};
