import { Route, Routes } from 'react-router'
import Layout from '@/components/layout/Layout'
import AuthorPage from '@/pages/AuthorPage'
import BookBrowse from '@/pages/BookBrowse'
import BookDetailPage from '@/pages/BookDetailPage'
import Home from '@/pages/Home'
import LegalPage from '@/pages/LegalPage'
import NotFound from '@/pages/NotFound'
import PublisherPage from '@/pages/PublisherPage'
import SearchPage from '@/pages/SearchPage'
import SeriesPage from '@/pages/SeriesPage'
import SubjectPage from '@/pages/SubjectPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/books" element={<BookBrowse />} />
        <Route path="/books/:workKey" element={<BookDetailPage />} />
        <Route path="/authors/:slug" element={<AuthorPage />} />
        <Route path="/subjects/:subject" element={<SubjectPage />} />
        <Route path="/series/:slug" element={<SeriesPage />} />
        <Route path="/publishers/:slug" element={<PublisherPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/about" element={<LegalPage kind="about" />} />
        <Route path="/contact" element={<LegalPage kind="contact" />} />
        <Route path="/privacy-policy" element={<LegalPage kind="privacy-policy" />} />
        <Route path="/terms" element={<LegalPage kind="terms" />} />
        <Route path="/cookie-policy" element={<LegalPage kind="cookie-policy" />} />
        <Route path="/disclaimer" element={<LegalPage kind="disclaimer" />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
