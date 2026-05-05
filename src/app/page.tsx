"use client";

import { useEffect, useState } from "react";
import ApiKeySetup from "@/components/ApiKeySetup";
import FileUpload from "@/components/FileUpload";
import AnalysisResults from "@/components/AnalysisResults";
import { analyzeLabResults, fileToBase64, AnalysisResult } from "@/lib/gemini";
import { FlaskConical, Settings } from "lucide-react";

type AppState = "setup" | "upload" | "results";

export default function Home() {
  const [appState, setAppState] = useState<AppState>("setup");
  const [returnState, setReturnState] = useState<"upload" | "results">("upload");
  const [apiKey, setApiKey] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");

  useEffect(() => {
    const saved = localStorage.getItem("gemini_api_key");
    if (saved) {
      setApiKey(saved);
      setAppState("upload");
    }
  }, []);

  // Navigate to settings without touching the saved key — user can go back
  function handleOpenSettings() {
    setReturnState(appState as "upload" | "results");
    setAppState("setup");
  }

  // Called when user submits a new key from the setup screen
  function handleSaveKey(key: string) {
    setApiKey(key);
    setAppState(returnState);
  }

  function handleBack() {
    setAppState(returnState);
  }

  function handleNewFile() {
    setResult(null);
    setError("");
    setAppState("upload");
  }

  async function handleAnalyze(file: File) {
    setIsAnalyzing(true);
    setError("");
    setFileName(file.name);

    try {
      const base64 = await fileToBase64(file);
      const mimeType = file.type || "application/pdf";
      const analysis = await analyzeLabResults(apiKey, base64, mimeType);
      setResult(analysis);
      setAppState("results");
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Something went wrong. Please try again.";

      if (message.includes("API_KEY_INVALID") || message.includes("API key not valid")) {
        setError("Your API key appears to be invalid. Please double-check it.");
      } else if (message.includes("RESOURCE_EXHAUSTED") || message.includes("quota")) {
        setError(
          "You've hit your Gemini API quota. Wait a bit and try again, or check your usage at aistudio.google.com."
        );
      } else {
        setError(message);
      }
    } finally {
      setIsAnalyzing(false);
    }
  }

  if (appState === "setup") {
    return (
      <ApiKeySetup
        onSave={handleSaveKey}
        canGoBack={!!apiKey}
        onBack={handleBack}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <FlaskConical className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-base font-semibold text-slate-900 leading-none">
                Second Opinion
              </h1>
              <p className="text-xs text-slate-500 leading-none mt-0.5">Lab results, explained</p>
            </div>
          </div>
          <button
            onClick={handleOpenSettings}
            className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-700 transition-colors"
            title="Change API key"
          >
            <Settings className="w-3.5 h-3.5" />
            API key
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        {appState === "upload" && (
          <div>
            <div className="mb-8">
              <h2 className="text-2xl font-semibold text-slate-900 mb-2">
                Upload your lab results
              </h2>
              <p className="text-slate-500 leading-relaxed">
                Got bloodwork back? Upload the PDF or a photo of your results and get a plain-English
                breakdown — including anything worth asking your doctor about, even if it&apos;s
                technically &quot;in range.&quot;
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <FileUpload onAnalyze={handleAnalyze} isAnalyzing={isAnalyzing} />
            </div>

            {error && (
              <div className="mt-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}
          </div>
        )}

        {appState === "results" && result && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <AnalysisResults
              result={result}
              fileName={fileName}
              onReset={handleOpenSettings}
              onAnalyzeNew={handleNewFile}
            />
          </div>
        )}
      </main>
    </div>
  );
}
