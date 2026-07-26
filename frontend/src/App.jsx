import { useState } from 'react';
import './index.css';
import Dashboard from './components/Dashboard';
import Landowners from './components/Landowners';
import Rents from './components/Rents';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <h1>LandRent Pro</h1>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <button 
            className={`nav-link ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
            style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left', fontSize: '1rem' }}
          >
            📊 Dashboard
          </button>
          <button 
            className={`nav-link ${activeTab === 'landowners' ? 'active' : ''}`}
            onClick={() => setActiveTab('landowners')}
            style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left', fontSize: '1rem' }}
          >
            👥 Landowners
          </button>
          <button 
            className={`nav-link ${activeTab === 'rents' ? 'active' : ''}`}
            onClick={() => setActiveTab('rents')}
            style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left', fontSize: '1rem' }}
          >
            💰 Rent Payments
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'landowners' && <Landowners />}
        {activeTab === 'rents' && <Rents />}
      </main>
    </div>
  );
}

export default App;
