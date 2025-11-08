import React, { useState } from 'react';
import { useI18n } from '../contexts/I18nContext';
import { validateApiKey } from '../services/geminiService';
import { BrainCircuitIcon } from './icons';

interface AuthProps {
  onAuthSuccess: (apiKey: string) => void;
}

export const Auth: React.FC<AuthProps> = ({ onAuthSuccess }) => {
  const [apiKey, setApiKey] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { t } = useI18n();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey) {
      setError(t('apiKeyRequiredError'));
      return;
    }
    setIsLoading(true);
    setError(null);
    
    const isValid = await validateApiKey(apiKey);
    
    if (isValid) {
      onAuthSuccess(apiKey);
    } else {
      setError(t('apiKeyInvalidError'));
    }
    setIsLoading(false);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="p-8 bg-white rounded-xl shadow-lg w-full max-w-lg mx-4">
        <div className="flex flex-col items-center text-center">
            <BrainCircuitIcon className="w-16 h-16 text-indigo-500" />
            <h1 className="mt-4 text-3xl font-bold text-gray-800">{t('authTitle')}</h1>
            <p className="mt-2 text-gray-600">{t('authDescription')}</p>
        </div>
        
        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div>
            <label htmlFor="apiKey" className="block text-sm font-medium text-gray-700">
              {t('apiKeyLabel')}
            </label>
            <div className="mt-1">
              <input
                id="apiKey"
                name="apiKey"
                type="password"
                autoComplete="current-password"
                required
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="appearance-none block w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                placeholder={t('apiKeyPlaceholder')}
              />
            </div>
          </div>
          
          {error && <p className="text-sm text-red-600 text-center">{error}</p>}

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : t('authButton')}
            </button>
          </div>
        </form>
         <p className="mt-6 text-xs text-gray-500 text-center">
            {t('authBillingInfoPre')}{' '}
            <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="font-medium text-indigo-600 hover:text-indigo-500">
                {t('authBillingInfoLink')}
            </a>
        </p>
      </div>
    </div>
  );
};