import { useState, useEffect, useContext, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { Save, FileText, Download, Bot, Check, X, Loader2, FileDown, Share2, History, PenTool, ShieldAlert, Lock } from 'lucide-react';
import axios from 'axios';

const DraftingEngine = () => {
  const { id } = useParams();
  const { token, user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [contract, setContract] = useState(null);
  const [activeClauseIdx, setActiveClauseIdx] = useState(0);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  
  // AI State
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState(null);

  // Collaboration & Signature State
  const [showShare, setShowShare] = useState(false);
  const [shareEmail, setShareEmail] = useState('');
  const [shareRole, setShareRole] = useState('Reviewer');
  
  const [showAudit, setShowAudit] = useState(false);
  const [auditLogs, setAuditLogs] = useState([]);

  const [showSign, setShowSign] = useState(false);
  const [signName, setSignName] = useState('');
  const [signError, setSignError] = useState('');

  useEffect(() => {
    fetchContract();
  }, [id, token]);

  const fetchContract = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/contracts/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setContract(res.data.contract);
    } catch (err) {
      console.error('Failed to load contract', err);
      navigate('/dashboard');
    }
  };

  // Debounced Auto-Save
  useEffect(() => {
    if (!contract || contract.locked) return;
    
    const timeoutId = setTimeout(() => {
      handleSave(false);
    }, 2000);

    return () => clearTimeout(timeoutId);
  }, [contract?.clauses, contract?.title, contract?.locked]);

  const handleSave = async (isNewVersion = false) => {
    if (!contract || contract.locked) return;
    setSaving(true);
    try {
      await axios.put(`http://localhost:5000/api/contracts/${id}`, {
        clauses: contract.clauses,
        title: contract.title,
        saveVersion: isNewVersion
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLastSaved(new Date());
    } catch (err) {
      console.error('Failed to save', err);
    } finally {
      setSaving(false);
    }
  };

  const handleEditorChange = (value) => {
    if (!contract || contract.locked) return;
    const updatedClauses = [...contract.clauses];
    updatedClauses[activeClauseIdx].content = value;
    setContract({ ...contract, clauses: updatedClauses });
  };

  const handleGenerateAI = async () => {
    if (!contract || contract.locked) return;
    setAiLoading(true);
    setAiSuggestion(null);
    try {
      const res = await axios.post(`http://localhost:5000/api/contracts/${id}/generate-clause`, {
        clauseTitle: contract.clauses[activeClauseIdx].title,
        contractType: contract.type
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAiSuggestion(res.data);
    } catch (err) {
      console.error('AI Generation Failed', err);
      alert('Failed to generate AI clause. Please check your API credits.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAcceptAI = () => {
    if (!aiSuggestion || !contract || contract.locked) return;
    const updatedClauses = [...contract.clauses];
    const currentContent = updatedClauses[activeClauseIdx].content || '';
    updatedClauses[activeClauseIdx].content = currentContent + (currentContent ? '<br/><br/>' : '') + aiSuggestion.content;
    
    setContract({ ...contract, clauses: updatedClauses });
    setAiSuggestion(null);
  };

  const exportDocument = (format) => {
    window.open(`http://localhost:5000/api/contracts/${id}/export/${format}?token=${token}`, '_blank');
  };

  // --- Collaboration Methods ---
  const handleShare = async () => {
    if(!shareEmail) return;
    try {
      const res = await axios.post(`http://localhost:5000/api/contracts/${id}/share`, {
        email: shareEmail, role: shareRole
      }, { headers: { Authorization: `Bearer ${token}` } });
      setContract({ ...contract, shareToken: res.data.shareToken, collaborators: res.data.collaborators });
      setShareEmail('');
      alert('Collaborator added successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to share.');
    }
  };

  const fetchAuditLogs = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/contracts/${id}/audit`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAuditLogs(res.data.logs);
      setShowAudit(true);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSign = async () => {
    setSignError('');
    if (!signName) {
      setSignError('Legal name is required.');
      return;
    }
    try {
      const res = await axios.post(`http://localhost:5000/api/contracts/${id}/sign`, {
        name: signName
      }, { headers: { Authorization: `Bearer ${token}` } });
      setContract(res.data.contract);
      setShowSign(false);
    } catch (err) {
      setSignError(err.response?.data?.message || 'Failed to sign.');
    }
  };

  const handleOverrideRisk = async () => {
    if (!window.confirm('Are you sure you want to override the High Risk block and allow execution?')) return;
    try {
      const res = await axios.post(`http://localhost:5000/api/contracts/${id}/override-risk`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setContract(res.data.contract);
    } catch (err) {
      alert('Override failed.');
    }
  };

  if (!contract) return <div style={{ padding: '40px' }}>Loading workspace...</div>;

  const activeClause = contract.clauses[activeClauseIdx];
  const isOwner = contract.user === user?._id;

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#F8FAFC', fontFamily: 'Inter, sans-serif' }}>
      
      {/* Left Sidebar - Clauses Navigator */}
      <div style={{ width: '280px', backgroundColor: '#0F1C3F', color: 'white', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>
          <h2 style={{ margin: '0 0 4px 0', fontSize: '18px' }}>← LexDraft Pro</h2>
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
              style={{
                padding: '12px 20px',
                cursor: 'pointer',
                backgroundColor: activeClauseIdx === idx ? 'rgba(29, 78, 216, 0.4)' : 'transparent',
                borderLeft: activeClauseIdx === idx ? '3px solid #3B82F6' : '3px solid transparent',
                color: activeClauseIdx === idx ? 'white' : '#CBD5E1',
                fontSize: '14px',
                transition: 'all 0.2s'
              }}
            >
              {idx + 1}. {clause.title}
            </div>
          ))}
        </div>
      </div>

      {/* Center - Rich Text Editor */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#FAFAF7', position: 'relative' }}>
        <div style={{ padding: '16px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E2E8F0', backgroundColor: 'white' }}>
          <div>
            {contract.locked ? (
              <h1 style={{ margin: '0 0 4px 0', fontSize: '20px', color: '#0F1C3F', display: 'flex', alignItems: 'center', gap: '8px' }}>
                {contract.title} <Lock size={16} color="#DC2626" />
              </h1>
            ) : (
              <input 
                value={contract.title}
                onChange={(e) => setContract({...contract, title: e.target.value})}
                style={{ margin: '0 0 4px 0', fontSize: '20px', color: '#0F1C3F', fontWeight: 'bold', border: 'none', background: 'transparent', outline: 'none', width: '400px', display: 'block' }}
                placeholder="Contract Title"
              />
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#64748B' }}>
              {contract.locked ? (
                <><Lock size={14} color="#DC2626"/> EXECUTED & LOCKED</>
              ) : saving ? (
                <><Loader2 size={14} className="spin" /> Auto-saving...</>
              ) : lastSaved ? (
                <><Check size={14} /> Saved {lastSaved.toLocaleTimeString()}</>
              ) : (
                <><Check size={14} /> All changes saved</>
              )}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={() => setShowShare(true)} style={{ padding: '8px 12px', display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: 'white', border: '1px solid #E2E8F0', borderRadius: '6px', cursor: 'pointer', fontWeight: '500' }}>
              <Share2 size={16} /> Share
            </button>
            <button onClick={fetchAuditLogs} style={{ padding: '8px 12px', display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: 'white', border: '1px solid #E2E8F0', borderRadius: '6px', cursor: 'pointer', fontWeight: '500' }}>
              <History size={16} /> Audit
            </button>
            {!contract.locked && (
              <>
                <button onClick={() => handleSave(true)} style={{ padding: '8px 12px', display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: 'white', border: '1px solid #E2E8F0', borderRadius: '6px', cursor: 'pointer', fontWeight: '500' }}>
                  <Save size={16} /> Save
                </button>
                <button onClick={() => setShowSign(true)} style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: '#059669', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}>
                  <PenTool size={16} /> Sign
                </button>
              </>
            )}
            <button onClick={() => exportDocument('pdf')} style={{ padding: '8px 12px', display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: '#1D4ED8', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '500' }}>
              <Download size={16} /> PDF
            </button>
          </div>
        </div>

        {contract.locked && (
          <div style={{ padding: '12px 30px', backgroundColor: '#FEF2F2', borderBottom: '1px solid #FECACA', color: '#991B1B', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '500' }}>
            <Lock size={16} /> This document has been permanently locked via e-signature. Further editing is disabled.
          </div>
        )}

        <div style={{ padding: '30px', flex: 1, overflowY: 'auto' }}>
          <div style={{ backgroundColor: 'white', borderRadius: '8px', border: '1px solid #E2E8F0', height: 'calc(100vh - 180px)', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC', borderTopLeftRadius: '8px', borderTopRightRadius: '8px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', color: '#0F1C3F' }}>
                {activeClauseIdx + 1}. {activeClause?.title}
              </h3>
            </div>
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <ReactQuill 
                theme="snow" 
                value={activeClause?.content || ''} 
                onChange={handleEditorChange}
                readOnly={contract.locked}
                style={{ height: '100%', border: 'none' }}
              />
            </div>
          </div>
        </div>

        {/* Modals Overlay */}
        {(showShare || showAudit || showSign) && (
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 50, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            
            {/* Share Modal */}
            {showShare && (
              <div style={{ width: '500px', backgroundColor: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h3 style={{ margin: 0, fontSize: '18px' }}>Collaboration & Sharing</h3>
                  <button onClick={() => setShowShare(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} color="#64748B"/></button>
                </div>
                
                <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                  <input type="email" placeholder="Email Address" value={shareEmail} onChange={e => setShareEmail(e.target.value)} style={{ flex: 1, padding: '10px', borderRadius: '6px', border: '1px solid #E2E8F0' }} />
                  <select value={shareRole} onChange={e => setShareRole(e.target.value)} style={{ padding: '10px', borderRadius: '6px', border: '1px solid #E2E8F0' }}>
                    <option value="Editor">Editor</option>
                    <option value="Reviewer">Reviewer</option>
                    <option value="Signatory">Signatory</option>
                    <option value="Observer">Observer</option>
                  </select>
                  <button onClick={handleShare} style={{ padding: '0 16px', backgroundColor: '#1D4ED8', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '500' }}>Add</button>
                </div>

                {contract.shareToken && (
                  <div style={{ padding: '12px', backgroundColor: '#F8FAFC', borderRadius: '6px', marginBottom: '20px', border: '1px solid #E2E8F0' }}>
                    <p style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#64748B', fontWeight: '600' }}>SECURE SHARE LINK</p>
                    <code style={{ fontSize: '12px', wordBreak: 'break-all', color: '#0F1C3F' }}>
                      http://localhost:3000/shared/{contract.shareToken}
                    </code>
                  </div>
                )}

                <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                  <p style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#64748B', fontWeight: '600' }}>COLLABORATORS</p>
                  {contract.collaborators?.map((c, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #E2E8F0' }}>
                      <span style={{ fontSize: '14px', color: '#0F1C3F' }}>{c.email}</span>
                      <span style={{ fontSize: '12px', padding: '2px 8px', backgroundColor: '#E2E8F0', borderRadius: '12px', color: '#475569' }}>{c.role}</span>
                    </div>
                  ))}
                  {(!contract.collaborators || contract.collaborators.length === 0) && (
                    <div style={{ fontSize: '13px', color: '#94A3B8' }}>No collaborators added yet.</div>
                  )}
                </div>
              </div>
            )}

            {/* Audit Modal */}
            {showAudit && (
              <div style={{ width: '600px', backgroundColor: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)', maxHeight: '80vh', display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h3 style={{ margin: 0, fontSize: '18px' }}>Immutable Audit Trail</h3>
                  <button onClick={() => setShowAudit(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} color="#64748B"/></button>
                </div>
                <div style={{ flex: 1, overflowY: 'auto' }}>
                  {auditLogs.map((log, i) => (
                    <div key={i} style={{ padding: '12px', borderLeft: '2px solid #E2E8F0', marginLeft: '10px', position: 'relative', marginBottom: '16px' }}>
                      <div style={{ position: 'absolute', width: '8px', height: '8px', backgroundColor: '#3B82F6', borderRadius: '50%', left: '-5px', top: '16px' }}></div>
                      <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '4px' }}>{new Date(log.createdAt).toLocaleString()}</div>
                      <div style={{ fontSize: '14px', color: '#0F1C3F', fontWeight: '600' }}>{log.action} - {log.userEmail}</div>
                      <div style={{ fontSize: '13px', color: '#475569', marginTop: '4px' }}>{log.details}</div>
                      <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '4px' }}>IP: {log.ipAddress}</div>
                    </div>
                  ))}
                  {auditLogs.length === 0 && <div style={{ padding: '20px', textAlign: 'center', color: '#94A3B8' }}>No audit logs found.</div>}
                </div>
              </div>
            )}

            {/* Sign Modal */}
            {showSign && (
              <div style={{ width: '500px', backgroundColor: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h3 style={{ margin: 0, fontSize: '18px' }}>E-Sign Document</h3>
                  <button onClick={() => setShowSign(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} color="#64748B"/></button>
                </div>

                {contract.unresolvedHighRisks > 0 && !contract.highRiskOverride ? (
                  <div style={{ padding: '16px', backgroundColor: '#FEF2F2', borderRadius: '8px', border: '1px solid #FECACA', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#991B1B', fontWeight: '600', marginBottom: '8px' }}>
                      <ShieldAlert size={18} /> High Risks Detected
                    </div>
                    <p style={{ margin: '0 0 16px 0', fontSize: '13px', color: '#7F1D1D', lineHeight: '1.5' }}>
                      There are unresolved High-Risk clauses identified in this document. Signature initiation is permanently blocked to prevent exposure.
                    </p>
                    {isOwner && (
                      <button onClick={handleOverrideRisk} style={{ padding: '8px 16px', backgroundColor: '#991B1B', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '500', fontSize: '13px', width: '100%' }}>
                        I Understand the Risks - Override Block
                      </button>
                    )}
                  </div>
                ) : (
                  <div>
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
                )}
              </div>
            )}
          </div>
        )}

      </div>

      {/* Right Sidebar - AI Assistant */}
      <div style={{ width: '320px', backgroundColor: 'white', borderLeft: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', filter: contract.locked ? 'grayscale(100%) opacity(0.5)' : 'none', pointerEvents: contract.locked ? 'none' : 'auto' }}>
        <div style={{ padding: '20px', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Bot color="#1D4ED8" />
          <h2 style={{ margin: 0, fontSize: '16px', color: '#0F1C3F' }}>AI Clause Assistant</h2>
        </div>

        <div style={{ padding: '20px', flex: 1, overflowY: 'auto', backgroundColor: '#F8FAFC' }}>
          <div style={{ marginBottom: '20px', fontSize: '14px', color: '#64748B' }}>
            Generate market-standard language for the <strong>{activeClause?.title}</strong> clause based on the {contract.type} template.
          </div>
          
          <button 
            onClick={handleGenerateAI}
            disabled={aiLoading || contract.locked}
            style={{ width: '100%', padding: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', backgroundColor: '#0F1C3F', color: 'white', border: 'none', borderRadius: '6px', cursor: aiLoading || contract.locked ? 'not-allowed' : 'pointer', fontWeight: '600' }}
          >
            {aiLoading ? <><Loader2 size={16} className="spin" /> Generating...</> : <><Bot size={16} /> Generate AI Draft</>}
          </button>

          {aiSuggestion && (
            <div style={{ marginTop: '24px', backgroundColor: 'white', borderRadius: '8px', border: '1px solid #E2E8F0', overflow: 'hidden' }}>
              <div style={{ padding: '12px 16px', backgroundColor: '#F0FDF4', borderBottom: '1px solid #E2E8F0', fontSize: '12px', fontWeight: '600', color: '#166534', display: 'flex', justifyContent: 'space-between' }}>
                <span>AI Suggestion Ready</span>
              </div>
              <div 
                style={{ padding: '16px', fontSize: '13px', color: '#334155', maxHeight: '300px', overflowY: 'auto', lineHeight: '1.6' }}
                dangerouslySetInnerHTML={{ __html: aiSuggestion.content }}
              />
              <div style={{ padding: '12px 16px', backgroundColor: '#F8FAFC', borderTop: '1px solid #E2E8F0', display: 'flex', gap: '10px' }}>
                <button 
                  onClick={handleAcceptAI}
                  style={{ flex: 1, padding: '8px', backgroundColor: '#10B981', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '4px', fontWeight: '500' }}
                >
                  <Check size={16} /> Accept
                </button>
                <button 
                  onClick={() => setAiSuggestion(null)}
                  style={{ flex: 1, padding: '8px', backgroundColor: 'white', color: '#64748B', border: '1px solid #E2E8F0', borderRadius: '4px', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '4px', fontWeight: '500' }}
                >
                  <X size={16} /> Reject
                </button>
              </div>
            </div>
          )}

          {aiSuggestion && (
            <div style={{ marginTop: '16px', fontSize: '11px', color: '#94A3B8', padding: '12px', backgroundColor: 'white', border: '1px solid #E2E8F0', borderRadius: '6px' }}>
              <strong>Disclaimer:</strong> {aiSuggestion.disclaimer}
            </div>
          )}
        </div>
      </div>
      
      <style>{`
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
        /* Fix for react-quill taking full height */
        .ql-container { height: calc(100% - 42px) !important; font-size: 15px !important; font-family: 'Inter', sans-serif !important; }
        .ql-toolbar { border-top: none !important; border-left: none !important; border-right: none !important; background-color: white; display: ${contract.locked ? 'none !important' : 'block'}; }
        .ql-editor { padding: 20px !important; }
      `}</style>
    </div>
  );
};

export default DraftingEngine;
