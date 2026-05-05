"use client";

import { AnalysisResult, TrendingConcern } from "@/lib/gemini";
import { AlertTriangle, MessageSquare, BookOpen, RefreshCw, RotateCcw, Copy, Check } from "lucide-react";
import { useState } from "react";

interface AnalysisResultsProps {
  result: AnalysisResult;
  fileName: string;
  onReset: () => void;
  onAnalyzeNew: () => void;
}

const LEVEL_CONFIG = {
  monitor: {
    label: "Worth Monitoring",
    icon: "🟡",
    bg: "bg-yellow-50",
    border: "border-yellow-200",
    badge: "bg-yellow-100 text-yellow-800",
  },
  discuss: {
    label: "Discuss with Doctor",
    icon: "🟠",
    bg: "bg-orange-50",
    border: "border-orange-200",
    badge: "bg-orange-100 text-orange-800",
  },
  flag: {
    label: "Follow Up Soon",
    icon: "🔴",
    bg: "bg-red-50",
    border: "border-red-200",
    badge: "bg-red-100 text-red-800",
  },
};

function ConcernCard({ concern }: { concern: TrendingConcern }) {
  const config = LEVEL_CONFIG[concern.level];
  return (
    <div className={`rounded-xl border ${config.border} ${config.bg} p-4`}>
      <div className="flex items-start justify-between gap-2 mb-2">
        <div>
          <span className="font-semibold text-slate-800 text-sm">{concern.test}</span>
          <span className="ml-2 text-slate-600 text-sm font-mono">{concern.value}</span>
        </div>
        <span className={`flex-shrink-0 text-xs font-medium px-2 py-0.5 rounded-full ${config.badge}`}>
          {config.icon} {config.label}
        </span>
      </div>
      <p className="text-sm text-slate-600 leading-relaxed">{concern.reason}</p>
    </div>
  );
}

function QuestionCard({ question, index }: { question: string; index: number }) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(question);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex items-start gap-3 group py-3 border-b border-slate-100 last:border-0">
      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center mt-0.5">
        {index + 1}
      </span>
      <p className="flex-1 text-sm text-slate-700 leading-relaxed">{question}</p>
      <button
        onClick={handleCopy}
        className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-slate-600"
        title="Copy question"
      >
        {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
      </button>
    </div>
  );
}

export default function AnalysisResults({
  result,
  fileName,
  onReset,
  onAnalyzeNew,
}: AnalysisResultsProps) {
  const hasConcerns = result.trendingConcerns.length > 0;

  // Sort concerns: flag first, then discuss, then monitor
  const sortedConcerns = [...result.trendingConcerns].sort((a, b) => {
    const order = { flag: 0, discuss: 1, monitor: 2 };
    return order[a.level] - order[b.level];
  });

  const flagCount = result.trendingConcerns.filter((c) => c.level === "flag").length;
  const discussCount = result.trendingConcerns.filter((c) => c.level === "discuss").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Your Second Opinion</h2>
          <p className="text-sm text-slate-500 truncate max-w-xs">{fileName}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onAnalyzeNew}
            className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900 transition-colors px-3 py-1.5 border border-slate-200 rounded-lg hover:border-slate-300"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            New file
          </button>
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900 transition-colors px-3 py-1.5 border border-slate-200 rounded-lg hover:border-slate-300"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Change key
          </button>
        </div>
      </div>

      {/* Disclaimer banner */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-800 leading-relaxed">
        <strong>Not medical advice.</strong> This analysis is for educational purposes to help you have informed conversations with your doctor. Always follow your physician&apos;s guidance.
      </div>

      {/* Quick stats */}
      {hasConcerns && (
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center bg-red-50 border border-red-200 rounded-xl py-3">
            <p className="text-2xl font-bold text-red-600">{flagCount}</p>
            <p className="text-xs text-red-700 mt-0.5">Follow up soon</p>
          </div>
          <div className="text-center bg-orange-50 border border-orange-200 rounded-xl py-3">
            <p className="text-2xl font-bold text-orange-600">{discussCount}</p>
            <p className="text-xs text-orange-700 mt-0.5">Discuss</p>
          </div>
          <div className="text-center bg-yellow-50 border border-yellow-200 rounded-xl py-3">
            <p className="text-2xl font-bold text-yellow-600">
              {result.trendingConcerns.filter((c) => c.level === "monitor").length}
            </p>
            <p className="text-xs text-yellow-700 mt-0.5">Monitor</p>
          </div>
        </div>
      )}

      {/* Plain English Summary */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <BookOpen className="w-4 h-4 text-blue-600" />
          <h3 className="font-semibold text-slate-800">Plain English Summary</h3>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{result.summary}</p>
        </div>
      </section>

      {/* Trending Concerns */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle className="w-4 h-4 text-orange-500" />
          <h3 className="font-semibold text-slate-800">Things Worth Noting</h3>
        </div>
        {hasConcerns ? (
          <div className="space-y-3">
            {sortedConcerns.map((concern, i) => (
              <ConcernCard key={i} concern={concern} />
            ))}
          </div>
        ) : (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-sm text-green-800">
            ✅ Nothing stood out as concerning. Your results look genuinely unremarkable — that&apos;s a good thing!
          </div>
        )}
      </section>

      {/* Questions to Ask */}
      {result.questions.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-3">
            <MessageSquare className="w-4 h-4 text-purple-600" />
            <h3 className="font-semibold text-slate-800">Questions to Ask Your Doctor</h3>
          </div>
          <div className="bg-purple-50 border border-purple-200 rounded-xl px-4 divide-y divide-purple-100">
            {result.questions.map((q, i) => (
              <QuestionCard key={i} question={q} index={i} />
            ))}
          </div>
          <p className="text-xs text-slate-400 mt-2 text-center">
            Hover a question and click the copy icon to paste it into your patient portal or notes app.
          </p>
        </section>
      )}
    </div>
  );
}
