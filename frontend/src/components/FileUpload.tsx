'use client';

import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, FileText, CheckCircle, X, Loader2, Image as ImageIcon } from 'lucide-react';
import api from '../lib/api';
import toast from 'react-hot-toast';

interface FileUploadProps {
  value?: string | null;
  fileName?: string | null;
  onChange: (url: string | null, name: string | null) => void;
}

export default function FileUpload({ value, fileName, onChange }: FileUploadProps) {
  const [isUploading, setIsUploading] = useState(false);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (acceptedFiles.length === 0) return;

      const file = acceptedFiles[0];
      if (file.size > 10 * 1024 * 1024) {
        toast.error('File size exceeds 10MB limit');
        return;
      }

      setIsUploading(true);
      const formData = new FormData();
      formData.append('file', file);

      try {
        const response = await api.post('/upload', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });

        const { url, originalName } = response.data;
        onChange(url, originalName);
        toast.success(`"${originalName}" uploaded successfully!`);
      } catch (error: any) {
        const errorMsg = error.response?.data?.message || 'Failed to upload file';
        toast.error(errorMsg);
      } finally {
        setIsUploading(false);
      }
    },
    [onChange],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles: 1,
    multiple: false,
  });

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(null, null);
  };

  const isImage = (url?: string | null) => {
    if (!url) return false;
    return /\.(jpg|jpeg|png|webp|gif|svg)$/i.test(url) || url.includes('/image/upload/');
  };

  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
        Attachment (Cloudinary / File Upload)
      </label>

      {value ? (
        <div className="flex items-center justify-between p-3 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3 overflow-hidden">
            {isImage(value) ? (
              <div className="w-10 h-10 rounded bg-slate-200 dark:bg-slate-700 flex-shrink-0 overflow-hidden">
                <img src={value} alt="Preview" className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="w-10 h-10 rounded bg-indigo-500/10 text-indigo-400 flex items-center justify-center flex-shrink-0">
                <FileText className="w-5 h-5" />
              </div>
            )}
            <div className="overflow-hidden">
              <a
                href={value}
                target="_blank"
                rel="noreferrer"
                className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline truncate block"
                title={fileName || 'View attachment'}
              >
                {fileName || 'Attached Document'}
              </a>
              <span className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                <CheckCircle className="w-3 h-3 text-emerald-500" /> Uploaded & Attached
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRemove}
            className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md transition"
            title="Remove attachment"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
            isDragActive
              ? 'border-indigo-500 bg-indigo-500/10'
              : 'border-slate-300 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-slate-50 dark:hover:bg-slate-800/50'
          }`}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center justify-center">
            {isUploading ? (
              <>
                <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mb-2" />
                <p className="text-sm font-medium text-slate-300">Uploading to Cloud Storage...</p>
              </>
            ) : (
              <>
                <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-2">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  {isDragActive ? 'Drop your file here' : 'Click or drag file to attach'}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Supports Images, PDF, Docs up to 10MB
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
