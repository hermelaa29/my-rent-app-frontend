import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import LoginPage from '../pages/LoginPage';
import DashboardPage from '../pages/DashboardPage';
import TenantsListPage from '../pages/TenantsListPage';
import TenantDetailPage from '../pages/TenantDetailPage';
import TenantCreatePage from '../pages/TenantCreatePage';
import PaymentsPage from '../pages/PaymentsPage';
import ContractPaymentsPage from '../pages/ContractPaymentsPage';
import PropertiesListPage from '../pages/PropertiesListPage';
import PropertyCreatePage from '../pages/PropertyCreatePage';
import PropertyEditPage from '../pages/PropertyEditPage';
import ContractCreatePage from '../pages/ContractCreatePage';
import ContractsPage from '../pages/ContractsPage';
import ContractDetailPage from '../pages/ContractDetailPage';
import NotificationsPage from '../pages/NotificationsPage';
import MyContractPage from '../pages/MyContractPage';
import TenantActivatePage from '../pages/TenantActivatePage';
import TenantSetPasswordPage from '../pages/TenantSetPasswordPage';
import SignupPage from '../pages/SignupPage';
import TenantSignupPage from '../pages/TenantSignupPage';
import PaymentSuccessPage from '../pages/PaymentSuccessPage';

import NotFoundPage from '../pages/NotFoundPage';
import ProtectedRoute from './ProtectedRoute';

const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/tenant/signup" element={<TenantSignupPage />} />

      <Route path="/tenant/activate/:token" element={<TenantActivatePage />} />
      <Route path="/tenant/set-password" element={<TenantSetPasswordPage />} />

      
      {/* Protected Shared Routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="payments" element={<PaymentsPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          
          {/* LESSOR Only Routes */}
          <Route element={<ProtectedRoute allowedRoles={['LESSOR']} />}>
            <Route path="tenants" element={<TenantsListPage />} />
            <Route path="tenants/new" element={<TenantCreatePage />} />
            <Route path="tenants/:id" element={<TenantDetailPage />} />
            <Route path="properties" element={<PropertiesListPage />} />
            <Route path="properties/new" element={<PropertyCreatePage />} />
            <Route path="properties/:id/edit" element={<PropertyEditPage />} />
            <Route path="contracts" element={<ContractsPage />} />
            <Route path="contracts/new" element={<ContractCreatePage />} />
            <Route path="contracts/:id" element={<ContractDetailPage />} />
            <Route path="contracts/:id/payments" element={<ContractPaymentsPage />} />
          </Route>

          {/* LESSEE Only Routes */}
          <Route element={<ProtectedRoute allowedRoles={['LESSEE']} />}>
            <Route path="my-contract" element={<MyContractPage />} />
            <Route path="payments/success" element={<PaymentSuccessPage />} />
          </Route>

        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

export default AppRoutes;
