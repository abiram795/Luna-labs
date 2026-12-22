/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { PlatformProvider } from './context/PlatformContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { LabsPage } from './pages/LabsPage';
import { SolutionsPage } from './pages/SolutionsPage';
import { OpenSourcePage } from './pages/OpenSourcePage';
import { ResearchPage } from './pages/ResearchPage';
import { AchievementsPage } from './pages/AchievementsPage';
import { TechStackPage } from './pages/TechStackPage';
import { CommunityPage } from './pages/CommunityPage';
import { JournalPage } from './pages/JournalPage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { AboutContactPage } from './pages/AboutContactPage';
import { ContactPage } from './pages/ContactPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

function PublicShell({ children }: { children: React.ReactNode }) {
  return <Layout>{children}</Layout>;
}

export default function App() {
  return (
    <PlatformProvider>
      <BrowserRouter>
        <Routes>
          {/* 9 Public Routes + 2 Dynamic Detail Routes */}
          <Route
            path="/"
            element={
              <PublicShell>
                <HomePage />
              </PublicShell>
            }
          />
          <Route
            path="/projects"
            element={
              <PublicShell>
                <ProductsPage />
              </PublicShell>
            }
          />
          <Route
            path="/projects/:slug"
            element={
              <PublicShell>
                <ProjectDetailPage />
              </PublicShell>
            }
          />
          <Route
            path="/products"
            element={
              <PublicShell>
                <ProductsPage />
              </PublicShell>
            }
          />
          <Route
            path="/products/:slug"
            element={
              <PublicShell>
                <ProjectDetailPage />
              </PublicShell>
            }
          />
          <Route
            path="/labs"
            element={
              <PublicShell>
                <LabsPage />
              </PublicShell>
            }
          />
          <Route
            path="/solutions"
            element={
              <PublicShell>
                <SolutionsPage />
              </PublicShell>
            }
          />
          <Route
            path="/open-source"
            element={
              <PublicShell>
                <OpenSourcePage />
              </PublicShell>
            }
          />
          <Route
            path="/research"
            element={
              <PublicShell>
                <ResearchPage />
              </PublicShell>
            }
          />
          <Route
            path="/tech-stack"
            element={
              <PublicShell>
                <TechStackPage />
              </PublicShell>
            }
          />
          <Route
            path="/achievements"
            element={
              <PublicShell>
                <AchievementsPage />
              </PublicShell>
            }
          />
          <Route
            path="/community"
            element={
              <PublicShell>
                <CommunityPage />
              </PublicShell>
            }
          />
          <Route
            path="/contact"
            element={
              <PublicShell>
                <ContactPage />
              </PublicShell>
            }
          />
          <Route
            path="/journal"
            element={
              <PublicShell>
                <JournalPage />
              </PublicShell>
            }
          />
          <Route
            path="/journal/:slug"
            element={
              <PublicShell>
                <ArticleDetailPage />
              </PublicShell>
            }
          />
          <Route
            path="/about"
            element={
              <PublicShell>
                <AboutContactPage />
              </PublicShell>
            }
          />

          {/* Protected Admin Routes */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
        </Routes>
      </BrowserRouter>
    </PlatformProvider>
  );
}
