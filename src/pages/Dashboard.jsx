import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { FileText, ShieldAlert, Calendar, LogOut, ChevronRight, FileSignature, ArrowRight } from 'lucide-react';
import axios from 'axios';

const Dashboard = () => {
  const { user, logout, token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [recentContracts, setRecentContracts] = useState([]);

  useEffect(() => {
    // Fetch recent contracts
    const fetchContracts = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/contracts', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setRecentContracts(res.data.contracts.slice(0, 3)); // Top 3
      } catch (err) {
        console.error(err);
      }
    };
    if (token) fetchContracts();
  }, [token]);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F8FAFC', fontFamily: 'Inter, sans-serif' }}>
      {/* Top Navigation */}
      <nav style={{ backgroundColor: '#0F1C3F', color: 'white', padding: '16px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <FileSignature size={28} color="#3B82F6" />
          <h1 style={{ margin: 0, fontSize: '22px', fontWeight: '700', letterSpacing: '-0.5px' }}>LexDraft Pro</h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {user?.profileImage && (
              <img 
                src={user.profileImage} 
                alt="Profile" 
                style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(255,255,255,0.2)' }} 
              />
            )}
            <div style={{ fontSize: '14px', fontWeight: '500', color: '#CBD5E1' }}>{user?.email}</div>
          </div>
          <button 
            onClick={logout}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', color: 'white', padding: '8px 16px', borderRadius: '20px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', transition: 'all 0.2s' }}
            onMouseOver={e => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)'}
            onMouseOut={e => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <LogOut size={14} /> Logout
          </button>
        </div>
      </nav>

      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
        
        {/* Welcome Hero */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
          <div>
            <h2 style={{ fontSize: '32px', color: '#0F1C3F', margin: '0 0 8px 0', fontWeight: '800', letterSpacing: '-1px' }}>
              Welcome back, {user?.name?.split(' ')[0]}
            </h2>
            <p style={{ margin: 0, color: '#64748B', fontSize: '16px' }}>What would you like to work on today?</p>
          </div>
          <div style={{ padding: '8px 16px', backgroundColor: '#E0E7FF', color: '#1D4ED8', borderRadius: '20px', fontSize: '14px', fontWeight: '600', border: '1px solid #BFDBFE' }}>
            {user?.userType}
          </div>
        </div>

        {/* Action Modules Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', marginBottom: '40px' }}>
          
          {/* Drafting Card */}
          <div 
            onClick={() => navigate('/templates')}
            style={{ backgroundColor: 'white', padding: '32px', borderRadius: '16px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.05)', cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s', border: '1px solid #E2E8F0', position: 'relative', overflow: 'hidden' }}
            onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 20px 25px -5px rgba(0,0,0,0.1)'; }}
            onMouseOut={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0,0,0,0.05)'; }}
          >
            <div style={{ position: 'absolute', top: '-20px', right: '-20px', opacity: 0.05 }}><FileText size={150} /></div>
            <div style={{ width: '48px', height: '48px', backgroundColor: '#EFF6FF', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
              <FileText size={24} color="#1D4ED8" />
            </div>
            <h3 style={{ margin: '0 0 12px 0', fontSize: '20px', color: '#0F1C3F', fontWeight: '700' }}>Draft Contract</h3>
            <p style={{ margin: '0 0 24px 0', color: '#64748B', fontSize: '14px', lineHeight: '1.5' }}>Generate AI-powered market-standard contracts from verified templates.</p>
            <div style={{ display: 'flex', alignItems: 'center', color: '#1D4ED8', fontSize: '14px', fontWeight: '600', gap: '4px' }}>
              Start Drafting <ArrowRight size={16} />
            </div>
          </div>

          {/* Risk Review Card */}
          <div 
            onClick={() => navigate('/risk')}
            style={{ backgroundColor: 'white', padding: '32px', borderRadius: '16px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.05)', cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s', border: '1px solid #E2E8F0', position: 'relative', overflow: 'hidden' }}
            onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 20px 25px -5px rgba(0,0,0,0.1)'; }}
            onMouseOut={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0,0,0,0.05)'; }}
          >
            <div style={{ position: 'absolute', top: '-20px', right: '-20px', opacity: 0.05 }}><ShieldAlert size={150} /></div>
            <div style={{ width: '48px', height: '48px', backgroundColor: '#FEF2F2', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
              <ShieldAlert size={24} color="#DC2626" />
            </div>
            <h3 style={{ margin: '0 0 12px 0', fontSize: '20px', color: '#0F1C3F', fontWeight: '700' }}>Risk Review</h3>
            <p style={{ margin: '0 0 24px 0', color: '#64748B', fontSize: '14px', lineHeight: '1.5' }}>Upload a PDF/DOCX to instantly detect and score hidden legal liabilities.</p>
            <div style={{ display: 'flex', alignItems: 'center', color: '#DC2626', fontSize: '14px', fontWeight: '600', gap: '4px' }}>
              Analyze Document <ArrowRight size={16} />
            </div>
          </div>

          {/* Obligations Card */}
          <div 
            onClick={() => navigate('/obligations')}
            style={{ backgroundColor: 'white', padding: '32px', borderRadius: '16px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.05)', cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s', border: '1px solid #E2E8F0', position: 'relative', overflow: 'hidden' }}
            onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 20px 25px -5px rgba(0,0,0,0.1)'; }}
            onMouseOut={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0,0,0,0.05)'; }}
          >
            <div style={{ position: 'absolute', top: '-20px', right: '-20px', opacity: 0.05 }}><Calendar size={150} /></div>
            <div style={{ width: '48px', height: '48px', backgroundColor: '#F0FDF4', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
              <Calendar size={24} color="#16A34A" />
            </div>
            <h3 style={{ margin: '0 0 12px 0', fontSize: '20px', color: '#0F1C3F', fontWeight: '700' }}>Obligation Tracker</h3>
            <p style={{ margin: '0 0 24px 0', color: '#64748B', fontSize: '14px', lineHeight: '1.5' }}>Manage post-execution deadlines and automated email reminders.</p>
            <div style={{ display: 'flex', alignItems: 'center', color: '#16A34A', fontSize: '14px', fontWeight: '600', gap: '4px' }}>
              View Tracker <ArrowRight size={16} />
            </div>
          </div>

        </div>

        {/* Recent Work Section */}
        <div>
          <h3 style={{ fontSize: '20px', color: '#0F1C3F', marginBottom: '20px', fontWeight: '700' }}>Recent Contracts</h3>
          <div style={{ backgroundColor: 'white', borderRadius: '12px', border: '1px solid #E2E8F0', overflow: 'hidden' }}>
            {recentContracts.length > 0 ? recentContracts.map((contract, i) => (
              <div 
                key={contract._id} 
                onClick={() => navigate(`/drafting/${contract._id}`)}
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between', 
                  padding: '20px 24px', 
                  borderBottom: i === recentContracts.length - 1 ? 'none' : '1px solid #E2E8F0',
                  cursor: 'pointer',
                  transition: 'background-color 0.2s'
                }}
                onMouseOver={e => e.currentTarget.style.backgroundColor = '#F8FAFC'}
                onMouseOut={e => e.currentTarget.style.backgroundColor = 'white'}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ width: '40px', height: '40px', backgroundColor: '#F1F5F9', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FileText size={20} color="#64748B" />
                  </div>
                  <div>
                    <div style={{ fontWeight: '600', color: '#0F1C3F', fontSize: '15px', marginBottom: '4px' }}>{contract.title}</div>
                    <div style={{ fontSize: '12px', color: '#94A3B8' }}>{contract.type} • Last modified {new Date(contract.updatedAt).toLocaleDateString()}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  {contract.locked ? (
                    <span style={{ fontSize: '12px', padding: '4px 10px', backgroundColor: '#FEF2F2', color: '#DC2626', borderRadius: '12px', fontWeight: '600' }}>Executed</span>
                  ) : (
                    <span style={{ fontSize: '12px', padding: '4px 10px', backgroundColor: '#F1F5F9', color: '#475569', borderRadius: '12px', fontWeight: '600' }}>Draft</span>
                  )}
                  <ChevronRight size={20} color="#CBD5E1" />
                </div>
              </div>
            )) : (
              <div style={{ padding: '40px', textAlign: 'center', color: '#64748B', fontSize: '14px' }}>
                No recent contracts found. Start drafting to see them here!
              </div>
            )}
          </div>
        </div>

      </main>
    </div>
  );
};

export default Dashboard;
