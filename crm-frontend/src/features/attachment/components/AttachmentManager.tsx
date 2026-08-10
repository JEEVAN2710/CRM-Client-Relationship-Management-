import React, { useState, useEffect, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { api } from '../../../services/api';
import { Attachment } from '../types/attachment.types';
import { FileIcon, UploadCloud, Trash2, Download, FileText, Image, FileSpreadsheet, Archive, Loader2, Paperclip } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AttachmentManagerProps {
  entityType: string;
  entityId: string;
}

export const AttachmentManager: React.FC<AttachmentManagerProps> = ({ entityType, entityId }) => {
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const fetchAttachments = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/api/attachments/${entityType}/${entityId}`);
      setAttachments(res.data?.data || res.data || []);
    } catch (error) {
      console.error('Failed to load attachments', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (entityId) fetchAttachments();
  }, [entityId]);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;
    setUploading(true);

    for (const file of acceptedFiles) {
      const formData = new FormData();
      formData.append('file', file);
      
      try {
        const res = await api.post(`/api/attachments/${entityType}/${entityId}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        const newAttachment = res.data?.data || res.data;
        setAttachments(prev => [newAttachment, ...prev]);
      } catch (error) {
        console.error('Failed to upload file', file.name, error);
      }
    }
    setUploading(false);
  }, [entityType, entityId]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/api/attachments/${id}`);
      setAttachments(attachments.filter(a => a.id !== id));
    } catch (error) {
      console.error('Failed to delete attachment', error);
    }
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.includes('image')) return <Image className="w-5 h-5 text-blue-400" />;
    if (fileType.includes('pdf')) return <FileText className="w-5 h-5 text-red-400" />;
    if (fileType.includes('spreadsheet') || fileType.includes('excel') || fileType.includes('csv')) return <FileSpreadsheet className="w-5 h-5 text-emerald-400" />;
    if (fileType.includes('zip') || fileType.includes('archive') || fileType.includes('tar')) return <Archive className="w-5 h-5 text-amber-400" />;
    return <FileIcon className="w-5 h-5 text-crm-muted" />;
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  if (loading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="w-6 h-6 animate-spin text-crm-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Paperclip className="w-5 h-5 text-crm-primary" />
        <h3 className="text-lg font-bold text-crm-text">Files & Attachments</h3>
      </div>

      <div 
        {...getRootProps()} 
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
          isDragActive ? 'border-crm-primary bg-crm-primary/10' : 'border-crm-border bg-crm-surface/30 hover:bg-crm-surface/60 hover:border-crm-border/80'
        }`}
      >
        <input {...getInputProps()} />
        <UploadCloud className={`w-8 h-8 mx-auto mb-3 ${isDragActive ? 'text-crm-primary' : 'text-crm-muted'}`} />
        {uploading ? (
          <p className="text-sm font-semibold text-crm-primary flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" /> Uploading...
          </p>
        ) : isDragActive ? (
          <p className="text-sm font-semibold text-crm-primary">Drop files here...</p>
        ) : (
          <div>
            <p className="text-sm font-medium text-crm-text mb-1">Drag & drop files here, or click to browse</p>
            <p className="text-xs text-crm-muted">Supports PDF, DOCX, XLSX, PNG, JPG, ZIP</p>
          </div>
        )}
      </div>

      <div className="space-y-2 mt-4 max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
        <AnimatePresence>
          {attachments.map(file => (
            <motion.div
              key={file.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex items-center justify-between p-3 rounded-xl bg-crm-surface/30 border border-crm-border hover:border-crm-border/80 group transition-all"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 rounded-lg bg-crm-bg/50 border border-crm-border">
                  {getFileIcon(file.fileType)}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-crm-text truncate max-w-[200px] xl:max-w-[300px]">
                    {file.fileName}
                  </p>
                  <p className="text-[10px] text-crm-muted">
                    {formatSize(file.fileSize)} • {new Date(file.uploadedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <a 
                  href={`http://localhost:8080/api/attachments/download/${file.id}`}
                  download={file.fileName}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-lg text-crm-muted hover:text-crm-text hover:bg-crm-card transition-colors"
                  title="Download"
                  onClick={e => e.stopPropagation()}
                >
                  <Download className="w-4 h-4" />
                </a>
                <button 
                  onClick={() => handleDelete(file.id)}
                  className="p-1.5 rounded-lg text-crm-muted hover:text-red-400 hover:bg-crm-card transition-colors"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};
