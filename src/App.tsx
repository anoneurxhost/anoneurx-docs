import React, { Suspense, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import SiteRouter from './lib/SiteRouter';
import { signInUrl } from './lib/authHandoff';
import PageLoader from './components/PageLoader';
import CookieConsent from './components/cookies/CookieConsent';
import { AuthProvider } from './contexts/AuthContext';
import { NavigationProvider } from './contexts/NavigationContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { UserProvider } from './contexts/UserContext';
import PublicLayout from './layouts/PublicLayout';

const DocsHub = React.lazy(() => import('./pages/docs/DocsHub'));
const DocsGettingStarted = React.lazy(() => import('./pages/docs/GettingStarted'));
const DocsApiReference = React.lazy(() => import('./pages/docs/ApiReference'));
const DocsDeployment = React.lazy(() => import('./pages/docs/Deployment'));
const DocsContributions = React.lazy(() => import('./pages/docs/ContributionsGuide'));
const AtlasDocs = React.lazy(() => import('./pages/docs/AtlasDocs'));
const ProjectDocs = React.lazy(() => import('./pages/docs/ProjectDocs'));
const NotFound = React.lazy(() => import('./pages/other/NotFound'));

/** /auth, /login and /signup -> auth.anoneurx.com, and back to this site afterwards */
const ToAuth = ({ mode }: { mode?: string }) => {
  const { search } = useLocation();
  useEffect(() => {
    const params = new URLSearchParams(search);
    window.location.replace(signInUrl(mode ?? params.get('mode'), params.get('redirect')));
  }, [mode, search]);
  return <PageLoader />;
};

/** Routes use app paths, which src/lib/site.ts maps to this site's addresses. */
function App() {
  return (
    <SiteRouter>
      <AuthProvider>
        <NavigationProvider>
          <UserProvider>
            <NotificationProvider>
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/" element={<PublicLayout />}>
                    <Route path="docs" element={<DocsHub />} />
                    <Route path="docs/getting-started" element={<DocsGettingStarted />} />
                    <Route path="docs/api-reference" element={<DocsApiReference />} />
                    <Route path="docs/deployment" element={<DocsDeployment />} />
                    <Route path="docs/contributions" element={<DocsContributions />} />
                    <Route path="docs/atlas" element={<AtlasDocs />} />
                    <Route path="docs/project/:projectId" element={<ProjectDocs />} />
                    {/* Black Wall OS has its docs on its own site */}
                    <Route path="docs/blackwall" element={<Navigate to="/docs/blackwall" replace />} />
                    <Route path="auth" element={<ToAuth />} />
                    <Route path="login" element={<ToAuth mode="login" />} />
                    <Route path="signup" element={<ToAuth mode="signup" />} />
                  </Route>
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
              <CookieConsent />
            </NotificationProvider>
          </UserProvider>
        </NavigationProvider>
      </AuthProvider>
    </SiteRouter>
  );
}

export default App;
