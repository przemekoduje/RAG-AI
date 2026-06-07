"use client";

import { useState } from "react";
import { Upload, File, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function AdminIngestPage() {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "uploading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setStatus("idle");
    }
  };

  const handleUpload = async () => {
    if (!file || !password) return;

    setStatus("uploading");
    const formData = new FormData();
    formData.append("file", file);
    formData.append("password", password);

    try {
      const response = await fetch("/api/admin/ingest", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setStatus("success");
        setMessage(data.message || "Plik został pomyślnie przesłany do procesowania.");
      } else {
        setStatus("error");
        setMessage(data.error || "Wystąpił błąd podczas wgrywania.");
      }
    } catch (error) {
      setStatus("error");
      setMessage("Błąd połączenia z serwerem.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-3xl shadow-xl border border-gray-100">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-blue-50 text-blue-600 mb-4">
            <Upload size={32} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">BimOS Admin Ingest</h2>
          <p className="mt-2 text-sm text-gray-500">Wgraj nowy dokument PDF do bazy wiedzy RAG</p>
        </div>

        <div className="mt-8 space-y-6">
          {/* File Upload Area */}
          <div 
            className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all ${
              file ? 'border-blue-400 bg-blue-50' : 'border-gray-200 hover:border-blue-400'
            }`}
          >
            <input
              type="file"
              accept=".pdf"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div className="space-y-2">
              <File className={`mx-auto h-12 w-12 ${file ? 'text-blue-500' : 'text-gray-400'}`} />
              <div className="text-sm text-gray-600">
                {file ? (
                  <span className="font-medium text-blue-600">{file.name}</span>
                ) : (
                  <span>Przeciągnij plik PDF lub kliknij tutaj</span>
                )}
              </div>
            </div>
          </div>

          {/* Password Field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Hasło Administratora</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              placeholder="Wprowadź hasło..."
            />
          </div>

          {/* Status Message */}
          {status !== "idle" && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }} 
              animate={{ opacity: 1, y: 0 }}
              className={`p-4 rounded-xl flex items-center space-x-3 text-sm ${
                status === "success" ? 'bg-green-50 text-green-700' : 
                status === "error" ? 'bg-red-50 text-red-700' : 'bg-blue-50 text-blue-700'
              }`}
            >
              {status === "uploading" && <Loader2 className="animate-spin" size={18} />}
              {status === "success" && <CheckCircle2 size={18} />}
              {status === "error" && <AlertCircle size={18} />}
              <span>{message || (status === "uploading" ? "Procesowanie dokumentu..." : "")}</span>
            </motion.div>
          )}

          {/* Submit Button */}
          <button
            onClick={handleUpload}
            disabled={!file || !password || status === "uploading"}
            className={`w-full py-3 px-4 rounded-xl font-bold text-white shadow-lg transition-all ${
              !file || !password || status === "uploading"
                ? 'bg-gray-300 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 active:scale-95'
            }`}
          >
            ROZPOCZNIJ INGESTION
          </button>
        </div>

        <div className="text-center">
          <a href="/" className="text-sm text-blue-600 hover:underline">Wróć do czatu</a>
        </div>
      </div>
    </div>
  );
}
