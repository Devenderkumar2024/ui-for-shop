import { Suspense, lazy } from 'react';
import { Navigate, createBrowserRouter } from 'react-router-dom';
import ProtectedRoute from '@/app/ProtectedRoute';
import AppLayout from '@/components/layout/AppLayout';

const LoginPage = lazy(() => import('@/pages/LoginPage'));
const DashboardPage = lazy(() => import('@/pages/DashboardPage'));
const ProductsPage = lazy(() => import('@/pages/ProductsPage'));
const CategoriesPage = lazy(() => import('@/pages/CategoriesPage'));
const SalesPage = lazy(() => import('@/pages/SalesPage'));
const RechargePage = lazy(() => import('@/pages/RechargePage'));
const InternetPackagesPage = lazy(() => import('@/pages/InternetPackagesPage'));
const RepairsPage = lazy(() => import('@/pages/RepairsPage'));
const MoneyTransferPage = lazy(() => import('@/pages/MoneyTransferPage'));
const ExpensesPage = lazy(() => import('@/pages/ExpensesPage'));
const CustomersPage = lazy(() => import('@/pages/CustomersPage'));
const SuppliersPage = lazy(() => import('@/pages/SuppliersPage'));
const ReportsPage = lazy(() => import('@/pages/ReportsPage'));
const UsersPage = lazy(() => import('@/pages/UsersPage'));
const SettingsPage = lazy(() => import('@/pages/SettingsPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

function RouteLoader() {
  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div className="animate-pulse rounded-3xl bg-ink-200/70 p-8 dark:bg-ink-800/80" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-36 animate-pulse rounded-3xl bg-ink-200/70 dark:bg-ink-800/80"
          />
        ))}
      </div>
    </div>
  );
}

const withSuspense = (element) => <Suspense fallback={<RouteLoader />}>{element}</Suspense>;

export const router = createBrowserRouter([
  {
    path: '/login',
    element: withSuspense(<LoginPage />),
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/',
        element: <AppLayout />,
        children: [
          { index: true, element: <Navigate to="/dashboard" replace /> },
          { path: 'dashboard', element: withSuspense(<DashboardPage />) },
          { path: 'products', element: withSuspense(<ProductsPage />) },
          { path: 'categories', element: withSuspense(<CategoriesPage />) },
          { path: 'sales', element: withSuspense(<SalesPage />) },
          { path: 'recharge', element: withSuspense(<RechargePage />) },
          { path: 'internet-packages', element: withSuspense(<InternetPackagesPage />) },
          { path: 'repairs', element: withSuspense(<RepairsPage />) },
          { path: 'money-transfer', element: withSuspense(<MoneyTransferPage />) },
          { path: 'expenses', element: withSuspense(<ExpensesPage />) },
          { path: 'customers', element: withSuspense(<CustomersPage />) },
          { path: 'suppliers', element: withSuspense(<SuppliersPage />) },
          { path: 'reports', element: withSuspense(<ReportsPage />) },
          { path: 'users', element: withSuspense(<UsersPage />) },
          { path: 'settings', element: withSuspense(<SettingsPage />) },
          { path: '*', element: withSuspense(<NotFoundPage />) },
        ],
      },
    ],
  },
]);
