import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import IncorporationPage from './pages/IncorporationPage';
import AdminPage from './pages/AdminPage';

const App: React.FC = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<IncorporationPage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </BrowserRouter>
);

export default App;
