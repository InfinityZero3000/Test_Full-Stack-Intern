import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './hooks/useAuth';
import ProtectedRoute from './components/ProtectedRoute';
import { RouteSkeleton } from './components/Skeleton';

const AppShell = lazy(() => import('./layouts/AppShell'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Landing = lazy(() => import('./pages/Landing'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Pricing = lazy(() => import('./pages/Pricing'));
const Tools = lazy(() => import('./pages/Tools'));
const MyTransactions = lazy(() => import('./pages/MyTransactions'));
const CreditLogs = lazy(() => import('./pages/CreditLogs'));
const AccountSettings = lazy(() => import('./pages/AccountSettings'));
const Wallet = lazy(() => import('./pages/Wallet'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const ManagePackages = lazy(() => import('./pages/admin/ManagePackages'));
const ManageFeatures = lazy(() => import('./pages/admin/ManageFeatures'));
const AllTransactions = lazy(() => import('./pages/admin/AllTransactions'));

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<RouteSkeleton />}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route element={<AppShell />}>
              <Route index element={<Navigate to="/login" replace />} />
              <Route path="/landing" element={<Landing />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/tools" element={<Tools />} />
                <Route path="/transactions" element={<MyTransactions />} />
                <Route path="/credit-logs" element={<CreditLogs />} />
                <Route path="/wallet" element={<Wallet />} />
                <Route path="/account" element={<AccountSettings />} />
              </Route>
              <Route element={<ProtectedRoute adminOnly />}>
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/packages" element={<ManagePackages />} />
                <Route path="/admin/features" element={<ManageFeatures />} />
                <Route path="/admin/transactions" element={<AllTransactions />} />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </Suspense>
        <ToastContainer position="bottom-right" />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
