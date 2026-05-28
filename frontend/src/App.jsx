import React, { useState, useEffect } from 'react';
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import UploadZone from './components/UploadZone';
import { Calendar, Trash2, FileSpreadsheet, Info, Eye, RefreshCw, AlertTriangle } from 'lucide-react';

const App = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isLandingPage = location.pathname === '/';

  const [documentCollection, setDocumentCollection] = useState(() => {
    const saved = localStorage.getItem('sunny_invoice_vault');
    return saved ? JSON.parse(saved) : [];
  });

  const [activeWorkspaceId, setActiveWorkspaceId] = useState(null);

  useEffect(() => {
    localStorage.setItem('sunny_invoice_vault', JSON.stringify(documentCollection));
  }, [documentCollection]);

  const handleAddNewDocument = (newParsedData, explicitName, explicitSize) => {
    const finalName = explicitName || newParsedData?.fileName || 'Workbook.xlsx';
    const finalSize = explicitSize || newParsedData?.fileSize || 'Unknown Size';
    
    const formatTime = new Date().toLocaleDateString('default', { 
      month: 'numeric', 
      day: 'numeric', 
      year: 'numeric' 
    }) + ', ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    const newDocEntry = {
      id: `DOC-${Date.now()}`,
      fileName: finalName,
      fileSize: finalSize,
      timestamp: formatTime,
      rows: newParsedData?.rows || []
    };
    
    setDocumentCollection(prevDocs => [newDocEntry, ...prevDocs]);
  };

  const handleDeleteCardWithConfirmation = (id, e) => {
    e.stopPropagation();
    const userConfirmed = window.confirm("Are you sure you want to delete this summary card?");
    if (userConfirmed) {
      setDocumentCollection(prevDocs => prevDocs.filter(doc => doc.id !== id));
      if (activeWorkspaceId === id) {
        setActiveWorkspaceId(null);
      }
    }
  };

  const generateExcelAnalysis = (rows) => {
    if (!rows || rows.length === 0) return null;
    const columns = Object.keys(rows[0]);
    let numericColumn = null;
    let maxRow = null;
    let minRow = null;

    const targetKeys = ['count', 'total', 'sales', 'amount', 'age', 'number'];
    for (let key of columns) {
      if (targetKeys.some(t => key.toLowerCase().includes(t))) {
        numericColumn = key;
        break;
      }
    }

    if (!numericColumn) {
      for (let key of columns) {
        const sampleVal = parseFloat(rows[0][key]);
        if (!isNaN(sampleVal)) {
          numericColumn = key;
          break;
        }
      }
    }

    if (numericColumn) {
      let maxVal = -Infinity;
      let minVal = Infinity;
      rows.forEach(row => {
        const val = parseFloat(row[numericColumn]);
        if (!isNaN(val)) {
          if (val > maxVal) { maxVal = val; maxRow = row; }
          if (val < minVal) { minVal = val; minRow = row; }
        }
      });
    }

    return {
      topic: "Structured Excel Records Dataset.",
      columnsList: columns,
      numericKey: numericColumn,
      maxRecord: maxRow,
      minRecord: minRow
    };
  };

  const SubPageHeader = ({ title }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem', borderBottom: '1px solid rgba(244, 63, 94, 0.3)', paddingBottom: '1.5rem', marginBottom: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button 
          onClick={() => navigate('/')}
          style={{ padding: '0.6rem 1.4rem', background: 'linear-gradient(135deg, #f43f5e 0%, #a855f7 100%)', border: 'none', borderRadius: '8px', color: '#ffffff', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 700 }}
        >
          ← Home
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: '#f43f5e', background: 'rgba(20, 10, 35, 0.7)', padding: '0.5rem 1rem', borderRadius: '20px', border: '1px solid rgba(244, 63, 94, 0.3)' }}>
          <Calendar size={14} />
          <span>{new Date().toLocaleDateString('default', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
        </div>
      </div>
      <h1 style={{ fontSize: '2.25rem', color: '#ffffff', margin: 0, fontWeight: 800 }}>{title}</h1>
    </div>
  );

  const displayedCards = activeWorkspaceId ? documentCollection.filter(doc => doc.id === activeWorkspaceId) : documentCollection;

  const backgroundContainerStyle = {
    minHeight: '100vh',
    width: '100vw',
    color: '#ffffff',
    fontFamily: '"Segoe UI", Roboto, sans-serif',
    backgroundColor: '#0a0512',
    backgroundImage: `linear-gradient(to bottom, rgba(10, 5, 18, 0.6), rgba(15, 5, 25, 0.75)), url('/image_243d6e.jpg')`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundAttachment: 'fixed',
    position: 'relative',
    overflowX: 'hidden'
  };

  const glassCardStyle = {
    background: 'rgba(20, 12, 35, 0.75)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    border: '1px solid rgba(168, 85, 247, 0.3)',
    borderRadius: '14px',
    boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.4)'
  };

  return (
    <div style={backgroundContainerStyle}>
      <main style={{ padding: isLandingPage ? '0rem' : '3rem 5rem', position: 'relative', zIndex: 1 }}>
        
        <Routes>
          {/* LANDING PLATFORM HUB */}
          <Route path="/" element={
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '90vh' }}>
              <div style={{ ...glassCardStyle, padding: '3rem 6rem', marginBottom: '4rem', textAlign: 'center', border: '1px solid rgba(244, 63, 94, 0.4)' }}>
                <h1 style={{ fontSize: '4rem', fontWeight: 900, margin: 0, background: 'linear-gradient(135deg, #ffffff 40%, #f43f5e 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  SunnyInvoice
                </h1>
                <div style={{ fontSize: '0.9rem', color: '#a855f7', marginTop: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2px' }}>
                  ⚡ QUANTUM DATA INTELLIGENCE HUB
                </div>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'row', gap: '2rem' }}>
                <button onClick={() => navigate('/')} style={{ width: '190px', height: '75px', background: 'linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)', border: 'none', borderRadius: '14px', fontSize: '1.05rem', fontWeight: '700', color: '#ffffff', cursor: 'pointer' }}>Home Node</button>
                <button onClick={() => navigate('/dashboard')} style={{ width: '190px', height: '75px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)', backdropFilter: 'blur(10px)', borderRadius: '14px', fontSize: '1.05rem', fontWeight: '700', color: '#ffffff', cursor: 'pointer' }}>Data Insights</button>
                <button onClick={() => navigate('/upload')} style={{ width: '190px', height: '75px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)', backdropFilter: 'blur(10px)', borderRadius: '14px', fontSize: '1.05rem', fontWeight: '700', color: '#ffffff', cursor: 'pointer' }}>Upload Nexus</button>
                <button onClick={() => navigate('/invoices')} style={{ width: '190px', height: '75px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)', backdropFilter: 'blur(10px)', borderRadius: '14px', fontSize: '1.05rem', fontWeight: '700', color: '#ffffff', cursor: 'pointer' }}>File Registry</button>
              </div>
            </div>
          } />

          {/* DOCUMENT INSIGHTS DASHBOARD */}
          <Route path="/dashboard" element={
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <SubPageHeader title="Document Insights & Summaries" />
              
              {activeWorkspaceId && (
                <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                  <button 
                    onClick={() => setActiveWorkspaceId(null)}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '0.5rem 1rem', background: 'rgba(168, 85, 247, 0.2)', border: '1px solid #a855f7', borderRadius: '8px', color: '#e9d5ff', cursor: 'pointer', fontWeight: 600 }}
                  >
                    <RefreshCw size={14} /> Show All Files
                  </button>
                </div>
              )}

              {displayedCards.length === 0 ? (
                <div style={{ ...glassCardStyle, padding: '5rem 2rem', textAlign: 'center', border: '1px dashed rgba(168, 85, 247, 0.4)' }}>
                  <p style={{ color: '#94a3b8', margin: 0 }}>No documents uploaded yet. Go to Upload Nexus.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
                  {displayedCards.map((doc) => {
                    const analysis = generateExcelAnalysis(doc.rows);
                    return (
                      <div key={doc.id} style={{ ...glassCardStyle, padding: '2.5rem', display: 'flex', flexDirection: 'column', gap: '1.8rem', position: 'relative' }}>
                        
                        <div style={{ position: 'absolute', top: '1.8rem', right: '1.8rem', display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <button
                            onClick={() => setActiveWorkspaceId(doc.id)}
                            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '0.45rem 1rem', background: activeWorkspaceId === doc.id ? 'rgba(244, 63, 94, 0.25)' : 'rgba(255,255,255,0.05)', border: activeWorkspaceId === doc.id ? '1px solid #f43f5e' : '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', color: '#ffffff' }}
                          >
                            <Eye size={14} /> Isolate
                          </button>
                          <button
                            onClick={(e) => handleDeleteCardWithConfirmation(doc.id, e)}
                            style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0.5rem' }}
                          >
                            <Trash2 size={18} color="#ef4444" />
                          </button>
                        </div>

                        <div style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem', display: 'flex', justifyContent: 'between', alignItems: 'center' }}>
                          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: 0, color: '#ffffff' }}>
                            📄 File Name: {doc.fileName}
                          </h2>
                          <span style={{ marginLeft: 'auto', marginRight: '5.5rem', background: 'rgba(255,255,255,0.06)', padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.8rem', color: '#94a3b8' }}>
                            {doc.rows?.length || 0} Records Found
                          </span>
                        </div>

                        <div>
                          <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', fontWeight: 700, color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Info size={16} /> 1) What is it about?
                          </h4>
                          <p style={{ margin: 0, fontSize: '0.95rem', color: '#cbd5e1', paddingLeft: '1.5rem', lineHeight: '1.5' }}>
                            {analysis ? analysis.topic : "Data details unavailable."}
                          </p>
                        </div>

                        <div>
                          <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', fontWeight: 700, color: '#34d399', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <FileSpreadsheet size={16} /> 2) What are the columns explaining?
                          </h4>
                          <div style={{ paddingLeft: '1.5rem', marginTop: '0.8rem' }}>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                              {analysis?.columnsList.map((col, cIdx) => (
                                <span key={cIdx} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.2)', padding: '0.4rem 1rem', borderRadius: '8px', fontSize: '0.9rem', fontWeight: '600', color: '#ffffff' }}>
                                  {col}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* 3) METRICS ANALYSIS PLATFORM BLOCK */}
                        <div>
                          <h4 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem', fontWeight: 700, color: '#a855f7', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            📈 3) Value Metrics Analysis (Max vs Min)
                          </h4>
                          
                          {analysis && analysis.numericKey ? (
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', paddingLeft: '1.5rem' }}>
                              
                              {/* MAXIMUM BLOCK */}
                              <div style={{ background: 'rgba(52, 211, 153, 0.08)', border: '1px solid rgba(52, 211, 153, 0.3)', borderRadius: '10px', padding: '1.25rem' }}>
                                <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#34d399', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.5rem' }}>📈 MAXIMUM ENTRY ROW</div>
                                <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#ffffff' }}>Record</div>
                                <div style={{ fontSize: '0.9rem', color: '#cbd5e1', marginTop: '4px' }}>
                                  Highest value mapped: <strong style={{ color: '#34d399' }}>{analysis.maxRecord ? analysis.maxRecord[analysis.numericKey] : 'N/A'}</strong> (via field "{analysis.numericKey}")
                                </div>
                              </div>

                              {/* MINIMUM BLOCK */}
                              <div style={{ background: 'rgba(244, 63, 94, 0.08)', border: '1px solid rgba(244, 63, 94, 0.3)', borderRadius: '10px', padding: '1.25rem' }}>
                                <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#f43f5e', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.5rem' }}>📉 MINIMUM ENTRY ROW</div>
                                <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#ffffff' }}>Record</div>
                                <div style={{ fontSize: '0.9rem', color: '#cbd5e1', marginTop: '4px' }}>
                                  Lowest value mapped: <strong style={{ color: '#f43f5e' }}>{analysis.minRecord ? analysis.minRecord[analysis.numericKey] : 'N/A'}</strong> (via field "{analysis.numericKey}")
                                </div>
                              </div>

                            </div>
                          ) : (
                            <div style={{ paddingLeft: '1.5rem', color: '#94a3b8', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <AlertTriangle size={14} /> No comparative metrics context found for explicit numeric evaluation.
                            </div>
                          )}
                        </div>

                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          } />

          {/* UPLOAD NEXUS */}
          <Route path="/upload" element={
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <SubPageHeader title="Upload Stream Nexus" />
              <div style={{ ...glassCardStyle, padding: '2rem' }}>
                <UploadZone onUploadSuccess={handleAddNewDocument} />
              </div>
            </div>
          } />

          {/* FILE REGISTRY */}
          <Route path="/invoices" element={
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <SubPageHeader title="File Registry" />
              {documentCollection.length === 0 ? (
                <div style={{ ...glassCardStyle, padding: '4rem 2rem', textAlign: 'center' }}>
                  <p style={{ color: '#94a3b8', margin: 0 }}>No files stored in repository memory.</p>
                </div>
              ) : (
                <div style={{ ...glassCardStyle, width: '100%', overflow: 'hidden' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ background: 'rgba(168, 85, 247, 0.2)', color: '#ffffff', fontSize: '0.85rem', borderBottom: '1px solid rgba(168, 85, 247, 0.3)' }}>
                        <th style={{ padding: '1.2rem 1.5rem' }}>NAME</th>
                        <th style={{ padding: '1.2rem 1.5rem' }}>STORAGE SIZE</th>
                        <th style={{ padding: '1.2rem 1.5rem' }}>DATE MODIFIED</th>
                        <th style={{ padding: '1.2rem 1.5rem' }}>ACTION</th>
                      </tr>
                    </thead>
                    <tbody>
                      {documentCollection.map((doc) => (
                        <tr key={doc.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                          <td style={{ padding: '1.2rem 1.5rem', display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <FileSpreadsheet size={18} color="#34d399" />
                            <span style={{ fontWeight: 600 }}>{doc.fileName}</span>
                          </td>
                          <td style={{ padding: '1.2rem 1.5rem', color: '#cbd5e1' }}>{doc.fileSize}</td>
                          <td style={{ padding: '1.2rem 1.5rem', color: '#cbd5e1' }}>{doc.timestamp}</td>
                          <td style={{ padding: '1.2rem 1.5rem' }}>
                            <button
                              onClick={(e) => handleDeleteCardWithConfirmation(doc.id, e)}
                              style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
                            >
                              <Trash2 size={16} color="#f43f5e" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          } />
        </Routes>

      </main>
    </div>
  );
};

export default App;