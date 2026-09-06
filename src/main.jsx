import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { NextUIProvider } from '@nextui-org/react'
import App from './App'
import { MatchProvider } from './store/match-store'
import { ThemeProvider } from './store/theme-store'
import { AuthProvider } from './store/auth-store'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <ThemeProvider>
          <NextUIProvider>
            <MatchProvider>
              <App />
            </MatchProvider>
          </NextUIProvider>
        </ThemeProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
