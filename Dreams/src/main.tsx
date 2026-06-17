import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import ScrollToTop from './components/ScrollToTop.tsx'
import SmoothScroll from './components/SmoothScroll.tsx'

import { Suspense, lazy, StrictMode } from 'react'

// Lazy Load Pages

const Gallery = lazy(() => import('./pages/Gallery.tsx'))
const Reviews = lazy(() => import('./pages/Reviews.tsx'))
const Contact = lazy(() => import('./pages/Contact.tsx'))

const AboutUs = lazy(() => import('./pages/AboutUs.tsx'))
const AnbuThanam = lazy(() => import('./pages/AnbuThanam.tsx'))

// @ts-ignore
const AdminApp = lazy(() => import('./admin/AdminApp.jsx'))

// Simple loader for suspense fallback
const PageLoader = () => (
  <div className="flex h-screen w-full items-center justify-center bg-[#F8F5F0]">
    <div className="w-12 h-12 border-4 border-primary-gold border-t-primary-maroon rounded-full animate-spin"></div>
  </div>
);

const rootElement = document.getElementById('root')
if (rootElement) {
  const root = createRoot(rootElement)
  root.render(
    <StrictMode>
      <BrowserRouter>
        <SmoothScroll>
          <ScrollToTop />
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<App />} />

            <Route path="/gallery" element={<Suspense fallback={<PageLoader />}><Gallery /></Suspense>} />
            <Route path="/reviews" element={<Suspense fallback={<PageLoader />}><Reviews /></Suspense>} />
            <Route path="/contact" element={<Suspense fallback={<PageLoader />}><Contact /></Suspense>} />

            <Route path="/about-us" element={<Suspense fallback={<PageLoader />}><AboutUs /></Suspense>} />
            <Route path="/anbu-thanam" element={<Suspense fallback={<PageLoader />}><AnbuThanam /></Suspense>} />
            
            {/* Admin Routes (Lazy Loaded) */}
            <Route 
              path="/admin/*" 
              element={
                <Suspense fallback={<div className="flex h-screen items-center justify-center bg-[#F8F5F0]">Loading Admin...</div>}>
                  <AdminApp />
                </Suspense>
              } 
            />
          </Routes>
        </SmoothScroll>
      </BrowserRouter>
    </StrictMode>
  )
}
