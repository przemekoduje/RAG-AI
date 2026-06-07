"use client";

import { useState, useRef, useEffect } from "react";
import { UploadCloud, FileText, CheckCircle2, AlertCircle, Loader2, Database } from "lucide-react";

type UploadedFile = {
  id: string;
  name: string;
  size: string;
  status: "success" | "error" | "uploading";
};

type SavedFile = {
  id: string;
  name: string;
  size?: string;
  date?: string;
};

export default function DashboardPage() {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [savedFiles, setSavedFiles] = useState<SavedFile[]>([]);
  const [isLoadingSaved, setIsLoadingSaved] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchSavedFiles = async () => {
      try {
        const response = await fetch("/api/files");
        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          console.error("API error:", errData.error || response.statusText);
          // Nie rzucamy wyjątku by nie "wysypać" UI, po prostu ustawiamy pustą listę 
          setSavedFiles([]);
          return;
        }
        const data = await response.json();
        setSavedFiles(data.files || []);
      } catch (error) {
        console.error("Error fetching saved files:", error);
        setSavedFiles([]);
      } finally {
        setIsLoadingSaved(false);
      }
    };

    fetchSavedFiles();
  }, []);

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleUpload = async (file: File) => {
    const newFile: UploadedFile = {
      id: Date.now().toString(),
      name: file.name,
      size: formatFileSize(file.size),
      status: "uploading",
    };

    setFiles(prev => [newFile, ...prev]);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Błąd sieci: ${response.status}`);
      }

      setFiles(prev => prev.map(f => 
        f.id === newFile.id ? { ...f, status: "success" } : f
      ));
      
      // Odśwież listę plików z bazy po udanym wgraniu
      setTimeout(() => {
        fetch("/api/files")
          .then(res => res.json())
          .then(data => setSavedFiles(data.files || []))
          .catch(console.error);
      }, 1000);
      
    } catch (error: any) {
      console.error("Upload error:", error.message);
      alert(`Wystąpił problem z wgrywaniem pliku:\n${error.message}`);
      setFiles(prev => prev.map(f => 
        f.id === newFile.id ? { ...f, status: "error" } : f
      ));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      Array.from(e.target.files).forEach(handleUpload);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      Array.from(e.dataTransfer.files).forEach(handleUpload);
    }
  };

  return (
    <div className="content-scrollable">
      <div className="content-inner">
        <div>
          <h1 className="page-title">Baza Wiedzy (Źródła RAG)</h1>
          <p className="page-description">
            Wgraj pliki PDF, DOC lub TXT zawierające zmyślone historie, z których AI będzie czerpać wiedzę.
          </p>
        </div>

        <div 
          className={`dropzone ${isDragging ? 'active' : ''} animate-fade-in`}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            style={{ display: 'none' }} 
            accept=".pdf,.txt,.doc,.docx"
            multiple
          />
          <div className="dropzone-icon">
            <UploadCloud size={48} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 500, marginBottom: '0.25rem' }}>
              Kliknij lub przeciągnij pliki tutaj
            </h3>
            <p style={{ color: 'var(--text-secondary)' }}>
              Obsługiwane formaty: PDF, TXT, DOCX
            </p>
          </div>
        </div>

        {/* Sekcja: Pliki wgrywane w aktualnej sesji */}
        {files.length > 0 && (
          <div className="file-list animate-fade-in">
            <h3 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Historia Wgranych Plików (Bieżąca sesja)</h3>
            {files.map((file) => (
              <div key={file.id} className="file-item">
                <div className="file-item-info">
                  <div style={{ color: 'var(--accent-primary)' }}>
                    <FileText size={24} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 500 }}>{file.name}</div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{file.size}</div>
                  </div>
                </div>
                
                <div>
                  {file.status === 'uploading' && <Loader2 size={20} className="typing-dot" style={{ color: 'var(--accent-primary)', animation: 'spin 1s linear infinite' }} />}
                  {file.status === 'success' && <CheckCircle2 size={20} style={{ color: '#10b981' }} />}
                  {file.status === 'error' && <AlertCircle size={20} style={{ color: '#ef4444' }} />}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Sekcja: Wszystkie pliki z bazy */}
        <div className="file-list animate-fade-in" style={{ marginTop: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <Database size={20} style={{ color: 'var(--accent-primary)' }} />
            <h3 style={{ fontWeight: 600 }}>Zindeksowane źródła wiedzy</h3>
          </div>
          
          {isLoadingSaved ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem 0' }}>
              <Loader2 size={24} style={{ color: 'var(--text-muted)', animation: 'spin 1s linear infinite' }} />
            </div>
          ) : savedFiles.length > 0 ? (
            savedFiles.map((file) => (
              <div key={file.id} className="file-item" style={{ backgroundColor: 'transparent' }}>
                <div className="file-item-info">
                  <div style={{ color: 'var(--text-muted)' }}>
                    <FileText size={24} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 500 }}>{file.name}</div>
                    {(file.size || file.date) && (
                      <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                        {file.size && <span>{file.size} </span>}
                        {file.date && <span>• Dodano {new Date(file.date).toLocaleDateString()}</span>}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)' }}>
              Brak zindeksowanych plików w bazie.
            </div>
          )}
        </div>

      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}} />
    </div>
  );
}
