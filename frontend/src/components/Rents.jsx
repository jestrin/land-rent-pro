import { useState, useEffect } from 'react';

const Rents = () => {
  const [rents, setRents] = useState([]);
  const [landowners, setLandowners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ landownerId: '', amount: '', period: '', date: '', status: 'Paid' });

  const [searchQuery, setSearchQuery] = useState('');
  const [landownerSearch, setLandownerSearch] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [rentsRes, ownersRes] = await Promise.all([
        fetch('http://localhost:5005/api/rents').catch(() => null),
        fetch('http://localhost:5005/api/landowners').catch(() => null)
      ]);

      if (rentsRes && rentsRes.ok) {
        setRents(await rentsRes.json());
      } else {
        setRents([]);
      }

      if (ownersRes && ownersRes.ok) {
        setLandowners(await ownersRes.json());
      } else {
        setLandowners([]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5005/api/rents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      }).catch(() => null);

      if (res && res.ok) {
        fetchData();
      } else {
        const newRent = { ...formData, id: Date.now().toString() };
        setRents([...rents, newRent]);
      }
      setIsModalOpen(false);
      setFormData({ landownerId: '', amount: '', period: '', date: '', status: 'Paid' });
      setLandownerSearch('');
    } catch (err) {
      console.error(err);
    }
  };

  const getLandownerName = (id) => {
    const owner = landowners.find(o => o.id === id);
    return owner ? owner.name : 'Unknown';
  };

  const getStatusBadge = (status) => {
    if (status === 'Paid') return <span className="badge badge-success">Paid</span>;
    if (status === 'Pending') return <span className="badge badge-warning">Pending</span>;
    if (status === 'Partial') return <span className="badge badge-primary" style={{ backgroundColor: 'rgba(59,130,246,0.1)', color: 'var(--accent-primary)', border: '1px solid rgba(59,130,246,0.2)' }}>Partial</span>;
    return <span className="badge" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>{status}</span>;
  };

  const getLandowner = (id) => {
    return landowners.find(o => o.id === id || o.agreementNumber?.toString() === id?.toString()) || {};
  };

  const filteredRents = rents.filter(rent => {
    const query = searchQuery.toLowerCase();
    const owner = getLandowner(rent.landownerId);
    const ownerName = (owner.name || '').toLowerCase();
    const agrNo = (owner.agreementNumber || '').toString().toLowerCase();
    return (
      ownerName.includes(query) ||
      agrNo.includes(query) ||
      (rent.period && rent.period.toLowerCase().includes(query)) ||
      (rent.amount && rent.amount.toString().includes(query))
    );
  });

  const filteredLandowners = landowners.filter(owner => {
    const query = landownerSearch.toLowerCase();
    return (
      (owner.name && owner.name.toLowerCase().includes(query)) ||
      (owner.agreementNumber && owner.agreementNumber.toString().toLowerCase().includes(query)) ||
      (owner.place && owner.place.toLowerCase().includes(query))
    );
  });

  if (loading) return <div className="glass" style={{ padding: '2rem', borderRadius: '1rem' }}>Loading Rents...</div>;

  return (
    <div className="glass" style={{ padding: '2rem', borderRadius: '1rem', minHeight: '80vh' }}>
      <div className="flex justify-between items-center mb-4">
        <h2>Rent Payments</h2>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          + Log Payment
        </button>
      </div>

      <div className="form-group" style={{ marginBottom: '2rem' }}>
        <input 
          type="text" 
          placeholder="Search logged payments by Landowner, Period, or Amount..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ maxWidth: '600px', fontSize: '1.1rem', padding: '1rem' }}
        />
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Landowner</th>
              <th>Period</th>
              <th>Date</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredRents.length === 0 ? (
              <tr><td colSpan="6" className="text-center">No rent payments match your search.</td></tr>
            ) : (
              filteredRents.map((rent) => (
                <tr key={rent.id}>
                  <td style={{ fontWeight: 500 }}>{getLandownerName(rent.landownerId)}</td>
                  <td>{rent.period}</td>
                  <td>{rent.date}</td>
                  <td>₹{rent.amount}</td>
                  <td>{getStatusBadge(rent.status)}</td>
                  <td>
                    <button className="btn" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', backgroundColor: 'rgba(255,255,255,0.1)', color: 'white' }}>View</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '600px', margin: 'auto' }}>
            <div className="modal-header">
              <h3>Log Rent Payment</h3>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleAdd}>
              <div className="form-group" style={{ backgroundColor: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '0.5rem' }}>
                <label>Select Landowner</label>
                <input 
                  type="text" 
                  placeholder="Search landowner name..." 
                  value={landownerSearch}
                  onChange={(e) => setLandownerSearch(e.target.value)}
                  style={{ marginBottom: '0.5rem' }}
                />
                <select required value={formData.landownerId} onChange={e => setFormData({...formData, landownerId: e.target.value})}>
                  <option value="">Select a Landowner</option>
                  {filteredLandowners.map(owner => (
                    <option key={owner.id + '-' + owner.agreementNumber} value={owner.agreementNumber}>{owner.name} ({owner.agreementNumber})</option>
                  ))}
                </select>
                {filteredLandowners.length === 0 && <small style={{ color: 'var(--accent-warning)', display: 'block', marginTop: '0.5rem' }}>No landowners found matching your search.</small>}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
                <div className="form-group">
                  <label>Period (e.g., Jan 2026)</label>
                  <input required type="text" value={formData.period} onChange={e => setFormData({...formData, period: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Date</label>
                  <input required type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label>Amount</label>
                  <input required type="number" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                    <option>Paid</option>
                    <option>Pending</option>
                    <option>Partial</option>
                  </select>
                </div>
              </div>
              <div className="mt-4 text-right">
                <button type="button" className="btn" style={{ marginRight: '1rem', backgroundColor: 'transparent', color: 'var(--text-muted)' }} onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Log Payment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Rents;
