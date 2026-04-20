import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// 🔥 IMPORT CONTEXT
import { StudyProvider } from './components/context'  // adjust if needed

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <StudyProvider>
      <App />
    </StudyProvider>
  </StrictMode>,
)
