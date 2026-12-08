import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import './styles/theme-component-matrix.css';
import './styles/material-system.css';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { FirebaseProvider } from './context/FirebaseContext';
import { BannerVideoProvider } from './context/BannerVideoContext';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { installVitePreloadErrorRecovery } from './utils/lazyWithRetry';

installVitePreloadErrorRecovery();

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <ThemeProvider>
      <LanguageProvider>
        <FirebaseProvider>
          <BannerVideoProvider>
            <App />
          </BannerVideoProvider>
        </FirebaseProvider>
      </LanguageProvider>
    </ThemeProvider>
  </ErrorBoundary>
);
