import { useEffect, useState } from 'react';
import { api } from '../api.js';
import InlineConfirm from '../components/InlineConfirm.jsx';

// The API returns the 0/1 flags as strings ("1", "0"), so compare with Number().
const isOn = (value) => Number(value) === 1;

export default function SocietiesPage() {
  const [societies, setSocieties] = useState([]);
  const [selectedSociety, setSelectedSociety] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [tab, setTab] = useState('tabs'); // 'tabs', 'view', or 'add'

  // Form states
  const [societyForm, setSocietyForm] = useState({ name: '', address: '', city: '', postal_code: '', contact_phone: '', contact_email: '' });
  const [memberForm, setMemberForm] = useState({ name: '', mobile_number: '', email: '', flat_number: '', wing: '', is_chairman: 0, is_secretary: 0, is_committee_member: 0, is_watchman: 0, gate: 'Main Gate' });
  const [editingMemberId, setEditingMemberId] = useState(null);
  const [memberSearch, setMemberSearch] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState(null); // member waiting for "Yes" on delete

  // Load societies
  async function loadSocieties() {
    setLoading(true);
    setError('');
    try {
      const data = await api('admin-get-societies.php');
      setSocieties(data.societies || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Load members for selected society
  async function loadMembers(societyId) {
    try {
      const data = await api('admin-get-society-members.php', {
        method: 'POST',
        body: { society_id: societyId }
      });
      setMembers(data.members || []);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadSocieties();
  }, []);

  // Add/Update society
  async function saveSociety(e) {
    e.preventDefault();
    if (!societyForm.name || !societyForm.address) {
      setError('Society name and address are required');
      return;
    }
    try {
      await api('admin-add-society.php', {
        method: 'POST',
        body: societyForm
      });
      setMessage('Society saved successfully');
      setSocietyForm({ name: '', address: '', city: '', postal_code: '', contact_phone: '', contact_email: '' });
      setTab('view');
      await loadSocieties();
    } catch (err) {
      setError(err.message);
    }
  }

  // Add/Update member
  async function saveMember(e) {
    e.preventDefault();
    if (!memberForm.name || !memberForm.mobile_number) {
      setError('Member name and mobile number are required');
      return;
    }
    if (!/^[0-9]{10}$/.test(memberForm.mobile_number)) {
      setError('Mobile number must be 10 digits');
      return;
    }
    if (!isOn(memberForm.is_watchman) && !memberForm.flat_number.trim()) {
      setError('Flat number is required for a member');
      return;
    }
    try {
      if (editingMemberId) {
        await api('admin-update-society-member.php', {
          method: 'POST',
          body: { id: editingMemberId, ...memberForm }
        });
        setMessage('Member updated successfully');
      } else {
        await api('admin-add-society-member.php', {
          method: 'POST',
          body: { society_id: selectedSociety.id, ...memberForm }
        });
        setMessage('Member added successfully');
      }
      setMemberForm({ name: '', mobile_number: '', email: '', flat_number: '', wing: '', is_chairman: 0, is_secretary: 0, is_committee_member: 0, is_watchman: 0, gate: 'Main Gate' });
      setEditingMemberId(null);
      await loadMembers(selectedSociety.id);
    } catch (err) {
      setError(err.message);
    }
  }

  // Search box filters the list by name, mobile, flat, gate or the word watchman
  const q = memberSearch.trim().toLowerCase();
  const filteredMembers = q
    ? members.filter((m) => [m.name, m.mobile_number, m.flat_number, m.gate, m.kind === 'watchman' ? 'watchman' : '']
        .some((v) => String(v ?? '').toLowerCase().includes(q)))
    : members;

  // Rows come from two tables, so the key includes the kind to avoid id clashes
  const rowKey = (m) => `${m.kind}-${m.id}`;

  // Delete a watchman row (watchmen table)
  async function deleteWatchmanRow(watchmanId) {
    setPendingDeleteId(null);
    setError('');
    try {
      await api('admin-delete-watchman.php', { method: 'POST', body: { id: watchmanId } });
      setMessage('Watchman deleted successfully');
      await loadMembers(selectedSociety.id);
    } catch (err) {
      setError(err.message);
    }
  }

  // Delete member
  async function deleteMember(memberId) {
    setPendingDeleteId(null);
    setError('');
    try {
      await api('admin-delete-society-member.php', {
        method: 'POST',
        body: { id: memberId }
      });
      setMessage('Member deleted successfully');
      await loadMembers(selectedSociety.id);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      {/* Main Tabs View */}
      {tab === 'tabs' ? (
        <>
          <h2>Societies Management</h2>
          {/* Tab Boxes */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 20, marginBottom: 40 }}>
            {/* View Societies Box */}
            <div
              onClick={() => { setTab('view'); setSelectedSociety(null); }}
              style={{
                background: '#1e40af',
                borderRadius: 16,
                padding: 32,
                cursor: 'pointer',
                transition: 'all 0.3s',
                textAlign: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 12px 20px rgba(30, 64, 175, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
              }}
            >
              <div style={{ fontSize: 40, marginBottom: 12, color: '#fff' }}>📋</div>
              <h3 style={{ margin: '0 0 8px 0', color: '#fff', fontSize: 18, fontWeight: 'bold' }}>View Societies</h3>
              <p style={{ margin: 0, color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>Browse all societies</p>
            </div>

            {/* Add Society Box */}
            <div
              onClick={() => setTab('add')}
              style={{
                background: '#059669',
                borderRadius: 16,
                padding: 32,
                cursor: 'pointer',
                transition: 'all 0.3s',
                textAlign: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 12px 20px rgba(5, 150, 105, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
              }}
            >
              <div style={{ fontSize: 40, marginBottom: 12, color: '#fff' }}>➕</div>
              <h3 style={{ margin: '0 0 8px 0', color: '#fff', fontSize: 18, fontWeight: 'bold' }}>Add New Society</h3>
              <p style={{ margin: 0, color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>Create a new society</p>
            </div>
          </div>
        </>
      ) : (
        /* Full Page Views */
        <>
          <div style={{ background: '#fff', padding: '16px 24px', borderBottom: '1px solid #ddd', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 'bold', color: '#222' }}>
              {tab === 'view' ? '📋 View All Societies' : '➕ Add New Society'}
            </h2>
            <button
              onClick={() => setTab('tabs')}
              style={{
                background: '#f15a0b',
                color: '#fff',
                border: 'none',
                padding: '10px 20px',
                borderRadius: 8,
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: 14
              }}
            >
              ← Back
            </button>
          </div>

          {message && <p style={{ color: '#2e7d32' }}>{message}</p>}
          {error && <p style={{ color: '#c62828' }}>{error}</p>}

          {loading ? (
            <p>Loading societies...</p>
          ) : tab === 'view' ? (
        <>
          {!selectedSociety ? (
            /* View Societies Tab */
            <div style={{ marginTop: 30 }}>
              <h3 style={{ marginBottom: 20 }}>All Societies</h3>
              {societies.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#999' }}>No societies found. Create one!</p>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 24 }}>
                  {societies.map((s, idx) => {
                    const colors = ['#1e40af', '#059669', '#7c3aed', '#db2777', '#ea580c', '#1f2937'];
                    const color = colors[idx % colors.length];
                    return (
                      <div
                        key={s.id}
                        style={{
                          background: color,
                          borderRadius: 16,
                          padding: 32,
                          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                          cursor: 'pointer',
                          transition: 'all 0.3s',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'center',
                          alignItems: 'center',
                          textAlign: 'center',
                          minHeight: 220,
                          color: '#fff'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'translateY(-8px)';
                          e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.2)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
                        }}
                        onClick={() => {
                          setSelectedSociety(s);
                          loadMembers(s.id);
                        }}
                      >
                        <div style={{ fontSize: 48, marginBottom: 16 }}>🏢</div>
                        <h4 style={{ margin: '0 0 12px 0', fontSize: 18, fontWeight: 'bold' }}>{s.name}</h4>
                        <p style={{ margin: '6px 0', fontSize: 13, opacity: 0.9 }}>{s.city}</p>
                        <p style={{ margin: '6px 0', fontSize: 12, opacity: 0.8 }}>📞 {s.contact_phone}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            /* Member Management View */
            <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 20, marginTop: 30 }}>
              <div style={styles.panel}>
                <h3>Societies</h3>
                <div style={{ marginTop: 20, maxHeight: 400, overflowY: 'auto' }}>
                  {societies.map((s) => (
                    <div
                      key={s.id}
                      onClick={() => {
                        setSelectedSociety(s);
                        loadMembers(s.id);
                      }}
                      style={{
                        ...styles.societyItem,
                        background: selectedSociety?.id === s.id ? '#f15a0b' : '#fff'
                      }}
                    >
                      <strong style={{ color: selectedSociety?.id === s.id ? '#fff' : '#000' }}>{s.name}</strong>
                      <small style={{ color: selectedSociety?.id === s.id ? '#fff' : '#666' }}>{s.city}</small>
                    </div>
                  ))}
                </div>
                <button onClick={() => setSelectedSociety(null)} style={{ ...styles.button, marginTop: 16, width: '100%' }}>← Back to List</button>
              </div>

              {selectedSociety && (
                <div style={styles.panel}>
                  <h3>Members of {selectedSociety.name}</h3>
                  <form onSubmit={saveMember} style={styles.form}>
                    <input type="text" placeholder="Full Name" value={memberForm.name} onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })} style={styles.input} />
                    <input type="tel" placeholder="Mobile Number (10 digits)" value={memberForm.mobile_number} onChange={(e) => setMemberForm({ ...memberForm, mobile_number: e.target.value })} style={styles.input} />
                    {!isOn(memberForm.is_watchman) && <input type="email" placeholder="Email (Optional)" value={memberForm.email} onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })} style={styles.input} />}
                    {!isOn(memberForm.is_watchman) && <input type="text" placeholder="Flat Number (Required)" value={memberForm.flat_number} onChange={(e) => setMemberForm({ ...memberForm, flat_number: e.target.value })} style={styles.input} />}
                    {!isOn(memberForm.is_watchman) && <input type="text" placeholder="Wing (Optional)" value={memberForm.wing} onChange={(e) => setMemberForm({ ...memberForm, wing: e.target.value })} style={styles.input} />}

                    <div style={styles.checkboxGroup}>
                      <label>
                        <input type="checkbox" checked={isOn(memberForm.is_chairman)} disabled={isOn(memberForm.is_watchman)} onChange={(e) => setMemberForm({ ...memberForm, is_chairman: e.target.checked ? 1 : 0 })} />
                        Is Chairman
                      </label>
                    </div>

                    <div style={styles.checkboxGroup}>
                      <label>
                        <input type="checkbox" checked={isOn(memberForm.is_secretary)} disabled={isOn(memberForm.is_watchman)} onChange={(e) => setMemberForm({ ...memberForm, is_secretary: e.target.checked ? 1 : 0 })} />
                        Is Secretary
                      </label>
                    </div>

                    <div style={styles.checkboxGroup}>
                      <label>
                        <input type="checkbox" checked={isOn(memberForm.is_committee_member)} disabled={isOn(memberForm.is_watchman)} onChange={(e) => setMemberForm({ ...memberForm, is_committee_member: e.target.checked ? 1 : 0 })} />
                        Is Committee Member
                      </label>
                    </div>

                    {!editingMemberId && (
                      <>
                        <div style={styles.checkboxGroup}>
                          <label>
                            <input
                              type="checkbox"
                              checked={isOn(memberForm.is_watchman)}
                              onChange={(e) => setMemberForm({
                                ...memberForm,
                                is_watchman: e.target.checked ? 1 : 0,
                                // A watchman gets only the watchman role
                                is_chairman: 0,
                                is_secretary: 0,
                                is_committee_member: 0,
                              })}
                            />
                            Add as Watchman only (security guard)
                          </label>
                        </div>
                        {isOn(memberForm.is_watchman) && (
                          <select value={memberForm.gate} onChange={(e) => setMemberForm({ ...memberForm, gate: e.target.value })} style={styles.input}>
                            <option value="Main Gate">Main Gate</option>
                            <option value="Gate A">Gate A</option>
                            <option value="Gate B">Gate B</option>
                            <option value="Service Gate">Service Gate</option>
                            <option value="Rear Gate">Rear Gate</option>
                            <option value="Other">Other</option>
                          </select>
                        )}
                      </>
                    )}

                    <button type="submit" style={styles.button}>{editingMemberId ? 'Update Member' : 'Add Member'}</button>
                    {editingMemberId && (
                      <button type="button" onClick={() => {
                        setEditingMemberId(null);
                        setMemberForm({ name: '', mobile_number: '', email: '', flat_number: '', wing: '', is_chairman: 0, is_secretary: 0, is_committee_member: 0, is_watchman: 0, gate: 'Main Gate' });
                      }} style={{ ...styles.button, background: '#ccc' }}>Cancel</button>
                    )}
                  </form>

                  <h4 style={{ marginTop: 20 }}>Committee Members & Users</h4>
                  <input type="text" placeholder="Search by name, mobile, flat or watchman" value={memberSearch} onChange={(e) => setMemberSearch(e.target.value)} style={{ ...styles.input, marginBottom: 12 }} />
                  <div style={styles.scroll}>
                    <table style={styles.table}>
                      <thead>
                        <tr>
                          <th style={styles.th}>Name</th>
                          <th style={styles.th}>Mobile</th>
                          <th style={styles.th}>Role</th>
                          <th style={styles.th}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredMembers.map((m) => (
                          <tr key={rowKey(m)}>
                            <td style={styles.td}><strong>{m.name}</strong></td>
                            <td style={styles.td}>{m.mobile_number}</td>
                            <td style={styles.td}>
                              {m.kind === 'watchman' && <span style={{ color: '#1565c0', fontWeight: 'bold' }}>Watchman ({m.gate})</span>}
                              {isOn(m.is_chairman) && <span style={{ color: '#f15a0b', fontWeight: 'bold' }}>Chairman</span>}
                              {isOn(m.is_secretary) && <span style={{ color: '#f15a0b', fontWeight: 'bold' }}>Secretary</span>}
                              {m.kind !== 'watchman' && isOn(m.is_committee_member) && !isOn(m.is_chairman) && !isOn(m.is_secretary) && <span style={{ color: '#666' }}>Member</span>}
                              {m.kind !== 'watchman' && !isOn(m.is_committee_member) && !isOn(m.is_chairman) && !isOn(m.is_secretary) && <span style={{ color: '#999' }}>User</span>}
                            </td>
                            <td style={styles.td}>
                              {m.kind !== 'watchman' && (
                                <>
                                  <button style={styles.small} onClick={() => { setMemberForm(m); setEditingMemberId(m.id); }}>Edit</button>{' '}
                                </>
                              )}
                              {pendingDeleteId === rowKey(m) ? (
                                <InlineConfirm
                                  question={m.kind === 'watchman' ? 'Delete this watchman?' : 'Delete this member?'}
                                  confirmLabel="Yes, delete"
                                  onConfirm={() => (m.kind === 'watchman' ? deleteWatchmanRow(m.id) : deleteMember(m.id))}
                                  onCancel={() => setPendingDeleteId(null)}
                                />
                              ) : (
                                <button style={{ ...styles.small, color: '#c62828', borderColor: '#c62828' }} onClick={() => setPendingDeleteId(rowKey(m))}>Delete</button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      ) : (
        /* Add Society Tab */
        <div style={{ maxWidth: 600, margin: '0 auto', marginTop: 30 }}>
          <div style={styles.panel}>
            <h3>Add New Society</h3>
            <form onSubmit={saveSociety} style={styles.form}>
              <input type="text" placeholder="Society Name" value={societyForm.name} onChange={(e) => setSocietyForm({ ...societyForm, name: e.target.value })} style={styles.input} />
              <textarea placeholder="Address" value={societyForm.address} onChange={(e) => setSocietyForm({ ...societyForm, address: e.target.value })} style={styles.input} />
              <input type="text" placeholder="City" value={societyForm.city} onChange={(e) => setSocietyForm({ ...societyForm, city: e.target.value })} style={styles.input} />
              <input type="text" placeholder="Postal Code" value={societyForm.postal_code} onChange={(e) => setSocietyForm({ ...societyForm, postal_code: e.target.value })} style={styles.input} />
              <input type="tel" placeholder="Contact Phone" value={societyForm.contact_phone} onChange={(e) => setSocietyForm({ ...societyForm, contact_phone: e.target.value })} style={styles.input} />
              <input type="email" placeholder="Contact Email" value={societyForm.contact_email} onChange={(e) => setSocietyForm({ ...societyForm, contact_email: e.target.value })} style={styles.input} />
              <button type="submit" style={styles.button}>Add Society</button>
            </form>
          </div>
        </div>
      )}
        </>
      )}
    </section>
  );
}

const styles = {
  panel: { background: '#fff', padding: 16, borderRadius: 8 },
  form: { display: 'flex', flexDirection: 'column', gap: 10 },
  input: { width: '100%', padding: '8px 10px', border: '1px solid #ccc', borderRadius: 6, boxSizing: 'border-box', fontSize: 14 },
  button: { padding: '9px 16px', background: '#f15a0b', color: '#fff', border: 0, borderRadius: 6, cursor: 'pointer', fontSize: 14, fontWeight: 600 },
  small: { padding: '5px 10px', border: '1px solid #ccc', borderRadius: 5, background: '#fff', cursor: 'pointer', fontSize: 12 },
  societyItem: { padding: 12, margin: '8px 0', borderRadius: 6, border: '1px solid #ddd', cursor: 'pointer', transition: 'all 0.2s' },
  checkboxGroup: { display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 },
  scroll: { overflowX: 'auto', borderRadius: 8, marginTop: 12 },
  table: { width: '100%', borderCollapse: 'collapse', background: '#fff', borderRadius: 8 },
  th: { textAlign: 'left', padding: '10px 12px', background: '#fafafa', borderBottom: '1px solid #eee', fontSize: 12, fontWeight: 600 },
  td: { padding: '9px 12px', borderBottom: '1px solid #f0f0f0', fontSize: 13 },
};
