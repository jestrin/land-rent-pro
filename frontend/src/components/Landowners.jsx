import { useState, useEffect } from 'react';

const Landowners = () => {
  const [landowners, setLandowners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedOwner, setSelectedOwner] = useState(null);
  
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  const initialFormState = {
    agreementNumber: '', name: '', houseName: '', place: '', mobileNumber: '', panNumber: '', surveyNumbers: '',
    startingDate: '', endingDate: '', totalRate: '', amountPerYear: '', securityAmount: '',
    rent1Amount: '', rent1Date: '', rent1Bank: '',
    rent2Amount: '', rent2Date: '', rent2Bank: '',
    rent3Amount: '', rent3Date: '', rent3Bank: '',
    totalAmountPaid: '', status: 'Not Paid'
  };

  const [formData, setFormData] = useState(initialFormState);

  useEffect(() => {
    fetchLandowners();
  }, []);

  const fetchLandowners = async () => {
    try {
      const res = await fetch('http://localhost:5005/api/landowners').catch(() => null);
      if (res && res.ok) {
        const data = await res.json();
        setLandowners(data);
      } else {
        // Mock fallback
        setLandowners([
          { 
            id: '1', agreementNumber: 'AGR-001', name: 'John Doe', houseName: 'Doe Villa', place: 'North Plot', 
            mobileNumber: '9876543210', panNumber: 'ABCDE1234F', surveyNumbers: '112/A, 112/B',
            startingDate: '2026-01-01', endingDate: '2029-07-01', totalRate: '15000', amountPerYear: '5000', securityAmount: '2000',
            rent1Amount: '5000', rent1Date: '2026-01-05', rent1Bank: 'HDFC', 
            rent2Amount: '', rent2Date: '', rent2Bank: '', 
            rent3Amount: '', rent3Date: '', rent3Bank: '', 
            totalAmountPaid: '5000', status: 'Partial'
          }
        ]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartDateChange = (e) => {
    const start = e.target.value;
    let end = '';
    if (start) {
      const startDate = new Date(start);
      // Add 3 years and 6 months
      startDate.setFullYear(startDate.getFullYear() + 3);
      startDate.setMonth(startDate.getMonth() + 6);
      end = startDate.toISOString().split('T')[0];
    }
    setFormData({ ...formData, startingDate: start, endingDate: end });
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5005/api/landowners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      }).catch(() => null);
      
      if (res && res.ok) {
        fetchLandowners();
      } else {
        const newLandowner = { ...formData, id: Date.now().toString() };
        setLandowners([...landowners, newLandowner]);
      }
      setIsModalOpen(false);
      setFormData(initialFormState);
    } catch (err) {
      console.error(err);
    }
  };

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

  if (loading) return <div className="glass" style={{ padding: '2rem', borderRadius: '1rem' }}>Loading Agreements...</div>;

  return (
    <div className="glass" style={{ padding: '2rem', borderRadius: '1rem', minHeight: '80vh' }}>
      <div className="flex justify-between items-center mb-4">
        <h2>Lease Agreements & Landowners</h2>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          + Add New Agreement
        </button>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Agr. No</th>
              <th>Name</th>
              <th>Place</th>
              <th>Term</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {landowners.length === 0 ? (
              <tr><td colSpan="6" className="text-center">No agreements found</td></tr>
            ) : (
              landowners.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((owner, index) => (
                <tr key={owner.id + '-' + index}>
                  <td><span className="badge" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>{owner.agreementNumber}</span></td>
                  <td style={{ fontWeight: 500 }}>{owner.name}</td>
                  <td>{owner.place}</td>
                  <td>{owner.startingDate} to {owner.endingDate}</td>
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

      {/* Pagination Controls */}
      {landowners.length > 0 && (
        <div className="flex justify-between items-center mt-4" style={{ padding: '1rem 0' }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, landowners.length)} of {landowners.length} entries
          </div>
          <div className="flex gap-4">
            <button 
              className="btn" 
              style={{ padding: '0.5rem 1rem', backgroundColor: 'rgba(255,255,255,0.05)', color: currentPage === 1 ? 'gray' : 'white', cursor: currentPage === 1 ? 'not-allowed' : 'pointer' }}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              Previous
            </button>
            <span style={{ padding: '0.5rem', fontWeight: 'bold' }}>Page {currentPage} of {Math.ceil(landowners.length / itemsPerPage)}</span>
            <button 
              className="btn" 
              style={{ padding: '0.5rem 1rem', backgroundColor: 'rgba(255,255,255,0.05)', color: currentPage === Math.ceil(landowners.length / itemsPerPage) ? 'gray' : 'white', cursor: currentPage === Math.ceil(landowners.length / itemsPerPage) ? 'not-allowed' : 'pointer' }}
              onClick={() => setCurrentPage(p => Math.min(Math.ceil(landowners.length / itemsPerPage), p + 1))}
              disabled={currentPage === Math.ceil(landowners.length / itemsPerPage)}
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* ADD MODAL */}
      {isModalOpen && (
        <div className="modal-overlay" style={{ overflowY: 'auto', padding: '2rem 0' }}>
          <div className="modal-content" style={{ maxWidth: '900px', margin: 'auto' }}>
            <div className="modal-header">
              <h3>Create New Agreement</h3>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleAdd}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                
                {/* Contact & Identity Info */}
                <div>
                  <h4 style={{ color: 'var(--accent-primary)', marginBottom: '1rem' }}>Contact & Identity</h4>
                  <div className="form-group"><label>Agreement Number</label><input required type="text" value={formData.agreementNumber} onChange={e => setFormData({...formData, agreementNumber: e.target.value})} /></div>
                  <div className="form-group"><label>Name</label><input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} /></div>
                  <div className="form-group"><label>House Name</label><input type="text" value={formData.houseName} onChange={e => setFormData({...formData, houseName: e.target.value})} /></div>
                  <div className="form-group"><label>Place</label><input required type="text" value={formData.place} onChange={e => setFormData({...formData, place: e.target.value})} /></div>
                  <div className="form-group"><label>Mobile Number</label><input required type="text" value={formData.mobileNumber} onChange={e => setFormData({...formData, mobileNumber: e.target.value})} /></div>
                  <div className="form-group"><label>PAN Number</label><input type="text" value={formData.panNumber} onChange={e => setFormData({...formData, panNumber: e.target.value})} /></div>
                </div>

                {/* Property & Terms */}
                <div>
                  <h4 style={{ color: 'var(--accent-secondary)', marginBottom: '1rem' }}>Property & Terms</h4>
                  <div className="form-group"><label>Survey Numbers</label><input type="text" value={formData.surveyNumbers} onChange={e => setFormData({...formData, surveyNumbers: e.target.value})} /></div>
                  <div className="form-group"><label>Starting Date</label><input required type="date" value={formData.startingDate} onChange={handleStartDateChange} /></div>
                  <div className="form-group"><label>Ending Date (Auto-calc 3.5 yrs)</label><input required type="date" value={formData.endingDate} onChange={e => setFormData({...formData, endingDate: e.target.value})} /></div>
                  <div className="form-group"><label>Total Rate</label><input required type="number" value={formData.totalRate} onChange={e => setFormData({...formData, totalRate: e.target.value})} /></div>
                  <div className="form-group"><label>Amount Per Year</label><input type="number" value={formData.amountPerYear} onChange={e => setFormData({...formData, amountPerYear: e.target.value})} /></div>
                  <div className="form-group"><label>Security Amount</label><input type="number" value={formData.securityAmount} onChange={e => setFormData({...formData, securityAmount: e.target.value})} /></div>
                </div>
              </div>

              <hr style={{ borderColor: 'var(--border-color)', margin: '2rem 0' }} />

              {/* Payment Details */}
              <h4 style={{ color: 'var(--accent-success)', marginBottom: '1rem' }}>Payment Details</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                <div style={{ padding: '1rem', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '0.5rem' }}>
                  <h5>Rent 1</h5>
                  <div className="form-group mt-4"><label>Amount</label><input type="number" value={formData.rent1Amount} onChange={e => setFormData({...formData, rent1Amount: e.target.value})} /></div>
                  <div className="form-group"><label>Date</label><input type="date" value={formData.rent1Date} onChange={e => setFormData({...formData, rent1Date: e.target.value})} /></div>
                  <div className="form-group"><label>Bank</label><input type="text" value={formData.rent1Bank} onChange={e => setFormData({...formData, rent1Bank: e.target.value})} /></div>
                </div>
                <div style={{ padding: '1rem', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '0.5rem' }}>
                  <h5>Rent 2</h5>
                  <div className="form-group mt-4"><label>Amount</label><input type="number" value={formData.rent2Amount} onChange={e => setFormData({...formData, rent2Amount: e.target.value})} /></div>
                  <div className="form-group"><label>Date</label><input type="date" value={formData.rent2Date} onChange={e => setFormData({...formData, rent2Date: e.target.value})} /></div>
                  <div className="form-group"><label>Bank</label><input type="text" value={formData.rent2Bank} onChange={e => setFormData({...formData, rent2Bank: e.target.value})} /></div>
                </div>
                <div style={{ padding: '1rem', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '0.5rem' }}>
                  <h5>Rent 3</h5>
                  <div className="form-group mt-4"><label>Amount</label><input type="number" value={formData.rent3Amount} onChange={e => setFormData({...formData, rent3Amount: e.target.value})} /></div>
                  <div className="form-group"><label>Date</label><input type="date" value={formData.rent3Date} onChange={e => setFormData({...formData, rent3Date: e.target.value})} /></div>
                  <div className="form-group"><label>Bank</label><input type="text" value={formData.rent3Bank} onChange={e => setFormData({...formData, rent3Bank: e.target.value})} /></div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '2rem' }}>
                <div className="form-group"><label>Total Amount Paid</label><input type="number" value={formData.totalAmountPaid} onChange={e => setFormData({...formData, totalAmountPaid: e.target.value})} /></div>
                <div className="form-group">
                  <label>Overall Status</label>
                  <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                    <option>Not Paid</option>
                    <option>Paid</option>
                    <option>Partial</option>
                  </select>
                </div>
              </div>

              <div className="mt-4 text-right" style={{ paddingTop: '1rem' }}>
                <button type="button" className="btn" style={{ marginRight: '1rem', backgroundColor: 'transparent', color: 'var(--text-muted)' }} onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Agreement</button>
              </div>
            </form>
          </div>
        </div>
      )}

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

export default Landowners;
