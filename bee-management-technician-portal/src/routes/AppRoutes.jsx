import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import AppLayout from '../components/layout/AppLayout';

// Pages
import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import MyJobs from '../pages/MyJobs';
import JobDetails from '../pages/JobDetails';
import StartWork from '../pages/StartWork';
import WorkUpdates from '../pages/WorkUpdates';
import PutOnHold from '../pages/PutOnHold';
import MessageSupervisor from '../pages/MessageSupervisor';
import CompleteJob from '../pages/CompleteJob';
import VerificationStatus from '../pages/VerificationStatus';
import Notifications from '../pages/Notifications';
import Profile from '../pages/Profile';
import JobHistory from '../pages/JobHistory';
import NotFound from '../pages/NotFound';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Route */}
      <Route path="/login" element={<Login />} />

      {/* Authenticated Technician Routes */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="jobs" element={<MyJobs />} />
        <Route path="jobs/:id" element={<JobDetails />} />
        <Route path="jobs/:id/start-work" element={<StartWork />} />
        <Route path="jobs/:id/work-updates" element={<WorkUpdates />} />
        <Route path="jobs/:id/hold" element={<PutOnHold />} />
        <Route path="jobs/:id/message-supervisor" element={<MessageSupervisor />} />
        <Route path="jobs/:id/complete" element={<CompleteJob />} />
        <Route path="jobs/:id/verification" element={<VerificationStatus />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="profile" element={<Profile />} />
        <Route path="history" element={<JobHistory />} />
      </Route>

      {/* 404 Route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
