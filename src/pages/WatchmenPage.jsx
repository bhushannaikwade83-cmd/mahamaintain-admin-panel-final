import React, { useState, useEffect } from 'react';
import './WatchmenPage.css';
import { api } from '../api.js';
import InlineConfirm from '../components/InlineConfirm.jsx';

const API_BASE = 'https://api1.digitrixmedia.com/mahamaintainpro/api';

export default function WatchmenPage() {
  const [societies, setSocieties] = useState([]);
  const [watchmen, setWatchmen] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [selectedSociety, setSelectedSociety] = useState('');
  const [loadingWatchmen, setLoadingWatchmen] = useState(false);

  const [formData, setFormData] = useState({
    society_id: '',
    name: '',
    mobile_number: '',
    gate: ''
  });

  const [message, setMessage] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState(null); // watchman waiting for "Yes" on delete

  useEffect(() => {
    loadSocieties();
  }, []);

  const loadSocieties = async () => {
    try {
      console.log('🔍 DEBUG: Starting loadSocieties');
      console.log('🔍 API_BASE:', API_BASE);
      console.log('🔍 Full URL:', `${API_BASE}/get-societies-list.php`);

      const response = await fetch(`${API_BASE}/get-societies-list.php`);

      console.log('🔍 Response status:', response.status);
      console.log('🔍 Response ok:', response.ok);
      console.log('🔍 Response headers:', Array.from(response.headers.entries()));

      const text = await response.text();
      console.log('🔍 Raw response text:', text.substring(0, 500));

      const data = JSON.parse(text);
      console.log('🔍 Parsed JSON:', data);

      if (data.success) {
        console.log('✅ Success! Found', data.societies.length, 'societies');
        setSocieties(data.societies);
      } else {
        console.error('❌ API returned success=false:', data.error);
      }
    } catch (error) {
      console.error('❌ Error loading societies:', error.message);
      console.error('❌ Error stack:', error.stack);
    }
  };

  const handleSocietyChange = (societyId) => {
    setSelectedSociety(societyId);
    setFormData({ ...formData, society_id: societyId });
    loadWatchmen(societyId);
  };

  const loadWatchmen = async (societyId) => {
    setLoadingWatchmen(true);
    try {
      console.log('🔍 Loading watchmen for society:', societyId);
      const response = await fetch(`${API_BASE}/get-watchmen.php?society_id=${societyId}`);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      console.log('🔍 Watchmen response:', data);

      if (data.success) {
        setWatchmen(data.watchmen || []);
      } else {
        console.error('❌ Failed to load watchmen:', data.error);
      }
    } catch (error) {
      console.error('❌ Error loading watchmen:', error.message);
    } finally {
      setLoadingWatchmen(false);
    }
  };

  // Admin only: deletes a watchman, then reloads the list for the selected society.
  const deleteWatchman = async (watchmanId) => {
    setPendingDeleteId(null);
    try {
      await api('admin-delete-watchman.php', { method: 'POST', body: { id: watchmanId } });
      setMessage('Watchman deleted');
      loadWatchmen(selectedSociety);
    } catch (err) {
      setMessage(`❌ ${err.message}`);
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.society_id || !formData.name || !formData.mobile_number || !formData.gate) {
      setMessage('❌ All fields are required!');
      return;
    }

    setLoading(true);
    try {
      console.log('🔍 DEBUG: Adding watchman');
      console.log('🔍 Form data:', formData);
      console.log('🔍 API URL:', `${API_BASE}/add-watchman.php`);

      const response = await fetch(`${API_BASE}/add-watchman.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      console.log('🔍 Response status:', response.status);

      const text = await response.text();
      console.log('🔍 Raw response:', text.substring(0, 500));

      const data = JSON.parse(text);
      console.log('🔍 Parsed response:', data);

      if (data.success) {
        console.log('✅ Watchman added successfully');
        setMessage('✅ Watchman added successfully!');
        setFormData({
          society_id: selectedSociety,
          name: '',
          mobile_number: '',
          gate: ''
        });
        setShowForm(false);
        loadWatchmen(selectedSociety);
      } else {
        console.error('❌ API error:', data.error);
        setMessage(`❌ ${data.error}`);
      }
    } catch (error) {
      console.error('❌ Exception:', error.message);
      console.error('❌ Stack:', error.stack);
      setMessage(`❌ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const societyName = societies.find(s => s.id == selectedSociety)?.name || 'Select Society';

  return (
    <div className="watchmen-page">
      <div className="page-header">
        <h1>🛡️ Watchmen Management</h1>
        <p>Register and manage watchmen/security guards for each society</p>
      </div>

      {message && (
        <div className={`message ${message.includes('✅') ? 'success' : 'error'}`}>
          {message}
        </div>
      )}

      <div className="watchmen-container">
        {/* Society Selection */}
        <div className="society-selector">
          <h2>Select Society</h2>
          <div className="society-grid">
            {societies.map(society => (
              <button
                key={society.id}
                className={`society-card ${selectedSociety == society.id ? 'active' : ''}`}
                onClick={() => handleSocietyChange(society.id)}
              >
                <div className="society-name">{society.name}</div>
                <div className="society-location">{society.city}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Add Watchman Form */}
        {selectedSociety && (
          <div className="add-watchman-section">
            <div className="section-header">
              <h3>Add Watchman for {societyName}</h3>
              <button
                className="toggle-form-btn"
                onClick={() => setShowForm(!showForm)}
              >
                {showForm ? '✕ Close' : '+ Add Watchman'}
              </button>
            </div>

            {showForm && (
              <form className="watchman-form" onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Watchman Name *</label>
                  <input
                    type="text"
                    name="name"
                    placeholder="e.g., Ramesh Kumar"
                    value={formData.name}
                    onChange={handleFormChange}
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <label>Mobile Number *</label>
                  <input
                    type="tel"
                    name="mobile_number"
                    placeholder="e.g., 9876543210"
                    value={formData.mobile_number}
                    onChange={handleFormChange}
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <label>Gate Assignment *</label>
                  <select
                    name="gate"
                    value={formData.gate}
                    onChange={handleFormChange}
                    disabled={loading}
                  >
                    <option value="">Select Gate</option>
                    <option value="Main Gate">Main Gate</option>
                    <option value="Gate A">Gate A</option>
                    <option value="Gate B">Gate B</option>
                    <option value="Service Gate">Service Gate</option>
                    <option value="Rear Gate">Rear Gate</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="form-actions">
                  <button
                    type="submit"
                    disabled={loading}
                    className="submit-btn"
                  >
                    {loading ? '⏳ Adding...' : '✓ Add Watchman'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="cancel-btn"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* Watchmen List */}
            {watchmen.length > 0 && (
              <div className="watchmen-list-section">
                <h3>Registered Watchmen ({watchmen.length})</h3>
                {loadingWatchmen && <p className="loading">Loading...</p>}
                {!loadingWatchmen && (
                  <div className="watchmen-list">
                    {watchmen.map(watchman => (
                      <div key={watchman.id} className="watchman-card">
                        <div className="watchman-header">
                          <div className="watchman-name">{watchman.name}</div>
                          <span className={`status-badge ${watchman.is_active ? 'active' : 'inactive'}`}>
                            {watchman.is_active ? '🟢 Active' : '🔴 Inactive'}
                          </span>
                        </div>
                        <div className="watchman-details">
                          <div className="detail-item">
                            <span className="label">📱 Mobile:</span>
                            <span className="value">{watchman.mobile_number}</span>
                          </div>
                          <div className="detail-item">
                            <span className="label">🚪 Gate:</span>
                            <span className="value">{watchman.gate}</span>
                          </div>
                          <div className="detail-item">
                            <span className="label">📅 Added:</span>
                            <span className="value">{new Date(watchman.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <div style={{ marginTop: 10 }}>
                          {pendingDeleteId === watchman.id ? (
                            <InlineConfirm
                              question="Delete this watchman?"
                              confirmLabel="Yes, delete"
                              onConfirm={() => deleteWatchman(watchman.id)}
                              onCancel={() => setPendingDeleteId(null)}
                            />
                          ) : (
                            <button
                              type="button"
                              onClick={() => setPendingDeleteId(watchman.id)}
                              style={{ color: '#c62828', border: '1px solid #c62828', background: '#fff', borderRadius: 6, padding: '6px 12px', cursor: 'pointer' }}
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {!loadingWatchmen && watchmen.length === 0 && selectedSociety && !showForm && (
              <div className="empty-state">
                <p>No watchmen registered yet for {societyName}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
