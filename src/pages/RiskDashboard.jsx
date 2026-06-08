import { useState, useEffect, useContext, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import axios from 'axios';
import { UploadCloud, FileText, Loader2, AlertCircle } from 'lucide-react';

const RiskDashboard = () => {
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchReports();
  }, [token]);

  const fetchReports = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/risk', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReports(res.data.reports);
    } catch (err) {
      console.error(err);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check size (50MB)
    if (file.size > 50 * 1024 * 1024) {
      setError('File size exceeds 50MB limit.');
      return;
    }

    const formData = new FormData();
    formData.append('contractFile', file);

    setLoading(true);
    setError(null);

    try {
      const res = await axios.post('http://localhost:5000/api/risk/scan', formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      // Navigate to the newly created report
      navigate(`/risk/${res.data.report._id}`);
    } catch (err) {
      console.error('Scan Failed', err);
      setError(err.response?.data?.message || 'An error occurred during scanning. Please try again.');
    } finally {
      setLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div style={{ padding: '40px', fontFamily: 'Inter, sans-serif', maxWidth: '1000px', margin: '0 auto', minHeight: '100vh', backgroundColor: '#F8FAFC' }}>
      <h1 style={{ color: '#0F1C3F', marginBottom: '8px' }}>Risk Review Engine</h1>
      <p style={{ color: '#64748B', marginBottom: '32px' }}>Upload a PDF or DOCX contract for instant AI-powered risk analysis.</p>

      {/* Upload Zone */}
      <div 
        style={{
          border: '2px dashed #CBD5E1',
          borderRadius: '12px',
          padding: '60px 40px',
          textAlign: 'center',
          backgroundColor: '#F8FAFC',
          marginBottom: '40px',
          cursor: loading ? 'not-allowed' : 'pointer',
          position: 'relative'
        }}
        onClick={() => !loading && fileInputRef.current?.click()}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileUpload} 
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          style={{ display: 'none' }} 
        />
        
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', color: '#1D4ED8' }}>
            <Loader2 size={48} className="spin" style={{ marginBottom: '16px' }} />
            <h3 style={{ margin: 0, fontSize: '18px' }}>Analyzing Contract...</h3>
            <p style={{ margin: '8px 0 0 0', color: '#64748B', fontSize: '14px' }}>This may take up to a minute depending on the file size.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', color: '#64748B' }}>
            <UploadCloud size={48} color="#94A3B8" style={{ marginBottom: '16px' }} />
            <h3 style={{ margin: 0, fontSize: '18px', color: '#0F1C3F' }}>Click to upload or drag and drop</h3>
            <p style={{ margin: '8px 0 0 0', fontSize: '14px' }}>PDF or DOCX (MAX. 50MB)</p>
          </div>
        )}
      </div>

      {error && (
        <div style={{ padding: '16px', backgroundColor: '#FEF2F2', border: '1px solid #F87171', borderRadius: '8px', color: '#B91C1C', marginBottom: '30px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {/* History */}
      <div>
        <h2 style={{ color: '#0F1C3F', marginBottom: '20px' }}>Recent Risk Reports</h2>
        {reports.length === 0 ? (
          <p style={{ color: '#64748B' }}>No reports found. Upload a contract to begin!</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {reports.map(report => (
              <div 
                key={report._id}
                onClick={() => navigate(`/risk/${report._id}`)}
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
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ padding: '10px', backgroundColor: '#F0F5FF', borderRadius: '8px', color: '#1D4ED8' }}>
                    <FileText size={20} />
                  </div>
                  <div>
                    <h4 style={{ margin: '0 0 4px 0', color: '#0F1C3F' }}>{report.fileName}</h4>
                    <p style={{ margin: 0, fontSize: '12px', color: '#64748B' }}>
                      {report.title} • {new Date(report.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '12px', color: '#64748B', display: 'block' }}>Risk Score</span>
                    <span style={{ 
                      fontSize: '16px', 
                      fontWeight: '700',
                      color: report.overallScore >= 80 ? '#10B981' : report.overallScore >= 50 ? '#F59E0B' : '#EF4444' 
                    }}>
                      {report.overallScore}/100
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        .spin { animation: spin 1.5s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

export default RiskDashboard;
