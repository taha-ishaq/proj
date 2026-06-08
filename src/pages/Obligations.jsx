import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import axios from 'axios';
import { Calendar as CalendarIcon, List, Plus, Download, ArrowLeft, Clock, CheckCircle } from 'lucide-react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { format, differenceInDays, startOfDay, parseISO } from 'date-fns';

const Obligations = () => {
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [obligations, setObligations] = useState([]);
  const [view, setView] = useState('list'); // 'list' or 'calendar'
  const [showModal, setShowModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    party: '',
    dueDate: '',
    recurrence: 'None',
    type: 'Other'
  });

  useEffect(() => {
    fetchObligations();
  }, [token]);

  const fetchObligations = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/obligations', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setObligations(res.data.obligations);
    } catch (err) {
      console.error(err);
    }
  };

  const handleExportCSV = () => {
    window.open(`http://localhost:5000/api/obligations/export/csv?token=${token}`, '_blank');
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/obligations', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowModal(false);
      setFormData({ title: '', description: '', party: '', dueDate: '', recurrence: 'None', type: 'Other' });
      fetchObligations();
    } catch (err) {
      console.error(err);
    }
  };

  const markCompleted = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/obligations/${id}`, { status: 'Completed' }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchObligations();
    } catch (err) {
      console.error(err);
    }
  };

  // Date Logic for Coloring
  const getStatusStyle = (ob) => {
    if (ob.status === 'Completed') return { bg: '#F0FDF4', color: '#16A34A', text: 'Completed' };
    
    const today = startOfDay(new Date());
    const due = startOfDay(parseISO(ob.dueDate));
    const diff = differenceInDays(due, today);

    if (diff < 0) return { bg: '#FEF2F2', color: '#DC2626', text: 'Overdue' }; // Alert Red
    if (diff <= 7) return { bg: '#FFFBEB', color: '#D97706', text: `Due in ${diff} days` }; // Amber Caution
    return { bg: '#F8FAFC', color: '#334155', text: `Due in ${diff} days` };
  };

  // Calendar Helpers
  const getObligationsForDate = (date) => {
    return obligations.filter(ob => {
      const obDate = parseISO(ob.dueDate);
      return obDate.getFullYear() === date.getFullYear() &&
             obDate.getMonth() === date.getMonth() &&
             obDate.getDate() === date.getDate();
    });
  };

  const tileContent = ({ date, view }) => {
    if (view === 'month') {
      const dayObligations = getObligationsForDate(date);
      if (dayObligations.length > 0) {
        const hasOverdue = dayObligations.some(ob => getStatusStyle(ob).color === '#DC2626');
        const hasWarning = dayObligations.some(ob => getStatusStyle(ob).color === '#D97706');
        
        const dotColor = hasOverdue ? '#DC2626' : (hasWarning ? '#D97706' : '#1D4ED8');
        return <div style={{ height: '6px', width: '6px', backgroundColor: dotColor, borderRadius: '50%', margin: '2px auto 0' }} />;
      }
    }
    return null;
  };

  return (
    <div style={{ padding: '40px', fontFamily: 'Inter, sans-serif', maxWidth: '1200px', margin: '0 auto' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
        <div>
          <button 
            onClick={() => navigate('/dashboard')}
            style={{ background: 'none', border: 'none', color: '#64748B', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', padding: 0, marginBottom: '16px', fontSize: '14px', fontWeight: '500' }}
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </button>
          <h1 style={{ color: '#0F1C3F', margin: '0 0 8px 0' }}>Obligation Tracker</h1>
          <p style={{ color: '#64748B', margin: 0 }}>Manage post-execution deadlines and automated reminders.</p>
        </div>
        
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ display: 'flex', backgroundColor: '#F1F5F9', borderRadius: '6px', padding: '4px' }}>
            <button 
              onClick={() => setView('list')}
              style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: view === 'list' ? 'white' : 'transparent', color: view === 'list' ? '#0F1C3F' : '#64748B', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '600', boxShadow: view === 'list' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none' }}
            >
              <List size={16} /> List
            </button>
            <button 
              onClick={() => setView('calendar')}
              style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: view === 'calendar' ? 'white' : 'transparent', color: view === 'calendar' ? '#0F1C3F' : '#64748B', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '600', boxShadow: view === 'calendar' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none' }}
            >
              <CalendarIcon size={16} /> Calendar
            </button>
          </div>
          <button 
            onClick={handleExportCSV}
            style={{ padding: '10px 20px', display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'white', color: '#0F1C3F', border: '1px solid #E2E8F0', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}
          >
            <Download size={18} /> Export CSV
          </button>
          <button 
            onClick={() => setShowModal(true)}
            style={{ padding: '10px 20px', display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#1D4ED8', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}
          >
            <Plus size={18} /> Add Obligation
          </button>
        </div>
      </div>

      {/* Main Content */}
      {view === 'list' ? (
        <div style={{ backgroundColor: 'white', border: '1px solid #E2E8F0', borderRadius: '12px', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', textAlign: 'left', color: '#64748B', fontSize: '12px', textTransform: 'uppercase' }}>
                <th style={{ padding: '16px 24px' }}>Obligation</th>
                <th style={{ padding: '16px 24px' }}>Party</th>
                <th style={{ padding: '16px 24px' }}>Type</th>
                <th style={{ padding: '16px 24px' }}>Due Date</th>
                <th style={{ padding: '16px 24px' }}>Status</th>
                <th style={{ padding: '16px 24px' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {obligations.map(ob => {
                const style = getStatusStyle(ob);
                return (
                  <tr key={ob._id} style={{ borderBottom: '1px solid #E2E8F0' }}>
                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ fontWeight: '600', color: '#0F1C3F' }}>{ob.title}</div>
                      {ob.description && <div style={{ fontSize: '13px', color: '#64748B', marginTop: '4px' }}>{ob.description}</div>}
                    </td>
                    <td style={{ padding: '16px 24px', color: '#334155' }}>{ob.party}</td>
                    <td style={{ padding: '16px 24px', color: '#334155' }}>{ob.type}</td>
                    <td style={{ padding: '16px 24px', color: '#334155', fontWeight: '500' }}>{format(parseISO(ob.dueDate), 'MMM dd, yyyy')}</td>
                    <td style={{ padding: '16px 24px' }}>
                      <span style={{ backgroundColor: style.bg, color: style.color, padding: '6px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '700' }}>
                        {style.text}
                      </span>
                    </td>
                    <td style={{ padding: '16px 24px' }}>
                      {ob.status === 'Pending' ? (
                        <button 
                          onClick={() => markCompleted(ob._id)}
                          style={{ padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: '#F0FDF4', color: '#16A34A', border: '1px solid #BBF7D0', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}
                        >
                          <CheckCircle size={14} /> Mark Done
                        </button>
                      ) : (
                        <span style={{ color: '#94A3B8', fontSize: '13px' }}>Completed</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {obligations.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ padding: '40px', textAlign: 'center', color: '#64748B' }}>
                    No obligations found. Click "Add Obligation" to create one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
          {/* Calendar View */}
          <div style={{ backgroundColor: 'white', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '24px' }}>
            <Calendar 
              onChange={setSelectedDate} 
              value={selectedDate} 
              tileContent={tileContent}
              className="custom-calendar"
            />
          </div>
          
          {/* Selected Date Details */}
          <div style={{ backgroundColor: 'white', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '24px' }}>
            <h3 style={{ margin: '0 0 20px 0', color: '#0F1C3F' }}>
              Obligations for {format(selectedDate, 'MMM dd, yyyy')}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {getObligationsForDate(selectedDate).map(ob => {
                const style = getStatusStyle(ob);
                return (
                  <div key={ob._id} style={{ padding: '16px', border: `1px solid ${style.color}50`, borderLeft: `4px solid ${style.color}`, borderRadius: '6px', backgroundColor: style.bg }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ fontWeight: '700', color: '#0F1C3F' }}>{ob.title}</span>
                      <span style={{ fontSize: '12px', fontWeight: '700', color: style.color }}>{style.text}</span>
                    </div>
                    <div style={{ fontSize: '13px', color: '#334155', marginBottom: '4px' }}><strong>Party:</strong> {ob.party}</div>
                    <div style={{ fontSize: '13px', color: '#334155' }}><strong>Type:</strong> {ob.type}</div>
                  </div>
                );
              })}
              {getObligationsForDate(selectedDate).length === 0 && (
                <p style={{ color: '#64748B', fontSize: '14px', margin: 0 }}>No obligations due on this date.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 28, 63, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div style={{ backgroundColor: 'white', width: '500px', borderRadius: '12px', padding: '32px' }}>
            <h2 style={{ margin: '0 0 24px 0', color: '#0F1C3F' }}>Add Obligation</h2>
            <form onSubmit={handleCreate}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '600', color: '#334155' }}>Title</label>
                <input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} type="text" style={{ width: '100%', padding: '10px', border: '1px solid #CBD5E1', borderRadius: '6px' }} />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '600', color: '#334155' }}>Party Responsible</label>
                <input required value={formData.party} onChange={e => setFormData({...formData, party: e.target.value})} type="text" style={{ width: '100%', padding: '10px', border: '1px solid #CBD5E1', borderRadius: '6px' }} />
              </div>
              <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '600', color: '#334155' }}>Due Date</label>
                  <input required value={formData.dueDate} onChange={e => setFormData({...formData, dueDate: e.target.value})} type="date" style={{ width: '100%', padding: '10px', border: '1px solid #CBD5E1', borderRadius: '6px' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '600', color: '#334155' }}>Type</label>
                  <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} style={{ width: '100%', padding: '10px', border: '1px solid #CBD5E1', borderRadius: '6px' }}>
                    <option>Payment</option>
                    <option>Delivery</option>
                    <option>Reporting</option>
                    <option>Renewal</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '600', color: '#334155' }}>Recurrence</label>
                <select value={formData.recurrence} onChange={e => setFormData({...formData, recurrence: e.target.value})} style={{ width: '100%', padding: '10px', border: '1px solid #CBD5E1', borderRadius: '6px' }}>
                  <option>None</option>
                  <option>Weekly</option>
                  <option>Monthly</option>
                  <option>Annually</option>
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ padding: '10px 20px', backgroundColor: 'transparent', color: '#64748B', border: 'none', cursor: 'pointer', fontWeight: '600' }}>Cancel</button>
                <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#1D4ED8', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}>Save Obligation</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Calendar Styling */}
      <style>{`
        .custom-calendar {
          width: 100%;
          border: none !important;
          font-family: 'Inter', sans-serif;
        }
        .react-calendar__tile {
          padding: 1.5em 0.5em !important;
        }
        .react-calendar__tile--active {
          background: #1D4ED8 !important;
          color: white;
          border-radius: 6px;
        }
        .react-calendar__navigation button {
          font-weight: bold;
          font-size: 16px;
        }
      `}</style>
    </div>
  );
};

export default Obligations;
