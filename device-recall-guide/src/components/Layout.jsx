import { Outlet } from 'react-router-dom';
import ErrorBoundary from './ErrorBoundary';
import Footer from './Footer';
import Header from './Header';

export default function Layout() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to main content</a>
      <Header />
      <ErrorBoundary><main id="main"><Outlet /></main></ErrorBoundary>
      <Footer />
    </>
  );
}
