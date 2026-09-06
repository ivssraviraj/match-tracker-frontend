import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/app-layout'
import { AddMatchPage } from './pages/add-match-page'
import { AboutDeveloperPage } from './pages/about-developer-page'
import { EditMatchPage } from './pages/edit-match-page'
import { HelpFaqsPage } from './pages/help-faqs-page'
import { LandingPage } from './pages/landing-page'
import { MatchDetailPage } from './pages/match-detail-page'
import { MatchesPage } from './pages/matches-page'
import { NotFoundPage } from './pages/not-found-page'
import { ProfilePage } from './pages/profile-page'
import { ReviewsPage } from './pages/reviews-page'
import { ScreensPage } from './pages/screens-page'
import { SettingsPage } from './pages/settings-page'
import { SignupPage } from './pages/signup-page'
import { SuggestEnhancementsPage } from './pages/suggest-enhancements-page'
import { useAuth } from './store/auth-store'

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/" replace />
  }

  return children
}

function App() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route
          path="/matches"
          element={
            <ProtectedRoute>
              <MatchesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/matches/new"
          element={
            <ProtectedRoute>
              <AddMatchPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/screens"
          element={
            <ProtectedRoute>
              <ScreensPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/matches/:matchId"
          element={
            <ProtectedRoute>
              <MatchDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/matches/:matchId/edit"
          element={
            <ProtectedRoute>
              <EditMatchPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/about-developer"
          element={
            <ProtectedRoute>
              <AboutDeveloperPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/help-faqs"
          element={
            <ProtectedRoute>
              <HelpFaqsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reviews"
          element={
            <ProtectedRoute>
              <ReviewsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/suggest-enhancements"
          element={
            <ProtectedRoute>
              <SuggestEnhancementsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <SettingsPage />
            </ProtectedRoute>
          }
        />
        <Route path="/home" element={<Navigate to="/matches/new" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AppLayout>
  )
}

export default App
