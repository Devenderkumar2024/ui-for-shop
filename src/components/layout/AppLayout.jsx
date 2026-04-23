import { useState } from 'react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from '@/components/layout/Sidebar';
import Topbar from '@/components/layout/Topbar';
import Footer from '@/components/layout/Footer';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import LoadingScreen from '@/components/ui/LoadingScreen';
import { useAuth, useToast } from '@/app/providers';
import { cn } from '@/lib/utils';

export default function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, logout, authLoading } = useAuth();
  const { pushToast } = useToast();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  if (authLoading) {
    return <LoadingScreen label="Preparing your admin workspace..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  const handleLogout = async () => {
    await logout();
    pushToast({
      title: 'Signed out successfully',
      description: 'Your Firebase session has been closed.',
      tone: 'success',
    });
    navigate('/login');
  };

  return (
    <div className="min-h-screen">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((current) => !current)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onLogout={() => setLogoutOpen(true)}
      />

      <div
        className={cn(
          'min-h-screen transition-all duration-300',
          collapsed ? 'lg:pl-[92px]' : 'lg:pl-[280px]',
        )}
      >
        <Topbar onOpenMobileSidebar={() => setMobileOpen(true)} />
        <main className="px-4 py-6 sm:px-6">
          <Outlet />
        </main>
        <Footer />
      </div>

      <ConfirmDialog
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        onConfirm={handleLogout}
        title="Sign out from this session?"
        description="This will return you to the login screen. Your UI data will stay in demo mode."
        confirmLabel="Sign out"
      />
    </div>
  );
}
