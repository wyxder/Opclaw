import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { loadDemoHandler } from '@qzda/web-api';
import App from './App';
import { I18nProvider } from './i18n';
import { AuthBootstrap } from './auth';
import { isDemoApiMode } from './lib/api-mode';
import { queryClient } from './lib/queryClient';
import './styles/global.css';

async function bootstrap() {
  if (isDemoApiMode()) {
    try {
      // 演示 mock 加载（最多等待 5s，任何情况下都不阻塞首屏渲染）
      await Promise.race([
        loadDemoHandler(),
        new Promise((resolve) => setTimeout(resolve, 5000)),
      ]);
    } catch (err) {
      // 演示 mock 加载失败不应阻断整页渲染（落地页等无需后端即可展示）
      console.error('[demo] loadDemoHandler failed:', err);
    }
  }

  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <I18nProvider>
        <QueryClientProvider client={queryClient}>
          <AuthBootstrap>
            <BrowserRouter>
              <App />
            </BrowserRouter>
          </AuthBootstrap>
        </QueryClientProvider>
      </I18nProvider>
    </React.StrictMode>,
  );
}

void bootstrap();
