import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { QuizProvider } from './contexts/QuizContext';
import { InternalLayout, MemberLayout, MobileLayout, RequireMemberAccess, RequireRole, ScrollToTop } from './components/Layouts';
import LandingPage from './pages/public/LandingPage';
import { NotFoundPage, PrivacyPage, TermsPage } from './pages/public/LegalPages';
import QuizPage from './pages/quiz/QuizPage';
import ResultPage from './pages/quiz/ResultPage';
import OfferPage from './pages/offer/OfferPage';
import CheckoutPage from './pages/offer/CheckoutPage';
import { LoginPage, RecoverPasswordPage, RegisterPage } from './pages/auth/AuthPages';
import TriagePage from './pages/triage/TriagePage';
import MemberHomePage from './pages/member/MemberHomePage';
import ProgramsPage from './pages/member/ProgramsPage';
import WorkoutSessionPage from './pages/member/WorkoutSessionPage';
import EvolutionPage from './pages/member/EvolutionPage';
import ProfilePage from './pages/member/ProfilePage';
import CancellationPage from './pages/member/CancellationPage';
import ProfessionalDashboard from './pages/professional/ProfessionalDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';

const routerBase = window.location.pathname.startsWith('/TF-site') ? '/TF-site' : '/';

export default function App() {
  return (
    <AuthProvider>
      <QuizProvider>
        <BrowserRouter basename={routerBase}>
          <ScrollToTop />
          <Routes>
            {/* Container Mobile-Only (centralizado no desktop com fundo #0B0B0B) */}
            <Route element={<MobileLayout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/termos" element={<TermsPage />} />
              <Route path="/privacidade" element={<PrivacyPage />} />

              <Route path="/quiz" element={<QuizPage />} />
              <Route path="/resultado" element={<ResultPage />} />
              <Route path="/oferta" element={<OfferPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />

              <Route path="/login" element={<LoginPage />} />
              <Route path="/cadastro" element={<RegisterPage />} />
              <Route path="/recuperar-senha" element={<RecoverPasswordPage />} />

              <Route path="/triagem" element={<TriagePage />} />

              {/* Sessão de treino e cancelamento: tela cheia mobile sem Bottom Nav */}
              <Route
                path="/app/treino/:id"
                element={
                  <RequireMemberAccess>
                    <WorkoutSessionPage />
                  </RequireMemberAccess>
                }
              />
              <Route
                path="/app/cancelamento"
                element={
                  <RequireRole roles={['member']}>
                    <CancellationPage />
                  </RequireRole>
                }
              />

              {/* Área da Assinante com Bottom Nav fixa */}
              <Route
                element={
                  <RequireMemberAccess>
                    <MemberLayout />
                  </RequireMemberAccess>
                }
              >
                <Route path="/app" element={<MemberHomePage />} />
                <Route path="/app/programas" element={<ProgramsPage />} />
                <Route path="/app/evolucao" element={<EvolutionPage />} />
                <Route path="/app/perfil" element={<ProfilePage />} />
              </Route>

              <Route path="*" element={<NotFoundPage />} />
            </Route>

            {/* Painéis internos com largura padrão de desktop */}
            <Route element={<InternalLayout />}>
              <Route
                path="/profissional"
                element={
                  <RequireRole roles={['professional', 'admin']}>
                    <ProfessionalDashboard />
                  </RequireRole>
                }
              />
              <Route
                path="/admin"
                element={
                  <RequireRole roles={['admin']}>
                    <AdminDashboard />
                  </RequireRole>
                }
              />
            </Route>
          </Routes>
        </BrowserRouter>
      </QuizProvider>
    </AuthProvider>
  );
}
