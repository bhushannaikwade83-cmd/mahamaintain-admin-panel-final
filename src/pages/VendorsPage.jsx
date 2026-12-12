import { useEffect, useState } from 'react';
import { api } from '../api.js';

const STATUS_COLORS = { active: '#2e7d32', pending: '#ef6c00', suspended: '#c62828' };

function statusBadge(status) {
  const color = STATUS_COLORS[status] || '#666';
  return <span style={{ color, fontWeight: 600 }}>{status || '-'}</span>;
}

function formatDate(value) {
  return value ? String(value).slice(0, 16) : '-';
}

function formatMoney(value) {
  return value === null || value === undefined ? '-' : `Rs ${Number(value).toFixed(2)}`;
}

function formatRating(value) {
  return value === null || value === undefined ? '-' : Number(value).toFixed(1);
}

function PhotoCell({ url, label }) {
  if (!url) return <span style={{ color: '#999', fontSize: 12 }}>no photo</span>;
  return (
    <a href={url} target="_blank" rel="noreferrer">
      <img src={url} alt={label} style={styles.thumb} />
    </a>
  );
}

export default function VendorsPage() {
  const [vendors, setVendors] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  async function loadList() {
    setLoading(true);
    setError('');
    try {
      const data = await api('admin-get-vendors.php');
      setVendors(data.vendors || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadList();
  }, []);

  async function openDetail(id) {
    setSelectedId(id);
    setDetail(null);
    setError('');
    setDetailLoading(true);
    try {
      const data = await api(`admin-get-vendor-detail.php?id=${encodeURIComponent(id)}`);
      setDetail(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setDetailLoading(false);
    }
  }

  function backToList() {
    setSelectedId(null);
    setDetail(null);
    setError('');
  }

  if (selectedId !== null) {
    return (
      <section>
        <button style={styles.small} onClick={backToList}>← Back to vendors</button>
        {error && <p style={{ color: '#c62828' }}>{error}</p>}
        {detailLoading && <p>Loading...</p>}
        {detail && <VendorDetail detail={detail} />}
      </section>
    );
  }

  const q = search.trim().toLowerCase();
  const filtered = q
    ? vendors.filter(
        (v) =>
          String(v.name || '').toLowerCase().includes(q) ||
          String(v.phone || '').includes(q) ||
          String(v.id) === q
      )
    : vendors;

  return (
    <section>
      <h2>Vendors</h2>
      <p style={{ color: '#666', fontSize: 14 }}>
        Every vendor partner, with their status, orders and rating. Click a vendor to see the details.
      </p>
      {error && <p style={{ color: '#c62828' }}>{error}</p>}

      <input
        style={{ ...styles.input, maxWidth: 360, marginBottom: 12 }}
        placeholder="Search by name, phone or id"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading ? (
        <p>Loading...</p>
      ) : filtered.length === 0 ? (
        <p style={{ color: '#666' }}>No vendors found.</p>
      ) : (
        <div style={styles.scroll}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>ID</th>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Phone</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Joined</th>
                <th style={styles.th}>Orders</th>
                <th style={styles.th}>Rating</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((v) => (
                <tr key={v.id} onClick={() => openDetail(v.id)} style={{ cursor: 'pointer' }}>
                  <td style={styles.td}>{v.id}</td>
                  <td style={styles.td}><strong>{v.name || '-'}</strong></td>
                  <td style={styles.td}>{v.phone || '-'}</td>
                  <td style={styles.td}>{statusBadge(v.status)}</td>
                  <td style={styles.td}>{formatDate(v.created_at)}</td>
                  <td style={styles.td}>{v.order_count}</td>
                  <td style={styles.td}>{formatRating(v.avg_rating)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function VendorReview({ vendorId }) {
  const [review, setReview] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const data = await api(`admin-vendor-review.php?vendor_id=${encodeURIComponent(vendorId)}`);
      setReview(data);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, [vendorId]);

  async function decide(action) {
    setBusy(true);
    setError('');
    try {
      await api('admin-vendor-review.php', { method: 'POST', body: { vendor_id: vendorId, action } });
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (error && !review) {
    return (
      <div style={styles.card}>
        <h3 style={styles.h3}>Manual verification</h3>
        <p style={{ color: '#c62828' }}>{error}</p>
      </div>
    );
  }
  if (!review) {
    return (
      <div style={styles.card}>
        <h3 style={styles.h3}>Manual verification</h3>
        <p>Loading...</p>
      </div>
    );
  }

  const approved = Boolean(review.vendor.admin_approved_at);
  return (
    <div style={styles.card}>
      <h3 style={styles.h3}>Manual verification</h3>
      <p style={styles.line}>
        <b>Status:</b> {approved ? 'Approved' : 'Waiting for approval'}
        {review.vendor.admin_approved_by && approved ? ` (by ${review.vendor.admin_approved_by})` : ''}
      </p>
      <p style={styles.line}><b>Shop address:</b> {review.vendor.shop_address || '-'}</p>
      <p style={styles.line}><b>Service pincodes:</b> {review.pincodes.length ? review.pincodes.join(', ') : '-'}</p>
      <p style={styles.line}><b>Live selfie:</b></p>
      {review.selfie ? (
        <img
          src={`data:${review.selfie.mime};base64,${review.selfie.data}`}
          alt="Live selfie"
          style={{ width: 180, borderRadius: 8, border: '1px solid #eee' }}
        />
      ) : (
        <p style={{ color: '#666', fontSize: 14 }}>No selfie submitted yet.</p>
      )}
      {error && <p style={{ color: '#c62828' }}>{error}</p>}
      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        <button style={styles.small} disabled={busy || approved || !review.selfie} onClick={() => decide('approve')}>
          Approve
        </button>
        <button style={styles.small} disabled={busy || !approved} onClick={() => decide('reject')}>
          Remove approval
        </button>
      </div>
    </div>
  );
}

function VendorDetail({ detail }) {
  const { profile, pan, documents, categories, pincodes, rating, location, orders } = detail;

  return (
    <div>
      <h2 style={{ marginBottom: 4 }}>{profile.name || 'Vendor'} <span style={{ color: '#999', fontSize: 16 }}>#{profile.id}</span></h2>

      <div style={styles.card}>
        <h3 style={styles.h3}>Profile</h3>
        <p style={styles.line}><b>Phone:</b> {profile.phone || '-'}</p>
        <p style={styles.line}><b>Email:</b> {profile.email || '-'}</p>
        <p style={styles.line}><b>Status:</b> {statusBadge(profile.status)}</p>
        {'is_online' in profile && (
          <p style={styles.line}><b>Online:</b> {Number(profile.is_online) === 1 ? 'Yes' : 'No'}</p>
        )}
        <p style={styles.line}><b>Joined:</b> {formatDate(profile.created_at)}</p>
      </div>

      <div style={styles.card}>
        <h3 style={styles.h3}>PAN (DigiLocker)</h3>
        {!pan ? (
          <p style={{ color: '#666', fontSize: 14 }}>Not verified through DigiLocker yet.</p>
        ) : (
          <>
            {pan.status && (
              <p style={styles.line}>
                <b>Status:</b> {pan.status === 'APPROVED' ? '✅ Approved' : '⏳ ' + (pan.status || 'Pending Review')}
              </p>
            )}
            <p style={styles.line}><b>Name on PAN:</b> {pan.name || '-'}</p>
            {pan.father_name && <p style={styles.line}><b>Father's name:</b> {pan.father_name}</p>}
            <p style={styles.line}><b>PAN:</b> <code style={{ fontSize: 16, letterSpacing: 1 }}>{pan.number || pan.number_masked || '-'}</code></p>
            <p style={styles.line}><b>Date of birth:</b> {profile.dob || pan.dob || '-'}</p>
            <p style={styles.line}><b>Age:</b> {profile.age ?? '-'}</p>
            {profile.digilocker_verified_at && <p style={styles.line}><b>Verified on:</b> {formatDate(profile.digilocker_verified_at)}</p>}
          </>
        )}
      </div>

      {documents && (
        <div style={styles.card}>
          <h3 style={styles.h3}>All DigiLocker Documents</h3>

          {documents.pan && (
            <div style={{ marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid #eee' }}>
              <h4 style={{ margin: '0 0 8px', fontSize: 14, fontWeight: 600 }}>🪪 PAN Card</h4>
              <p style={styles.line}><b>Number:</b> <code style={{ fontSize: 16, letterSpacing: 1 }}>{documents.pan.number}</code></p>
              {documents.pan.name && <p style={styles.line}><b>Name:</b> {documents.pan.name}</p>}
              {documents.pan.father_name && <p style={styles.line}><b>Father's Name:</b> {documents.pan.father_name}</p>}
              {documents.pan.dob && <p style={styles.line}><b>DOB:</b> {documents.pan.dob}</p>}
            </div>
          )}

          {documents.aadhaar && (
            <div style={{ marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid #eee' }}>
              <h4 style={{ margin: '0 0 8px', fontSize: 14, fontWeight: 600 }}>🆔 Aadhaar (Last 4)</h4>
              <p style={styles.line}><b>Last 4:</b> <code>XXXX {documents.aadhaar.last_4}</code></p>
              {documents.aadhaar.name && <p style={styles.line}><b>Name:</b> {documents.aadhaar.name}</p>}
              {documents.aadhaar.dob && <p style={styles.line}><b>DOB:</b> {documents.aadhaar.dob}</p>}
              {documents.aadhaar.gender && <p style={styles.line}><b>Gender:</b> {documents.aadhaar.gender}</p>}
            </div>
          )}

          {documents.license && (
            <div>
              <h4 style={{ margin: '0 0 8px', fontSize: 14, fontWeight: 600 }}>🚗 Driver's License</h4>
              {documents.license.number && <p style={styles.line}><b>License #:</b> <code>{documents.license.number}</code></p>}
              {documents.license.holder_name && <p style={styles.line}><b>Holder Name:</b> {documents.license.holder_name}</p>}
              {documents.license.valid_from && <p style={styles.line}><b>Valid From:</b> {documents.license.valid_from}</p>}
              {documents.license.valid_till && <p style={styles.line}><b>Valid Till:</b> {documents.license.valid_till}</p>}
            </div>
          )}

          {!documents.pan && !documents.aadhaar && !documents.license && (
            <p style={{ color: '#666', fontSize: 14 }}>No documents found in DigiLocker.</p>
          )}
        </div>
      )}

      <VendorReview vendorId={profile.id} />

      <div style={styles.card}>
        <h3 style={styles.h3}>Rating</h3>
        <p style={styles.line}>
          <b>Average:</b> {formatRating(rating.average)} ({rating.count} {rating.count === 1 ? 'rating' : 'ratings'})
        </p>
        {rating.recent_comments.length === 0 ? (
          <p style={{ color: '#666', fontSize: 14 }}>No comments yet.</p>
        ) : (
          rating.recent_comments.map((c, i) => (
            <p key={i} style={{ ...styles.line, fontSize: 14 }}>
              <b>{c.rating}★</b> {c.comment} <span style={{ color: '#999' }}>{formatDate(c.created_at)}</span>
            </p>
          ))
        )}
      </div>

      <div style={styles.card}>
        <h3 style={styles.h3}>Service categories</h3>
        {categories.length === 0 ? (
          <p style={{ color: '#666', fontSize: 14 }}>No categories set.</p>
        ) : (
          <p style={styles.line}>{categories.map((c) => c.name).join(', ')}</p>
        )}
      </div>

      <div style={styles.card}>
        <h3 style={styles.h3}>Pincodes</h3>
        {pincodes.length === 0 ? (
          <p style={{ color: '#666', fontSize: 14 }}>No pincodes set.</p>
        ) : (
          <div style={styles.scroll}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Pincode</th>
                  <th style={styles.th}>Area</th>
                  <th style={styles.th}>Active</th>
                </tr>
              </thead>
              <tbody>
                {pincodes.map((p) => (
                  <tr key={p.pincode}>
                    <td style={styles.td}>{p.pincode}</td>
                    <td style={styles.td}>{p.area_name || '-'}</td>
                    <td style={styles.td}>{p.is_active ? 'Yes' : 'No'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div style={styles.card}>
        <h3 style={styles.h3}>Last known location</h3>
        {location ? (
          <p style={styles.line}>
            {location.latitude}, {location.longitude}
            {location.accuracy !== null && ` (accuracy ${location.accuracy} m)`}
            {' '}at {formatDate(location.created_at)}
          </p>
        ) : (
          <p style={{ color: '#666', fontSize: 14 }}>No location recorded yet.</p>
        )}
      </div>

      <div style={styles.card}>
        <h3 style={styles.h3}>Past orders</h3>
        {orders.length === 0 ? (
          <p style={{ color: '#666', fontSize: 14 }}>No orders yet.</p>
        ) : (
          <div style={styles.scroll}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Order</th>
                  <th style={styles.th}>Date</th>
                  <th style={styles.th}>Services</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Total</th>
                  <th style={styles.th}>Before</th>
                  <th style={styles.th}>After</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.order_id}>
                    <td style={styles.td}><strong>{o.order_id}</strong></td>
                    <td style={styles.td}>{formatDate(o.created_at)}</td>
                    <td style={styles.td}>{o.services.length ? o.services.join(', ') : '-'}</td>
                    <td style={styles.td}>{o.order_status || '-'}</td>
                    <td style={styles.td}>{formatMoney(o.total_amount)}</td>
                    <td style={styles.td}><PhotoCell url={o.before_photo_url} label="Before photo" /></td>
                    <td style={styles.td}><PhotoCell url={o.after_photo_url} label="After photo" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  card: { background: '#fff', padding: 16, borderRadius: 8, marginBottom: 16 },
  h3: { margin: '0 0 8px', fontSize: 16 },
  line: { margin: '4px 0', fontSize: 14 },
  input: { width: '100%', padding: '8px 10px', border: '1px solid #ccc', borderRadius: 6, boxSizing: 'border-box' },
  scroll: { overflowX: 'auto', borderRadius: 8 },
  table: { width: '100%', borderCollapse: 'collapse', background: '#fff', borderRadius: 8, overflow: 'hidden' },
  th: { textAlign: 'left', padding: '10px 12px', background: '#fafafa', borderBottom: '1px solid #eee', fontSize: 13 },
  td: { padding: '9px 12px', borderBottom: '1px solid #f0f0f0', fontSize: 14 },
  small: { padding: '5px 10px', border: '1px solid #ccc', borderRadius: 5, background: '#fff', cursor: 'pointer', marginBottom: 12 },
  thumb: { width: 56, height: 56, objectFit: 'cover', borderRadius: 6, border: '1px solid #eee' },
};
