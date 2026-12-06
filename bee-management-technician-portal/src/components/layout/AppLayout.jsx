import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import MobileNavigation from './MobileNavigation';
import ConfirmationDialog from '../common/ConfirmationDialog';
import GatePassModal from '../gatePass/GatePassModal';
import Modal from '../common/Modal';
import SupervisorModal from '../common/SupervisorModal';
import { jobService } from '../../services/jobService';
import { gatePassService } from '../../services/gatePassService';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export default function AppLayout() {
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showGatePassModal, setShowGatePassModal] = useState(false);
  const [showSupervisorModal, setShowSupervisorModal] = useState(false);
  const [activeGatePass, setActiveGatePass] = useState(null);
  const [loadingGatePass, setLoadingGatePass] = useState(false);

  const { logout } = useAuth();
  const { isDark } = useTheme ? useTheme() : { isDark: false };
  const navigate = useNavigate();

  useEffect(() => {
    if (!showGatePassModal || activeGatePass) return;
    let cancelled = false;
    setLoadingGatePass(true);
    jobService.getAssignedWorks({})
      .then(async (jobs) => {
        const jobWithPass = (jobs || []).find((j) => j.gatePassId) || jobs?.[0];
        if (!jobWithPass) return null;
        if (jobWithPass.gatePassId) {
          const byId = await gatePassService.getGatePass(jobWithPass.gatePassId);
          if (byId) return byId;
        }
        return gatePassService.getGatePassByJobId(jobWithPass.id);
      })
      .then((pass) => {
        if (!cancelled && pass) setActiveGatePass(pass);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingGatePass(false);
      });
    return () => { cancelled = true; };
  }, [showGatePassModal, activeGatePass]);

  const handleConfirmLogout = () => {
    setShowLogoutConfirm(false);
    logout();
    navigate('/login');
  };

  return (
    <div className="layout-shell" style={{
      display: 'flex',
      minHeight: '100vh',
      backgroundColor: '#F5F9FF',
      color: '#0F172A',
      transition: 'background-color 0.2s ease',
      fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      {/* 1. Left Panel (Technician Navigation Sidebar) */}
      <Sidebar 
        onLogoutClick={() => setShowLogoutConfirm(true)}
        onGatePassClick={() => setShowGatePassModal(true)}
        onSupervisorClick={() => setShowSupervisorModal(true)}
      />

      {/* 2. Main Content Viewport */}
      <div className="app-main" style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
        minHeight: '100vh'
      }}>
        {/* Top Header Bar */}
        <Header onLogoutClick={() => setShowLogoutConfirm(true)} />

        {/* Content Outlet */}
        <main className="app-content" style={{
          flex: 1,
          padding: '24px 32px 40px 32px',
          maxWidth: '1680px',
          width: '100%',
          boxSizing: 'border-box'
        }}>
          <Outlet />
        </main>
      </div>

      <MobileNavigation />

      {/* Official Gate Pass Modal */}
      {activeGatePass ? (
        <GatePassModal
          isOpen={showGatePassModal}
          onClose={() => setShowGatePassModal(false)}
          passData={activeGatePass}
        />
      ) : (
        <Modal
          isOpen={showGatePassModal}
          onClose={() => setShowGatePassModal(false)}
          title="Official Property Service Entry Gate Pass"
          maxWidth="480px"
        >
          <div style={{ padding: '16px', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
            {loadingGatePass
              ? 'Loading active gate pass from server...'
              : 'No active gate pass is currently issued for your assigned jobs.'}
          </div>
        </Modal>
      )}

      {/* Supervisor Support Modal */}
      <SupervisorModal
        isOpen={showSupervisorModal}
        onClose={() => setShowSupervisorModal(false)}
      />

      {/* Sign Out Confirmation Modal */}
      <ConfirmationDialog
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={handleConfirmLogout}
        title="Sign Out"
        message="Are you sure you want to log out of your BEE Technician Portal session?"
        confirmLabel="Log out"
        isDanger={true}
      />
    </div>
  );
}
