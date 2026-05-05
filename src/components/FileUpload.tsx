"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileText, Image, X, Loader2 } from "lucide-react";
import { SUPPORTED_TYPES } from "@/lib/gemini";

interface FileUploadProps {
  onAnalyze: (file: File) => void;
  isAnalyzing: boolean;
}

export default function FileUpload({ onAnalyze, isAnalyzing }: FileUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");

  const onDrop = useCallback(
    (accepted: File[], rejected: { file: File }[]) => {
      setFileError("");
      if (rejected.length > 0) {
        setFileError("Unsupported file type. Please upload a PDF or image (JPG, PNG, WebP).");
        return;
      }
      if (accepted[0]) {
        setSelectedFile(accepted[0]);
      }
    },
    []
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
    },
    maxFiles: 1,
    disabled: isAnalyzing,
  });

  const fileTypeName = selectedFile
    ? SUPPORTED_TYPES[selectedFile.type] ?? selectedFile.type
    : null;

  const isImage = selectedFile?.type.startsWith("image/");

  function clearFile() {
    setSelectedFile(null);
    setFileError("");
  }

  return (
    <div className="space-y-4">
      {!selectedFile ? (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all
            ${isDragActive
              ? "border-blue-400 bg-blue-50"
              : "border-slate-300 hover:border-blue-400 hover:bg-slate-50"
            }
            ${isAnalyzing ? "opacity-50 cursor-not-allowed" : ""}
          `}
        >
          <input {...getInputProps()} />
          <Upload className="w-10 h-10 mx-auto text-slate-400 mb-3" />
          <p className="text-slate-700 font-medium">
            {isDragActive ? "Drop your lab results here" : "Upload your lab results"}
          </p>
          <p className="text-slate-400 text-sm mt-1">
            Drag & drop or click to browse
          </p>
          <p className="text-slate-400 text-xs mt-3">
            PDF · JPG · PNG · WebP
          </p>
        </div>
      ) : (
        <div className="border border-slate-200 rounded-xl p-4 flex items-center gap-3 bg-slate-50">
          <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center bg-white rounded-lg border border-slate-200">
            {isImage ? (
              <Image className="w-5 h-5 text-blue-500" />
            ) : (
              <FileText className="w-5 h-5 text-red-500" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-800 truncate">{selectedFile.name}</p>
            <p className="text-xs text-slate-500">
              {fileTypeName} · {(selectedFile.size / 1024).toFixed(1)} KB
            </p>
          </div>
          {!isAnalyzing && (
            <button
              onClick={clearFile}
              className="flex-shrink-0 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {fileError && (
        <p className="text-red-600 text-sm">{fileError}</p>
      )}

      <button
        onClick={() => selectedFile && onAnalyze(selectedFile)}
        disabled={!selectedFile || isAnalyzing}
        className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-medium py-3 px-4 rounded-xl transition-colors"
      >
        {isAnalyzing ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Analyzing your results…
          </>
        ) : (
          <>
            <Upload className="w-4 h-4" />
            Get Second Opinion
          </>
        )}
      </button>

      <p className="text-xs text-slate-400 text-center leading-relaxed">
        Your file is sent directly to Google Gemini for analysis. It is not stored or shared.
      </p>
    </div>
  );
}
