import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { FileText, ShieldAlert, Lock, AlertCircle, PenTool, X } from 'lucide-react';
import axios from 'axios';

const SharedContract = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [contract, setContract] = useState(null);
  const [activeClauseIdx, setActiveClauseIdx] = useState(0);
  const [error, setError] = useState(null);

  const [showSign, setShowSign] = useState(false);
  const [signName, setSignName] = useState('');
  const [signError, setSignError] = useState('');

  useEffect(() => {
    fetchSharedContract();
  }, [token]);

  const fetchSharedContract = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/contracts/shared/${token}`);
      setContract(res.data.contract);
    } catch (err) {
      console.error('Failed to load shared contract', err);
      setError('Invalid or expired secure link.');
    }
  };

  const handleSign = async () => {
    setSignError('');
    if (!signName) {
      setSignError('Legal name is required.');
      return;
    }
    try {
      const res = await axios.post(`http://localhost:5000/api/contracts/${contract._id}/sign`, {
        name: signName
      });
      setContract(res.data.contract);
      setShowSign(false);
    } catch (err) {
      setSignError(err.response?.data?.message || 'Failed to sign.');
    }
  };

  if (error) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', fontFamily: 'Inter, sans-serif' }}>
        <ShieldAlert size={48} color="#EF4444" style={{ marginBottom: '16px' }} />
        <h2>Access Denied</h2>
        <p color="#64748B">{error}</p>
      </div>
    );
  }

  if (!contract) return <div style={{ padding: '40px', fontFamily: 'Inter, sans-serif' }}>Loading secure workspace...</div>;

  const activeClause = contract.clauses[activeClauseIdx];

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#F8FAFC', fontFamily: 'Inter, sans-serif' }}>
      
      {/* Left Sidebar - Clauses Navigator */}
      <div style={{ width: '280px', backgroundColor: '#0F1C3F', color: 'white', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <h2 style={{ margin: '0 0 4px 0', fontSize: '18px' }}>LexDraft Pro (View-Only)</h2>
          <p style={{ margin: 0, fontSize: '12px', color: '#94A3B8' }}>{contract.type}</p>
        </div>
        
        <div style={{ padding: '20px 0', flex: 1, overflowY: 'auto' }}>
          <div style={{ padding: '0 20px', marginBottom: '12px', fontSize: '12px', fontWeight: '600', color: '#94A3B8', textTransform: 'uppercase' }}>
            Mandatory Clauses
          </div>
          {contract.clauses.map((clause, idx) => (
            <div 
              key={idx}
              onClick={() => setActiveClauseIdx(idx)}
              style={{ padding: '12px 20px', cursor: 'pointer', backgroundColor: idx === activeClauseIdx ? 'rgba(59,130,246,0.1)' : 'transparent', borderLeft: idx === activeClauseIdx ? '3px solid #3B82F6' : '3px solid transparent', display: 'flex', alignItems: 'center', gap: '10px', transition: 'all 0.2s' }}
            >
              <FileText size={16} color={idx === activeClauseIdx ? '#3B82F6' : '#94A3B8'} />
              <div style={{ fontSize: '14px', fontWeight: idx === activeClauseIdx ? '600' : '400', color: idx === activeClauseIdx ? 'white' : '#CBD5E1' }}>
                {clause.title}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        
        {/* Top Header */}
        <div style={{ backgroundColor: 'white', padding: '20px 30px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '24px', color: '#0F1C3F' }}>{contract.title}</h1>
            <p style={{ margin: 0, fontSize: '14px', color: '#64748B' }}>External Collaborator View</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#F59E0B', backgroundColor: '#FEF3C7', padding: '6px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: '600' }}>
              <Lock size={14} /> Tools Locked
            </div>
            {contract.locked ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#10B981', backgroundColor: '#D1FAE5', padding: '6px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: '600' }}>
                <ShieldAlert size={14} /> Contract Executed
              </div>
            ) : (
              <button onClick={() => setShowSign(true)} style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: '#059669', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}>
                <PenTool size={16} /> Sign Document
              </button>
            )}
          </div>
        </div>

        {/* Editor Area */}
        <div style={{ flex: 1, padding: '30px', overflowY: 'auto' }}>
          
          {/* Active Clause Header */}
          <div style={{ backgroundColor: 'white', border: '1px solid #E2E8F0', borderBottom: 'none', borderRadius: '8px 8px 0 0', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', color: '#0F1C3F' }}>{activeClause.title}</h3>
              <p style={{ margin: 0, fontSize: '14px', color: '#64748B' }}>{activeClause.description}</p>
            </div>
          </div>

          {/* Read-Only ReactQuill */}
          <div style={{ backgroundColor: 'white', border: '1px solid #E2E8F0', borderRadius: '0 0 8px 8px', overflow: 'hidden' }}>
            <div style={{ padding: '16px', backgroundColor: '#FEF2F2', borderBottom: '1px solid #FCA5A5', color: '#DC2626', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
               <AlertCircle size={16} /> As an external collaborator, you only have permission to view this document.
            </div>
            <ReactQuill 
              theme="snow" 
              value={activeClause.content || ''} 
              readOnly={true}
              modules={{ toolbar: false }}
              style={{ height: '400px', backgroundColor: '#F8FAFC' }}
            />
          </div>

        </div>
      </div>

      {/* Signature Modal */}
      {showSign && (
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15,28,63,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '12px', width: '400px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, fontSize: '20px', color: '#0F1C3F', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <PenTool size={20} color="#059669" /> E-Signature
              </h3>
              <X size={20} color="#94A3B8" style={{ cursor: 'pointer' }} onClick={() => setShowSign(false)} />
            </div>
            
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>Full Legal Name</label>
              <input 
                type="text" 
                placeholder="Type your name to sign" 
                value={signName}
                onChange={e => setSignName(e.target.value)}
                style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #E2E8F0', fontSize: '14px', boxSizing: 'border-box' }}
              />
            </div>
            
            <div style={{ padding: '16px', backgroundColor: '#F8FAFC', borderRadius: '8px', fontSize: '12px', color: '#64748B', lineHeight: '1.5', marginBottom: '20px' }}>
              By clicking "Agree & Sign", you agree that the signature you provide is the legally binding equivalent of your handwritten signature. Your IP address and timestamp will be permanently recorded in the immutable audit trail.
            </div>

            {signError && <div style={{ color: '#DC2626', fontSize: '13px', marginBottom: '16px', textAlign: 'center' }}>{signError}</div>}

            <button 
              onClick={handleSign}
              style={{ width: '100%', padding: '12px', backgroundColor: '#059669', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '15px' }}
            >
              Agree & Sign Document
            </button>
          </div>
        </div>
      )}

      <style>{`
        /* Fix for react-quill taking full height */
        .ql-container { height: calc(100% - 42px) !important; font-size: 15px !important; font-family: 'Inter', sans-serif !important; }
        .ql-toolbar { display: none !important; }
        .ql-editor { padding: 20px !important; }
      `}</style>
    </div>
  );
};

export default SharedContract;
