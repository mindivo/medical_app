"use client";

import { useState } from "react";
import { KeyRound, ExternalLink, Eye, EyeOff, ChevronRight, ArrowLeft } from "lucide-react";

interface ApiKeySetupProps {
  onSave: (key: string) => void;
  canGoBack?: boolean;
  onBack?: () => void;
}

export default function ApiKeySetup({ onSave, canGoBack, onBack }: ApiKeySetupProps) {
  const [key, setKey] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = key.trim();
    if (!trimmed.startsWith("AIza") || trimmed.length < 30) {
      setError("That doesn't look like a valid Gemini API key. Keys start with 'AIza'.");
      return;
    }
    localStorage.setItem("gemini_api_key", trimmed);
    onSave(trimmed);
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
          {canGoBack && (
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors mb-6 -ml-1"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
          )}

          <div className="flex items-center justify-center w-12 h-12 bg-blue-50 rounded-xl mb-6">
            <KeyRound className="w-6 h-6 text-blue-600" />
          </div>

          <h1 className="text-2xl font-semibold text-slate-900 mb-2">
            {canGoBack ? "Change API key" : "Set up your API key"}
          </h1>
          <p className="text-slate-500 text-sm mb-6 leading-relaxed">
            Second Opinion uses Google&apos;s Gemini AI to analyze your lab results. Your key is
            stored only in your browser&apos;s local storage — it&apos;s never sent to our servers.
          </p>

          <div className="bg-blue-50 rounded-xl p-4 mb-6">
            <p className="text-sm text-blue-800 font-medium mb-1">How to get a free key</p>
            <ol className="text-sm text-blue-700 space-y-1 list-decimal list-inside">
              <li>Go to Google AI Studio</li>
              <li>Sign in with your Google account</li>
              <li>Click &quot;Get API key&quot; → &quot;Create API key&quot;</li>
              <li>Copy and paste it below</li>
            </ol>
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 mt-3 text-sm font-medium text-blue-700 hover:text-blue-900 transition-colors"
            >
              Open Google AI Studio
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Gemini API Key
              </label>
              <div className="relative">
                <input
                  type={visible ? "text" : "password"}
                  value={key}
                  onChange={(e) => {
                    setKey(e.target.value);
                    setError("");
                  }}
                  placeholder="AIzaSy..."
                  className="w-full px-4 py-2.5 pr-10 border border-slate-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  autoComplete="off"
                  spellCheck={false}
                />
                <button
                  type="button"
                  onClick={() => setVisible(!visible)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  tabIndex={-1}
                >
                  {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {error && <p className="text-red-600 text-xs mt-1.5">{error}</p>}
            </div>

            <button
              type="submit"
              disabled={!key.trim()}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-medium py-2.5 px-4 rounded-lg transition-colors text-sm"
            >
              {canGoBack ? "Save new key" : "Continue"}
              <ChevronRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-xs text-slate-400 mt-4 text-center">
            The free tier includes enough usage for personal lab analysis.
          </p>
        </div>
      </div>
    </div>
  );
}
