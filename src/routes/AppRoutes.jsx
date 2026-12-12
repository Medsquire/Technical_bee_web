import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import AppLayout from '../components/layout/AppLayout';

// Pages
import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import MyWorks from '../pages/MyWorks';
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
        <Route path="Works" element={<MyWorks />} />
        <Route path="Works/:id" element={<JobDetails />} />
        <Route path="Works/:id/*" element={<JobDetails />} />
        <Route path="history" element={<JobHistory />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      {/* 404 Route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
