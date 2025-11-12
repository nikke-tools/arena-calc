import '@mantine/core/styles.css';
// import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './i18n';
import { mantineTheme } from './theme';
import { MantineProvider } from '@mantine/core';

createRoot(document.getElementById('root')!).render(
  // <StrictMode>
  <MantineProvider theme={mantineTheme} defaultColorScheme="auto">
    <App />
  </MantineProvider>
  // </StrictMode>,
);
