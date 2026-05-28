import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, AlertCircle, CheckCircle2, Loader2, ArrowRight } from 'lucide-react';
import * as XLSX from 'xlsx';

const UploadZone = ({ onUploadSuccess }) => {
  const navigate = useNavigate();
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState('idle'); 
  const [errorMessage, setErrorMessage] = useState('');

  const processExcelFile = (file) => {
    if (!file) return;
    const fileExtension = file.name.split('.').pop().toLowerCase();
    if (fileExtension !== 'xlsx' && fileExtension !== 'xls') {
      setErrorMessage('Please upload a valid Excel file (.xlsx or .xls)');
      setStatus('error');
      return;
    }

    setStatus('loading');
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const jsonRows = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]]);

        const sizeString = file.size > 1024 * 1024 
          ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` 
          : `${(file.size / 1024).toFixed(1)} KB`;

        if (typeof onUploadSuccess === 'function') {
          onUploadSuccess({ rows: jsonRows }, file.name, sizeString);
        }
        setStatus('success');
      } catch (err) {
        setErrorMessage('Failed to parse Excel file.');
        setStatus('error');
      }
    };
    reader.readAsArrayBuffer(file);
  };

  if (status === 'loading') return <div style={{ color: '#fff', padding: '3rem', textAlign: 'center' }}><Loader2 style={{ animation: 'spin 2s linear infinite' }} /> Processing...</div>;
  
  // Here is the success screen with the custom Dashboard router button
  if (status === 'success') {
    return (
      <div style={{ padding: '4rem 2rem', textAlign: 'center', minHeight: '220px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1.5rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle2 size={40} style={{ color: '#34d399' }} />
          <h3 style={{ fontSize: '1.4rem', color: '#34d399', margin: 0 }}>Loaded successfully!</h3>
        </div>
        
        <button 
          onClick={() => navigate('/dashboard')}
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px', 
            padding: '0.75rem 2rem', 
            background: 'linear-gradient(135deg, #a855f7 0%, #f43f5e 100%)', 
            border: 'none', 
            borderRadius: '10px', 
            color: '#ffffff', 
            fontSize: '1rem', 
            fontWeight: '700', 
            cursor: 'pointer',
            boxShadow: '0 4px 15px rgba(244, 63, 94, 0.3)',
            transition: 'transform 0.2s ease'
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.03)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          Go to Dashboard <ArrowRight size={16} />
        </button>
      </div>
    );
  }
  
  if (status === 'error') return <div style={{ color: '#fb7185', padding: '3rem', textAlign: 'center' }}><AlertCircle /> {errorMessage}</div>;

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => { e.preventDefault(); setIsDragging(false); processExcelFile(e.dataTransfer.files[0]); }}
      onClick={() => document.getElementById('excel-file-portal').click()}
      style={{
        border: isDragging ? '2px dashed #f43f5e' : '2px dashed rgba(255, 255, 255, 0.25)',
        borderRadius: '10px',
        padding: '5rem 2rem',
        textAlign: 'center',
        background: isDragging ? 'rgba(244, 63, 94, 0.1)' : 'rgba(255, 255, 255, 0.02)',
        cursor: 'pointer',
        minHeight: '220px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1.2rem'
      }}
    >
      <input id="excel-file-portal" type="file" accept=".xlsx, .xls" onChange={(e) => processExcelFile(e.target.files[0])} style={{ display: 'none' }} />
      <Upload size={24} color="#38bdf8" />
      <div>
        <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#ffffff', margin: '0 0 0.4rem 0' }}>Drag and drop your spreadsheet here</h3>
        <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem' }}>Supports Microsoft Excel documents (.xlsx, .xls)</p>
      </div>
    </div>
  );
};

export default UploadZone;