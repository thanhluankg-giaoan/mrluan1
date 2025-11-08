import React, { useState, useCallback, useEffect } from 'react';
import { LessonPlanForm } from './components/LessonPlanForm';
import { LessonPlanDisplay } from './components/LessonPlanDisplay';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { useI18n } from './contexts/I18nContext';
import { LessonPlan, LessonPlanInput, FileWithPreview } from './types';
import { generateLessonPlan } from './services/geminiService';
import { exportToDocx } from './utils/docxGenerator';
import { BrainCircuitIcon } from './components/icons';
import { Auth } from './components/Auth';

export default function App() {
  const [lessonPlan, setLessonPlan] = useState<LessonPlan[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { t, locale } = useI18n();

  const [apiKey, setApiKey] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(true);

  useEffect(() => {
    const storedKey = localStorage.getItem('gemini-api-key');
    if (storedKey) {
      setApiKey(storedKey);
    }
    setIsAuthenticating(false);
  }, []);

  const handleAuthSuccess = (key: string) => {
    localStorage.setItem('gemini-api-key', key);
    setApiKey(key);
  };

  const handleLogout = () => {
    localStorage.removeItem('gemini-api-key');
    setApiKey(null);
  };

  const handleGeneratePlan = useCallback(async (data: LessonPlanInput, files: FileWithPreview[]) => {
    if (!apiKey) {
      setError(t('apiKeyError'));
      return;
    }
    setIsLoading(true);
    setError(null);
    setLessonPlan(null);
    try {
      const result = await generateLessonPlan(apiKey, data, files, locale);
      setLessonPlan(result);
    } catch (err) {
      console.error(err);
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(t('unexpectedError'));
      }
    } finally {
      setIsLoading(false);
    }
  }, [apiKey, locale, t]);

  const handleReset = useCallback(() => {
    setLessonPlan(null);
    setError(null);
  }, []);
  
  const handleDownload = useCallback(async () => {
    if (lessonPlan) {
      await exportToDocx(lessonPlan, t);
    }
  }, [lessonPlan, t]);
  
  if (isAuthenticating) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <svg className="animate-spin h-12 w-12 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      </div>
    );
  }

  if (!apiKey) {
    return <Auth onAuthSuccess={handleAuthSuccess} />;
  }
  
  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 grid grid-cols-3 items-center">
           <div /> {/* Left empty cell for spacing */}
           <div className="text-center col-span-1">
            <h1 className="text-3xl font-bold text-blue-600 leading-tight flex items-center justify-center">
              <BrainCircuitIcon className="w-8 h-8 mr-3" />
              <span>{t('headerTitle')}</span>
            </h1>
            <p className="text-base text-gray-900 mt-1 font-bold whitespace-pre-line">{t('headerSubtitle')}</p>
          </div>
          <div className="flex items-center space-x-4 justify-self-end">
            <LanguageSwitcher />
            <button onClick={handleLogout} className="px-3 py-1 text-sm font-medium rounded-md text-gray-700 bg-gray-200 hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                {t('logoutButton')}
            </button>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 lg:sticky lg:top-24 self-start">
            <LessonPlanForm onSubmit={handleGeneratePlan} isLoading={isLoading} onReset={handleReset} />
          </div>
          <div className="lg:col-span-7 bg-white p-6 rounded-lg shadow-md min-h-[600px]">
            <LessonPlanDisplay
              lessonPlan={lessonPlan}
              isLoading={isLoading}
              error={error}
              onDownload={handleDownload}
            />
          </div>
        </div>
      </main>
       <footer className="text-center py-4 text-sm text-gray-500">
        <p>{t('footerText')}</p>
      </footer>
    </div>
  );
}