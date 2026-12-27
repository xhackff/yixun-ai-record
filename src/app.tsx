import { Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { Layout } from '@/components/Layout';
import HomePage from '@/pages/HomePage/HomePage';
import NotFoundPage from '@/pages/NotFoundPage/NotFoundPage';
import { registerServiceWorker } from '@/pwa/registerSW';

export default function App() {
  useEffect(() => {
    registerServiceWorker();
  }, []);

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
