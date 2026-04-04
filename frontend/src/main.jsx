import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/global.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthProvider.jsx'
import { PeerowToaster } from './components/PeerowToaster.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <App />
      <PeerowToaster />
    </AuthProvider>
  </StrictMode>,
)
