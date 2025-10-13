import React, { useRef, useState, useEffect } from 'react';
import techpacksImg from '../assets/Techpacks.png';

const SOURCING_MANAGERS = ['Shridhar', 'Ramesh', 'Naveen'];

export default function BestSellingStyles() {
  const [step, setStep] = useState('initial');
  const [tableRows, setTableRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const fileInputRef = useRef();
  const [selectedRows, setSelectedRows] = useState([]);
  const [showManagerModal, setShowManagerModal] = useState(false);
  const [selectedManager, setSelectedManager] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [showFileSaved, setShowFileSaved] = useState(false);

  // Fetch data from database on component mount
  useEffect(() => {
    fetchBestSellingStyles();
  }, []);

  const fetchBestSellingStyles = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/best-selling-styles');
      if (!response.ok) {
        throw new Error('Failed to fetch data');
      }
      const data = await response.json();
      setTableRows(data);
      setError(null);
    } catch (err) {
      console.error('Error fetching best selling styles:', err);
      setError('Failed to load best selling styles');
      setTableRows([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (files) => {
    const file = files[0];
    if (!file) return;

    // Validate file type - now includes PDF
    const allowedTypes = [
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/csv',
      'application/pdf'
    ];
    
    if (!allowedTypes.includes(file.type) && !file.name.match(/\.(xls|xlsx|csv|pdf)$/i)) {
      setError('Please upload a valid Excel, CSV, or PDF file');
      return;
    }

    // Validate file size (50MB limit)
    if (file.size > 50 * 1024 * 1024) {
      setError('File size must be less than 50MB');
      return;
    }

    setStep('uploading');
    setUploadedFileName(file.name);
    setUploadProgress(0);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const response = await fetch('/api/best-selling-styles/upload', {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressInterval);
      setUploadProgress(100);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Upload failed');
      }

      const result = await response.json();
      
      // Refresh the data after successful upload
      await fetchBestSellingStyles();
      
      setStep('success');
      setTimeout(() => {
        setStep('table');
        setShowFileSaved(true);
        setTimeout(() => {
          setShowFileSaved(false);
        }, 2000);
      }, 2000);

    } catch (err) {
      console.error('Upload error:', err);
      setError(err.message || 'Failed to upload file');
      setStep('error');
    }
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFileUpload(files);
    }
  };

  const handleFileInputChange = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileUpload(files);
    }
  };

  const handleFileClick = () => {
    fileInputRef.current?.click();
  };

  const filteredRows = tableRows.filter(row => 
    row.styleId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    row.vendor?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    row.color?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    row.fabricType?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle row selection
  const handleSelectRow = (index) => {
    setSelectedRows(prev => prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]);
  };
  const handleSelectAll = () => {
    if (selectedRows.length === filteredRows.length) {
      setSelectedRows([]);
    } else {
      setSelectedRows(filteredRows.map((_, i) => i));
    }
  };

  // Handle submit to sourcing manager
  const handleSubmitToManager = async () => {
    const ids = selectedRows.map(i => filteredRows[i]._id);
    if (!selectedManager || ids.length === 0) return;
    try {
      await fetch('/api/best-selling-styles/assign-manager', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids, manager: selectedManager })
      });
      setShowManagerModal(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
      setSelectedRows([]);
      setSelectedManager('');
      fetchBestSellingStyles();
    } catch (err) {
      setError('Failed to assign sourcing manager');
    }
  };

  // Handle per-row sourcing manager change
  const handleManagerChange = async (row, newManager) => {
    try {
      await fetch('/api/best-selling-styles/assign-manager', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: [row._id], manager: newManager })
      });
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2000);
      fetchBestSellingStyles();
    } catch (err) {
      setError('Failed to assign sourcing manager');
    }
  };

  const centerBox = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '75vh',
    width: '1250px',
    background: '#fff',
    borderRadius: 18,
    boxShadow: '0 2px 16px #0001',
    margin: '48px auto',
    maxWidth: '125vw',
    minHeight: '520px',
    padding: '32px 32px',
  };

  // Initial state - show when no data exists
  if (step === 'initial' && tableRows.length === 0 && !loading) {
    return (
      <div style={centerBox}>
        <img
          src={techpacksImg}
          alt="Best Selling Styles"
          style={{ width: 310, height: 410, objectFit: 'contain', marginBottom: 24 }}
        />
        <h2 style={{ fontWeight: 700, fontSize: 28, marginBottom: 12 }}>No Best Selling Styles Yet</h2>
        <p style={{ color: '#888', textAlign: 'center', maxWidth: 420, fontSize: 16, marginBottom: 32 }}>
          Start by uploading your best selling styles Excel sheet to view and manage your top-performing styles. Track progress, assign sourcing managers, and streamline your inventory management.
        </p>
        <button
          style={{
            marginTop: 8,
            background: '#1976d2',
            color: '#fff',
            border: 'none',
            borderRadius: 8,
            padding: '12px 36px',
            fontSize: 18,
            cursor: 'pointer',
            fontWeight: 500,
          }}
          onClick={() => setStep('uploadPrompt')}
        >
          Upload File
        </button>
      </div>
    );
  }
             
  // Upload prompt
  if (step === 'uploadPrompt') {
    return (
      <div style={centerBox}>
        <div
          style={{
            border: '2px dashed #1976d2',
            borderRadius: 12,
            padding: '48px 0',
            width: 400,
            textAlign: 'center',
            marginBottom: 24,
          }}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          <div style={{ fontSize: 60, color: '#1976d2' }}>📄</div>
          <div style={{ fontWeight: 500, fontSize: 18, margin: '16px 0' }}>
            Drag & drop a Best Selling Styles file,
            <br />
            <span
              style={{ color: '#1976d2', cursor: 'pointer', textDecoration: 'underline' }}
              onClick={handleFileClick}
            >
              or click to upload
            </span>
          </div>
          <div style={{ color: '#888', fontSize: 14 }}>
            The file should be .csv, .xls, .xlsx, or .pdf and &lt; 50MB in size.
          </div>
          <input
            type="file"
            ref={fileInputRef}
            style={{ display: 'none' }}
            onChange={handleFileInputChange}
            accept=".csv,.xls,.xlsx,.pdf"
          />
        </div>
        <div style={{ color: '#1976d2', fontSize: 14, cursor: 'pointer' }}>
          <a
            href="/api/best-selling-styles/sample"
            style={{ color: '#1976d2', textDecoration: 'underline' }}
            download="best-selling-styles-sample.xlsx"
          >
            Download Sample File
          </a>
        </div>
        <button
          style={{
            marginTop: 32,
            background: '#1976d2',
            color: '#fff',
            border: 'none',
            borderRadius: 6,
            padding: '10px 28px',
            fontSize: 16,
            cursor: 'pointer',
          }}
          onClick={handleFileClick}
        >
          Choose File
        </button>
      </div>
    );
  }

  // Uploading state
  if (step === 'uploading') {
    return (
      <div style={centerBox}>
        <div
          style={{
            width: 400,
            background: '#f5f5f5',
            borderRadius: 12,
            padding: 32,
            textAlign: 'center',
          }}
        >
          <div style={{ fontWeight: 500, fontSize: 18, marginBottom: 16 }}>
            {uploadedFileName}
          </div>
          <div
            style={{
              width: '100%',
              height: 8,
              background: '#e0e0e0',
              borderRadius: 4,
              marginBottom: 16,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${uploadProgress}%`,
                height: '100%',
                background: '#1976d2',
                transition: 'width 0.3s ease',
              }}
            />
          </div>
          <div style={{ color: '#888', fontSize: 14 }}>
            {uploadProgress < 100 ? 'File Uploading...' : 'Processing file...'}
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (step === 'error') {
    return (
      <div style={centerBox}>
        <div
          style={{
            width: 400,
            background: '#fee',
            borderRadius: 12,
            padding: 32,
            textAlign: 'center',
            border: '1px solid #fcc',
          }}
        >
          <div style={{ fontSize: 60, color: '#c33' }}>❌</div>
          <div style={{ fontWeight: 500, fontSize: 18, margin: '16px 0', color: '#c33' }}>
            Upload Failed
          </div>
          <div style={{ color: '#666', fontSize: 14, marginBottom: 24 }}>
            {error}
          </div>
          <button
            style={{
              background: '#1976d2',
              color: '#fff',
              border: 'none',
              borderRadius: 6,
              padding: '10px 28px',
              fontSize: 16,
              cursor: 'pointer',
            }}
            onClick={() => setStep('uploadPrompt')}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Success state
  if (step === 'success') {
    return (
      <div style={centerBox}>
        <div
          style={{
            width: 400,
            background: '#e6f9ed',
            borderRadius: 12,
            padding: 32,
            textAlign: 'center',
            border: '1px solid #a6f4c5',
          }}
        >
          <div style={{ fontSize: 60, color: '#1a7f37' }}>✅</div>
          <div style={{ fontWeight: 500, fontSize: 18, margin: '16px 0', color: '#1a7f37' }}>
            File Uploaded Successfully!
          </div>
          <div style={{ color: '#666', fontSize: 14 }}>
            Redirecting to table view...
          </div>
        </div>
      </div>
    );
  }

  // File Saved Successfully popup
  {showFileSaved && (
    <div
      style={{
        position: 'fixed',
        top: 24,
        right: 24,
        background: '#e6f9ed',
        color: '#1a7f37',
        borderRadius: 8,
        padding: '12px 24px',
        fontWeight: 500,
        zIndex: 1000,
        boxShadow: '0 2px 8px #0001',
      }}
    >
      ✔ File Saved Successfully
    </div>
  )}

  // Table view - show when data exists or after successful upload
  const thStyle = {
    padding: '10px 8px',
    fontWeight: 600,
    fontSize: 15,
    borderBottom: '2px solid #e0e0e0',
    textAlign: 'left',
  };
  
  const tdStyle = {
    padding: '10px 8px',
    fontSize: 15,
    color: '#222',
  };
  
  const navBtnStyle = {
    background: '#f5f5f5',
    border: '1px solid #ccc',
    borderRadius: 6,
    padding: '6px 18px',
    fontSize: 15,
    marginLeft: 8,
    cursor: 'pointer',
  };

  return (
    <div style={{ margin: '10px auto', width: '1250px', maxWidth: '125vw', padding: '16px 32px' }}>
      {/* Header with upload button */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>Best Selling Styles</h1>
          <p style={{ color: '#6B7280', fontSize: 16 }}>
            {tableRows.length > 0 
              ? `Showing ${filteredRows.length} of ${tableRows.length} styles`
              : 'No styles uploaded yet'
            }
          </p>
        </div>
        <button
          style={{
            background: '#1976d2',
            color: '#fff',
            border: 'none',
            borderRadius: 8,
            padding: '12px 24px',
            fontSize: 16,
            cursor: 'pointer',
            fontWeight: 500,
          }}
          onClick={() => setStep('uploadPrompt')}
        >
          Upload New File
        </button>
      </div>

      {/* Loading state */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <div style={{ fontSize: 18, color: '#666' }}>Loading best selling styles...</div>
        </div>
      )}

      {/* Error state */}
      {error && !loading && (
        <div
          style={{
            background: '#fee',
            color: '#c33',
            borderRadius: 8,
            padding: '12px 24px',
            marginBottom: 24,
            fontWeight: 500,
            display: 'inline-block',
          }}
        >
          ❌ {error}
        </div>
      )}

      {/* Success popup for sourcing manager assignment */}
      {showSuccess && (
        <div style={{
          position: 'fixed',
          top: 24,
          right: 24,
          background: '#e6f9ed',
          color: '#1a7f37',
          borderRadius: 8,
          padding: '12px 24px',
          fontWeight: 500,
          zIndex: 1000,
          boxShadow: '0 2px 8px #0001',
        }}>
          ✔ Styles Successfully assigned to Sourcing manager
        </div>
      )}

      {/* Table */}
      {!loading && tableRows.length > 0 && (
        <div
          style={{
            background: '#fff',
            borderRadius: 12,
            boxShadow: '0 2px 8px #0001',
            padding: 32,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
            <input
              type="text"
              placeholder="Search styles..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                padding: '8px 16px',
                borderRadius: 6,
                border: '1px solid #ccc',
                width: 240,
                fontSize: 16,
              }}
            />
            <button
              style={{
                background: '#f5f5f5',
                border: '1px solid #ccc',
                borderRadius: 6,
                padding: '8px 20px',
                fontSize: 16,
                cursor: 'pointer',
              }}
            >
              FILTER
            </button>
          </div>
          
          {filteredRows.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
              No styles found matching your search criteria.
            </div>
          ) : (
            <>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f5f5f5' }}>
                  <th style={thStyle}><input type="checkbox" checked={selectedRows.length === filteredRows.length && filteredRows.length > 0} onChange={handleSelectAll} /></th>
                  <th style={thStyle}>Style ID</th>
                  <th style={thStyle}>Vendor Article No</th>
                  <th style={thStyle}>Sourcing Manager</th>
                  <th style={thStyle}>Color</th>
                  <th style={thStyle}>Style Patterns</th>
                  <th style={thStyle}>Fabric Type</th>
                  <th style={thStyle}>Fabric Content</th>
                  <th style={thStyle}>GSM</th>
                  <th style={thStyle}>Target Cost</th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((row, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={tdStyle}><input type="checkbox" checked={selectedRows.includes(i)} onChange={() => handleSelectRow(i)} /></td>
                    <td style={tdStyle}>{row.styleId || '-'}</td>
                    <td style={tdStyle}>{row.vendor || '-'}</td>
                    <td style={tdStyle}>{row.manager || '-'}</td>
                    <td style={tdStyle}>{row.color || '-'}</td>
                    <td style={tdStyle}>{row.pattern || '-'}</td>
                    <td style={tdStyle}>{row.fabricType || '-'}</td>
                    <td style={tdStyle}>{row.fabricContent || '-'}</td>
                    <td style={tdStyle}>{row.gsm || '-'}</td>
                    <td style={tdStyle}>{row.targetCost || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24 }}>
              <div>
                <span>{selectedRows.length} Selected</span>
              </div>
              <button
                style={{ ...navBtnStyle, background: '#1976d2', color: '#fff' }}
                disabled={selectedRows.length === 0}
                onClick={() => setShowManagerModal(true)}
              >
                Submit to Sourcing Manager
              </button>
            </div>
            {/* Modal for sourcing manager selection */}
            {showManagerModal && (
              <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                background: 'rgba(0,0,0,0.2)',
                zIndex: 1000,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <div style={{ background: '#fff', borderRadius: 12, padding: 32, minWidth: 340, boxShadow: '0 2px 16px #0002', position: 'relative' }}>
                  <button onClick={() => setShowManagerModal(false)} style={{ position: 'absolute', top: 12, right: 12, background: 'none', border: 'none', fontSize: 22, cursor: 'pointer' }}>×</button>
                  <div style={{ fontWeight: 600, fontSize: 18, marginBottom: 18 }}>Sourcing Manager</div>
                  <select value={selectedManager} onChange={e => setSelectedManager(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: 6, border: '1px solid #ccc', fontSize: 16, marginBottom: 24 }}>
                    <option value="">Select Sourcing Manager</option>
                    {SOURCING_MANAGERS.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                  <div style={{ display: 'flex', gap: 12 }}>
                    <button
                      style={{ flex: 1, background: '#c00', color: '#fff', border: 'none', borderRadius: 8, padding: '12px 0', fontSize: 16, fontWeight: 500, cursor: 'pointer' }}
                      onClick={() => {/* TODO: implement delete selected rows */}}
                      disabled={selectedRows.length === 0}
                    >
                      Delete
                    </button>
                    <button
                      style={{ flex: 2, background: '#1976d2', color: '#fff', border: 'none', borderRadius: 8, padding: '12px 0', fontSize: 16, fontWeight: 500, cursor: 'pointer' }}
                      disabled={!selectedManager}
                      onClick={handleSubmitToManager}
                    >
                      Submit to Sourcing Manager
                    </button>
                  </div>
                </div>
              </div>
            )}
            </>
          )}
          
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24 }}>
            <div>
              Page Size{' '}
              <select style={{ padding: '4px 8px', borderRadius: 4 }}>
                <option>10</option>
                <option>20</option>
                <option>50</option>
              </select>
            </div>
            <div>
              <button style={navBtnStyle}>Previous</button>
              <button style={navBtnStyle}>Next</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 