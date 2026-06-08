import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Templates from './pages/Templates';
import DraftingEngine from './pages/DraftingEngine';
import RiskDashboard from './pages/RiskDashboard';
import RiskReport from './pages/RiskReport';
import Obligations from './pages/Obligations';
import SharedContract from './pages/SharedContract';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/shared/:token" element={<SharedContract />} />
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/templates" 
            element={
              <ProtectedRoute>
                <Templates />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/drafting/:id" 
            element={
              <ProtectedRoute>
                <DraftingEngine />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/risk" 
            element={
              <ProtectedRoute>
                <RiskDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/risk/:id" 
            element={
              <ProtectedRoute>
                <RiskReport />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/obligations" 
            element={
              <ProtectedRoute>
                <Obligations />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
