import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './hooks/useAuth';
import AppShell from './layouts/AppShell';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Pricing from './pages/Pricing';
import Tools from './pages/Tools';
import MyTransactions from './pages/MyTransactions';
import CreditLogs from './pages/CreditLogs';
import AccountSettings from './pages/AccountSettings';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManagePackages from './pages/admin/ManagePackages';
import ManageFeatures from './pages/admin/ManageFeatures';
import AllTransactions from './pages/admin/AllTransactions';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route element={<AppShell />}>
            <Route index element={<Landing />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/tools" element={<Tools />} />
              <Route path="/transactions" element={<MyTransactions />} />
              <Route path="/credit-logs" element={<CreditLogs />} />
              <Route path="/account" element={<AccountSettings />} />
            </Route>
            <Route element={<ProtectedRoute adminOnly />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/packages" element={<ManagePackages />} />
              <Route path="/admin/features" element={<ManageFeatures />} />
              <Route path="/admin/transactions" element={<AllTransactions />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/pricing" replace />} />
        </Routes>
        <ToastContainer position="bottom-right" />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
