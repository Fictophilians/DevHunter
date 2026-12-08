import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import './index.css'
import { AppShell } from './components/layout/AppShell.tsx'
import { RequireAuth } from './components/layout/RequireAuth.tsx'
import { AuthProvider } from './context/AuthContext.tsx'
import { Applications } from './pages/Applications.tsx'
import { Dashboard } from './pages/Dashboard.tsx'
import { Landing } from './pages/Landing.tsx'
import { Login } from './pages/Login.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login key="login" mode="login" />} />
          <Route path="/register" element={<Login key="register" mode="register" />} />
          <Route
            path="/app"
            element={
              <RequireAuth>
                <AppShell />
              </RequireAuth>
            }
          >
            <Route index element={<Applications />} />
            <Route path="dashboard" element={<Dashboard />} />
          </Route>
          <Route path="*" element={<Navigate to="/app" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>,
)
