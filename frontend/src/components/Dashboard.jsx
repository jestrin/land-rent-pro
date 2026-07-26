import { useState, useEffect } from 'react';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalLandowners: 0,
    totalRentPaid: 0,
    totalPending: 0
  });
  const [landowners, setLandowners] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedOwner, setSelectedOwner] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const res = await fetch('http://localhost:5005/api/landowners').catch(() => null);
      if (res && res.ok) {
        const data = await res.json();
        setLandowners(data);
        
        const totalPaid = data.reduce((sum, owner) => sum + (parseFloat(owner.totalAmountPaid) || 0), 0);
        const totalPending = data.reduce((sum, owner) => {
           if (owner.status !== 'Paid') {
              const rate = parseFloat(owner.totalRate) || 0;
              const paid = parseFloat(owner.totalAmountPaid) || 0;
              return sum + Math.max(0, rate - paid);
           }
           return sum;
        }, 0);

        setStats({
          totalLandowners: data.length,
          totalRentPaid: totalPaid,
          totalPending: totalPending
        });
      } else {
        setLandowners([]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredLandlords = landowners.filter(owner => {
    const query = searchQuery.toLowerCase();
    return (
      (owner.name && owner.name.toLowerCase().includes(query)) ||
      (owner.agreementNumber && owner.agreementNumber.toLowerCase().includes(query)) ||
      (owner.place && owner.place.toLowerCase().includes(query)) ||
      (owner.mobileNumber && owner.mobileNumber.toLowerCase().includes(query))
    );
  });

  const openViewModal = (owner) => {
    setSelectedOwner(owner);
    setViewModalOpen(true);
    setTimeout(() => {
      const modalOverlay = document.querySelector('.modal-overlay');
      if (modalOverlay) modalOverlay.scrollTo({ top: 0, behavior: 'smooth' });
      const mainContent = document.querySelector('.main-content');
      if (mainContent) mainContent.scrollTo({ top: 0, behavior: 'smooth' });
    }, 10);
  };

  const getStatusBadge = (status, endingDate) => {
    if (endingDate) {
      const end = new Date(endingDate);
      const now = new Date();
      if (now > end) {
        return <span className="badge badge-danger">Expired</span>;
      }
    }
    if (status === 'Paid') return <span className="badge badge-success">Paid</span>;
    if (status === 'Partial') return <span className="badge badge-warning">Partial</span>;
    return <span className="badge" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>Not Paid</span>;
  };

  if (loading) return <div className="glass" style={{ padding: '2rem', borderRadius: '1rem' }}>Loading Dashboard...</div>;

  return (
    <div className="glass" style={{ padding: '2rem', borderRadius: '1rem', minHeight: '80vh' }}>
      <h2>Dashboard Overview</h2>
      
      <div className="card-grid">
        <div className="stat-card glass" style={{ borderLeft: '4px solid var(--accent-primary)' }}>
          <span className="title">Total Landowners</span>
          <span className="value">{stats.totalLandowners}</span>
        </div>
        
        <div className="stat-card glass" style={{ borderLeft: '4px solid var(--accent-success)' }}>
          <span className="title">Total Rent Paid</span>
          <span className="value" style={{ color: 'var(--accent-success)' }}>
            ₹{stats.totalRentPaid.toLocaleString()}
          </span>
        </div>
        
        <div className="stat-card glass" style={{ borderLeft: '4px solid var(--accent-warning)' }}>
          <span className="title">Pending Rents (Est.)</span>
          <span className="value" style={{ color: 'var(--accent-warning)' }}>
            ₹{stats.totalPending.toLocaleString()}
          </span>
        </div>
      </div>

      <div style={{ marginTop: '3rem' }}>
        <div className="flex justify-between items-center mb-4">
          <h3>Search Landlords</h3>
        </div>
        
        <div className="form-group">
          <input 
            type="text" 
            placeholder="Search by Name, Agreement No, Place, or Mobile Number..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ maxWidth: '600px', fontSize: '1.1rem', padding: '1rem' }}
          />
        </div>

        {searchQuery && (
          <div className="table-container" style={{ marginTop: '1rem' }}>
            <table>
              <thead>
                <tr>
                  <th>Agr. No</th>
                  <th>Name</th>
                  <th>Place</th>
                  <th>Mobile</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredLandlords.length === 0 ? (
                  <tr><td colSpan="6" className="text-center">No landlords match your search.</td></tr>
                ) : (
                  filteredLandlords.map((owner, index) => (
                    <tr key={owner.id + '-' + index}>
                      <td><span className="badge" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>{owner.agreementNumber}</span></td>
                      <td style={{ fontWeight: 500 }}>{owner.name}</td>
                      <td>{owner.place}</td>
                      <td>{owner.mobileNumber}</td>
                      <td>{getStatusBadge(owner.status, owner.endingDate)}</td>
                      <td>
                        <button className="btn" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', backgroundColor: 'rgba(59,130,246,0.2)', color: 'var(--accent-primary)' }} onClick={() => openViewModal(owner)}>View Details</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

      </div>

      {/* VIEW MODAL */}
      {viewModalOpen && selectedOwner && (
        <div className="modal-overlay" style={{ overflowY: 'auto', padding: '2rem 0' }}>
          <div className="modal-content" style={{ maxWidth: '900px', margin: 'auto' }}>
            <div className="modal-header">
              <h3>Agreement Details: {selectedOwner.agreementNumber} {getStatusBadge(selectedOwner.status, selectedOwner.endingDate)}</h3>
              <button className="modal-close" onClick={() => setViewModalOpen(false)}>&times;</button>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
              <div>
                <h4 style={{ color: 'var(--accent-primary)', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>Landlord & Property</h4>
                <p><strong>Name:</strong> {selectedOwner.name}</p>
                <p><strong>House Name:</strong> {selectedOwner.houseName}</p>
                <p><strong>Place:</strong> {selectedOwner.place}</p>
                <p><strong>Mobile:</strong> {selectedOwner.mobileNumber}</p>
                <p><strong>PAN:</strong> {selectedOwner.panNumber || 'N/A'}</p>
                <p><strong>Survey Numbers:</strong> {selectedOwner.surveyNumbers || 'N/A'}</p>
              </div>
              
              <div>
                <h4 style={{ color: 'var(--accent-secondary)', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>Terms</h4>
                <p><strong>Starting Date:</strong> {selectedOwner.startingDate}</p>
                <p><strong>Ending Date:</strong> {selectedOwner.endingDate}</p>
                <p><strong>Total Rate:</strong> ₹{selectedOwner.totalRate}</p>
                <p><strong>Amount Per Year:</strong> ₹{selectedOwner.amountPerYear}</p>
                <p><strong>Security Amount:</strong> ₹{selectedOwner.securityAmount || 0}</p>
              </div>
            </div>

            <h4 style={{ color: 'var(--accent-success)', marginTop: '2rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>Payment Status</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div className="glass" style={{ padding: '1rem', borderRadius: '0.5rem' }}>
                <div style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--accent-primary)' }}>Rent 1</div>
                <p style={{ margin: '0 0 0.25rem 0', fontSize: '0.875rem' }}><strong>Amount:</strong> ₹{selectedOwner.rent1Amount || 0}</p>
                <p style={{ margin: '0 0 0.25rem 0', fontSize: '0.875rem' }}><strong>Date:</strong> {selectedOwner.rent1Date || 'N/A'}</p>
                <p style={{ margin: '0', fontSize: '0.875rem' }}><strong>Bank:</strong> {selectedOwner.rent1Bank || 'N/A'}</p>
              </div>
              <div className="glass" style={{ padding: '1rem', borderRadius: '0.5rem' }}>
                <div style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--accent-secondary)' }}>Rent 2</div>
                <p style={{ margin: '0 0 0.25rem 0', fontSize: '0.875rem' }}><strong>Amount:</strong> ₹{selectedOwner.rent2Amount || 0}</p>
                <p style={{ margin: '0 0 0.25rem 0', fontSize: '0.875rem' }}><strong>Date:</strong> {selectedOwner.rent2Date || 'N/A'}</p>
                <p style={{ margin: '0', fontSize: '0.875rem' }}><strong>Bank:</strong> {selectedOwner.rent2Bank || 'N/A'}</p>
              </div>
              <div className="glass" style={{ padding: '1rem', borderRadius: '0.5rem' }}>
                <div style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--accent-success)' }}>Rent 3</div>
                <p style={{ margin: '0 0 0.25rem 0', fontSize: '0.875rem' }}><strong>Amount:</strong> ₹{selectedOwner.rent3Amount || 0}</p>
                <p style={{ margin: '0 0 0.25rem 0', fontSize: '0.875rem' }}><strong>Date:</strong> {selectedOwner.rent3Date || 'N/A'}</p>
                <p style={{ margin: '0', fontSize: '0.875rem' }}><strong>Bank:</strong> {selectedOwner.rent3Bank || 'N/A'}</p>
              </div>
            </div>

            <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '0.5rem' }}>
              <p><strong>Total Amount Paid Overall:</strong> ₹{selectedOwner.totalAmountPaid}</p>
            </div>

            <div className="mt-4 text-right">
              <button className="btn btn-primary" onClick={() => setViewModalOpen(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
