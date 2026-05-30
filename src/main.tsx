import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import {BrowserRouter, Routes, Route, Navigate} from 'react-router';
import LoginPage from "./pages/Login.tsx";
import UserPage from "./pages/UserPage.tsx";
import AdminPage from "./pages/AdminPage.tsx";
import DeveloperPage from "./pages/DeveloperPage.tsx";

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
        <Routes>
            <Route element={<App />}>
                <Route index path="/" element={<Navigate to="/user" replace />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/user" element={<UserPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="/developer" element={<DeveloperPage />} />
            </Route>
        </Routes>
        <App />
    </BrowserRouter>
  </StrictMode>,
)
