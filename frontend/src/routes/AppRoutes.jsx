import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import ProtectedRoute from '../components/common/ProtectedRoute';

import LandingPage from '../pages/LandingPage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import DashboardPage from '../pages/DashboardPage';
import EmployeeListPage from '../pages/employees/EmployeeListPage';
import EmployeeProfilePage from '../pages/employees/EmployeeProfilePage';
import ReviewListPage from '../pages/reviews/ReviewListPage';
import ReviewFormPage from '../pages/reviews/ReviewFormPage';
import SkillCatalogPage from '../pages/skills/SkillCatalogPage';
import SkillMatrixPage from '../pages/skills/SkillMatrixPage';
import SkillGapAnalysisPage from '../pages/analytics/SkillGapAnalysisPage';
import AnalyticsDashboardPage from '../pages/analytics/AnalyticsDashboardPage';
import PromotionReadinessPage from '../pages/analytics/PromotionReadinessPage';
import AttritionRiskPage from '../pages/analytics/AttritionRiskPage';
import TrainingCatalogPage from '../pages/training/TrainingCatalogPage';
import DevelopmentPlanPage from '../pages/training/DevelopmentPlanPage';
import GoalListPage from '../pages/goals/GoalListPage';
import ProfileSettingsPage from '../pages/settings/ProfileSettingsPage';
import AdminControlPanel from '../pages/admin/AdminControlPanel';

import NotFoundPage from '../pages/NotFoundPage';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected routes — wrapped in MainLayout */}
      <Route
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        
        {/* Employee Management Routes (Admin & Manager) */}
        <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'MANAGER']} />}>
          <Route path="/employees" element={<EmployeeListPage />} />
          <Route path="/employees/:id" element={<EmployeeProfilePage />} />
          
          {/* Org Analytics Dashboard */}
          <Route path="/analytics/dashboard" element={<AnalyticsDashboardPage />} />
          <Route path="/analytics/promotions" element={<PromotionReadinessPage />} />
          <Route path="/analytics/attrition" element={<AttritionRiskPage />} />
        </Route>

        {/* Super Admin Only Routes */}
        <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
          <Route path="/admin/panel" element={<AdminControlPanel />} />
        </Route>

        {/* Performance Review Routes */}
        <Route path="/reviews" element={<ReviewListPage />} />
        <Route path="/reviews/:id" element={<ReviewFormPage />} />

        {/* Skills & Competency Routes */}
        <Route path="/skills/catalog" element={<SkillCatalogPage />} />
        <Route path="/skills/matrix" element={<SkillMatrixPage />} />

        {/* Analytics Routes */}
        <Route path="/analytics/skill-gaps" element={<SkillGapAnalysisPage />} />

        {/* Training & Development Routes */}
        <Route path="/training/catalog" element={<TrainingCatalogPage />} />
        <Route path="/training/my-plan" element={<DevelopmentPlanPage />} />

        {/* Goals Routes */}
        <Route path="/goals" element={<GoalListPage />} />

        {/* Profile Settings */}
        <Route path="/profile" element={<ProfileSettingsPage />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

export default AppRoutes;
