import { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { FileText, ChevronRight, PlusCircle } from 'lucide-react';
import axios from 'axios';

const Templates = () => {
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [contracts, setContracts] = useState([]);

  const contractTypes = [
    { type: 'NDA', desc: 'Non-Disclosure Agreement for confidential info' },
    { type: 'MSA', desc: 'Master Service Agreement for B2B services' },
    { type: 'Software Licensing', desc: 'License software to clients' },
    { type: 'Employment Contract', desc: 'Standard terms for new hires' },
    { type: 'Vendor/Supplier Agreement', desc: 'Procurement and delivery terms' },
    { type: 'Shareholder Agreement', desc: 'Equity terms and voting rights' }
  ];

  useEffect(() => {
    fetchContracts();
  }, [token]);

  const fetchContracts = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/contracts', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setContracts(res.data.contracts);
    } catch (err) {
      console.error(err);
    }
  };

  const [error, setError] = useState(null);

  const handleCreateDraft = async (type) => {
    setLoading(true);
    setError(null);
    const activeToken = localStorage.getItem('token') || token;
    console.log("Token before request:", activeToken);
    try {
      const res = await axios.post('http://localhost:5000/api/contracts', {
        title: `Untitled ${type}`,
        type
      }, {
        headers: { Authorization: `Bearer ${activeToken}` }
      });
      navigate(`/drafting/${res.data.contract._id}`);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || err.message || 'Failed to create contract');
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '40px', fontFamily: 'Inter, sans-serif', maxWidth: '1000px', margin: '0 auto', minHeight: '100vh', backgroundColor: '#F8FAFC' }}>
      <h1 style={{ color: '#0F1C3F', marginBottom: '8px' }}>Contract Templates</h1>
      <p style={{ color: '#64748B', marginBottom: '32px' }}>Select a template to start drafting a new contract.</p>
      
      {error && (
        <div style={{ backgroundColor: '#FEE2E2', color: '#DC2626', padding: '16px', borderRadius: '8px', marginBottom: '24px', fontWeight: '500' }}>
          Error: {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
        {contractTypes.map((item, idx) => (
          <div 
            key={idx}
            onClick={() => !loading && handleCreateDraft(item.type)}
            style={{
              padding: '24px',
              backgroundColor: 'white',
              borderRadius: '12px',
              border: '1px solid #E2E8F0',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
            }}
            onMouseOver={(e) => e.currentTarget.style.borderColor = '#1D4ED8'}
            onMouseOut={(e) => e.currentTarget.style.borderColor = '#E2E8F0'}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                <div style={{ padding: '10px', backgroundColor: '#F0F5FF', borderRadius: '8px', color: '#1D4ED8' }}>
                  <FileText size={24} />
                </div>
                <h3 style={{ margin: 0, color: '#0F1C3F', fontSize: '18px' }}>{item.type}</h3>
              </div>
              <p style={{ margin: 0, color: '#64748B', fontSize: '14px', lineHeight: '1.5' }}>
                {item.desc}
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', color: '#1D4ED8', fontSize: '14px', fontWeight: '500', marginTop: '20px' }}>
              Start Drafting <ChevronRight size={16} style={{ marginLeft: '4px' }} />
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: '48px' }}>
        <h2 style={{ color: '#0F1C3F', marginBottom: '20px' }}>Recent Drafts</h2>
        {contracts.length === 0 ? (
          <p style={{ color: '#64748B' }}>No drafts found. Create one above!</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {contracts.map(contract => (
              <div 
                key={contract._id}
                onClick={() => navigate(`/drafting/${contract._id}`)}
                style={{
                  padding: '16px 24px',
                  backgroundColor: 'white',
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <h4 style={{ margin: '0 0 4px 0', color: '#0F1C3F' }}>{contract.title}</h4>
                  <p style={{ margin: 0, fontSize: '12px', color: '#64748B' }}>
                    {contract.type} • Last updated {new Date(contract.updatedAt).toLocaleDateString()}
                  </p>
                </div>
                <span style={{ 
                  padding: '4px 12px', 
                  borderRadius: '12px', 
                  fontSize: '12px', 
                  backgroundColor: contract.status === 'Final' ? '#DEF7EC' : '#FEF3C7',
                  color: contract.status === 'Final' ? '#03543F' : '#92400E'
                }}>
                  {contract.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Templates;
