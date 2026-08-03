import { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './lib/theme.jsx';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import { ScrollToTop } from './components/common.jsx';
import { PAGES } from './lib/siteConfig.js';

// Eager: home (LCP). Lazy: everything else.
import Home from './pages/Home.jsx';
const BankStatement = lazy(() => import('./pages/BankStatement.jsx'));
const Paystub = lazy(() => import('./pages/Paystub.jsx'));
const About = lazy(() => import('./pages/Info.jsx').then((m) => ({ default: m.About })));
const Contact = lazy(() => import('./pages/Info.jsx').then((m) => ({ default: m.Contact })));
const Privacy = lazy(() => import('./pages/Legal.jsx').then((m) => ({ default: m.Privacy })));
const Terms = lazy(() => import('./pages/Legal.jsx').then((m) => ({ default: m.Terms })));
const Cookies = lazy(() => import('./pages/Legal.jsx').then((m) => ({ default: m.Cookies })));
const DisclaimerPage = lazy(() => import('./pages/Legal.jsx').then((m) => ({ default: m.DisclaimerPage })));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

function Loading() {
  return (
    <div className="container page" style={{ minHeight: '40vh', display: 'grid', placeItems: 'center' }}>
      <p className="muted">Loading…</p>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <a href="#main" className="skip-link">Skip to content</a>
      <ScrollToTop />
      <Header />
      <main id="main">
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path={PAGES.home.path} element={<Home />} />
            <Route path={PAGES.bankStatement.path} element={<BankStatement />} />
            <Route path={PAGES.paystub.path} element={<Paystub />} />
            <Route path={PAGES.about.path} element={<About />} />
            <Route path={PAGES.contact.path} element={<Contact />} />
            <Route path={PAGES.privacy.path} element={<Privacy />} />
            <Route path={PAGES.terms.path} element={<Terms />} />
            <Route path={PAGES.cookies.path} element={<Cookies />} />
            <Route path={PAGES.disclaimer.path} element={<DisclaimerPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </ThemeProvider>
  );
}
