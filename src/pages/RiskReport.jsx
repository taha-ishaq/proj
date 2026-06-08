import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import axios from 'axios';
import { ArrowLeft, Download, ShieldAlert, AlertTriangle, Info, Users, FileText } from 'lucide-react';

const RiskReport = () => {
  const { id } = useParams();
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [report, setReport] = useState(null);

  useEffect(() => {
    fetchReport();
  }, [id, token]);

  const fetchReport = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/risk/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReport(res.data.report);
    } catch (err) {
      console.error(err);
      navigate('/risk'); // fallback
    }
  };

  const exportPDF = () => {
    window.open(`http://localhost:5000/api/risk/${id}/export?token=${token}`, '_blank');
  };

  if (!report) return <div style={{ padding: '40px' }}>Loading report...</div>;

  const getSeverityStyle = (severity) => {
    switch (severity) {
      case 'High': return { bg: '#FEF2F2', border: '#F87171', text: '#B91C1C', icon: <ShieldAlert size={20} color="#DC2626" /> };
      case 'Medium': return { bg: '#FFFBEB', border: '#FCD34D', text: '#B45309', icon: <AlertTriangle size={20} color="#D97706" /> };
      case 'Low': return { bg: '#F0FDF4', border: '#6EE7B7', text: '#047857', icon: <Info size={20} color="#059669" /> };
      default: return { bg: '#F8FAFC', border: '#E2E8F0', text: '#334155', icon: <Info size={20} /> };
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return '#10B981'; // Green
    if (score >= 50) return '#F59E0B'; // Orange
    return '#EF4444'; // Red
  };

  return (
    <div style={{ padding: '40px', fontFamily: 'Inter, sans-serif', maxWidth: '1000px', margin: '0 auto' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
        <div>
          <button 
            onClick={() => navigate('/risk')}
            style={{ background: 'none', border: 'none', color: '#64748B', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', padding: 0, marginBottom: '16px', fontSize: '14px', fontWeight: '500' }}
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </button>
          <h1 style={{ color: '#0F1C3F', margin: '0 0 8px 0' }}>Risk Analysis Report</h1>
          <p style={{ color: '#64748B', margin: 0 }}>Scanned on {new Date(report.createdAt).toLocaleDateString()}</p>
        </div>
        
        <button 
          onClick={exportPDF}
          style={{ padding: '10px 20px', display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#1D4ED8', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}
        >
          <Download size={18} /> Export PDF Report
        </button>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginBottom: '40px' }}>
        
        {/* Score Card */}
        <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontSize: '14px', color: '#64748B', fontWeight: '600', textTransform: 'uppercase', marginBottom: '16px' }}>Overall Risk Score</span>
          <div style={{ position: 'relative', width: '120px', height: '120px', borderRadius: '50%', border: `8px solid ${getScoreColor(report.overallScore)}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontSize: '32px', fontWeight: '800', color: '#0F1C3F' }}>{report.overallScore}</span>
            <span style={{ position: 'absolute', bottom: '25px', fontSize: '12px', color: '#64748B' }}>/100</span>
          </div>
        </div>

        {/* Details Card */}
        <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #E2E8F0', gridColumn: 'span 2' }}>
          <h3 style={{ margin: '0 0 20px 0', color: '#0F1C3F' }}>Contract Overview</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748B', marginBottom: '4px', fontSize: '14px' }}>
                <FileText size={16} /> Contract Title
              </div>
              <div style={{ fontWeight: '600', color: '#0F1C3F' }}>{report.title}</div>
            </div>
            
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748B', marginBottom: '4px', fontSize: '14px' }}>
                <FileText size={16} /> File Name
              </div>
              <div style={{ fontWeight: '600', color: '#0F1C3F' }}>{report.fileName}</div>
            </div>

            <div style={{ gridColumn: 'span 2' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748B', marginBottom: '4px', fontSize: '14px' }}>
                <Users size={16} /> Identified Parties
              </div>
              <div style={{ fontWeight: '600', color: '#0F1C3F' }}>
                {report.parties?.length > 0 ? report.parties.join('  •  ') : 'None identified'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Risks List */}
      <div>
        <h2 style={{ color: '#0F1C3F', marginBottom: '20px' }}>Clause-by-Clause Breakdown ({report.totalClauses} Total Clauses)</h2>
        
        {report.risks?.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', backgroundColor: '#F0FDF4', border: '1px solid #6EE7B7', borderRadius: '8px', color: '#047857' }}>
            <h3 style={{ margin: '0 0 8px 0' }}>No Material Risks Found!</h3>
            <p style={{ margin: 0 }}>This contract appears to be standard and well-balanced.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {report.risks.map((risk, idx) => {
              const style = getSeverityStyle(risk.severity);
              return (
                <div key={idx} style={{ backgroundColor: style.bg, border: `1px solid ${style.border}`, borderRadius: '8px', overflow: 'hidden' }}>
                  
                  {/* Risk Header */}
                  <div style={{ padding: '16px 20px', borderBottom: `1px solid ${style.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.5)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      {style.icon}
                      <span style={{ fontWeight: '700', color: style.text, fontSize: '16px' }}>{risk.category}</span>
                    </div>
                    <span style={{ padding: '4px 12px', backgroundColor: 'white', borderRadius: '20px', fontSize: '12px', fontWeight: '700', color: style.text, border: `1px solid ${style.border}` }}>
                      {risk.severity} Severity
                    </span>
                  </div>

                  {/* Risk Content */}
                  <div style={{ padding: '20px' }}>
                    <div style={{ marginBottom: '20px' }}>
                      <span style={{ fontSize: '12px', fontWeight: '700', color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Original Clause Text</span>
                      <p style={{ margin: '8px 0 0 0', color: '#334155', fontSize: '14px', lineHeight: '1.6', backgroundColor: 'white', padding: '16px', borderRadius: '6px', border: '1px solid #E2E8F0', fontStyle: 'italic' }}>
                        "{risk.originalText}"
                      </p>
                    </div>

                    <div>
                      <span style={{ fontSize: '12px', fontWeight: '700', color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>AI Suggested Revision</span>
                      <p style={{ margin: '8px 0 0 0', color: '#0F1C3F', fontSize: '15px', lineHeight: '1.6', fontWeight: '500' }}>
                        {risk.suggestion}
                      </p>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>

      <div style={{ marginTop: '40px', padding: '20px', textAlign: 'center', fontSize: '12px', color: '#94A3B8', borderTop: '1px solid #E2E8F0' }}>
        <strong>DISCLAIMER:</strong> AI-generated content must be reviewed by qualified legal counsel before execution or reliance.
      </div>
    </div>
  );
};

export default RiskReport;
