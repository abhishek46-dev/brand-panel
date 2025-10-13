import React, { useState, useRef, useEffect } from 'react';
import DocumentIcon from '../assets/DocumentIcon';

const UploadAssortmentPlan = ({ onBack, onComplete }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    season: '',
    articleType: '',
    gender: ''
  });
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const fileInputRef = useRef(null);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleContinue = () => {
    if (currentStep === 1) {
      setCurrentStep(2);
    } else if (currentStep === 2 && uploadedFiles.length > 0) {
      setShowSuccess(true);
      onComplete();
    }
  };

  const handleFileUpload = async (files) => {
    const file = files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('season', formData.season || '');
    // You can add more fields as needed
    const res = await fetch('/api/assortment-plans/upload', {
      method: 'POST',
      body: formData,
    });
    if (res.ok) {
      setShowSuccess(true);
      onComplete();
    } else {
      alert('Failed to upload file');
    }
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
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

  const handleRemoveFile = (index) => {
    setUploadedFiles(files => files.filter((_, i) => i !== index));
  };

  const renderInputDetails = () => (
    <div style={{ padding: '24px 0' }}>
      <h2 style={{ fontSize: '20px', marginBottom: '24px' }}>Please select the following details to continue</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', maxWidth: '800px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '8px', color: '#374151' }}>Season</label>
          <select 
            value={formData.season}
            onChange={(e) => handleInputChange('season', e.target.value)}
            style={{
              width: '100%',
              padding: '8px 12px',
              border: '1px solid #E5E7EB',
              borderRadius: '6px',
              backgroundColor: '#fff'
            }}
          >
            <option value="">Select</option>
            <option value="AW 2025">AW 2025</option>
            <option value="SS 25">SS 25</option>
          </select>
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '8px', color: '#374151' }}>Article Type</label>
          <select 
            value={formData.articleType}
            onChange={(e) => handleInputChange('articleType', e.target.value)}
            style={{
              width: '100%',
              padding: '8px 12px',
              border: '1px solid #E5E7EB',
              borderRadius: '6px',
              backgroundColor: '#fff'
            }}
          >
            <option value="">Select</option>
            <option value="Tshirts">Tshirts</option>
            <option value="Shirts">Shirts</option>
          </select>
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '8px', color: '#374151' }}>Gender</label>
          <select 
            value={formData.gender}
            onChange={(e) => handleInputChange('gender', e.target.value)}
            style={{
              width: '100%',
              padding: '8px 12px',
              border: '1px solid #E5E7EB',
              borderRadius: '6px',
              backgroundColor: '#fff'
            }}
          >
            <option value="">Select</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
        </div>
      </div>
    </div>
  );

  const renderUploadFiles = () => (
    <div style={{ padding: '24px 0' }}>
      {uploadedFiles.length === 0 ? (
        <div 
          style={{
            border: `2px dashed ${isDragging ? '#0066FF' : '#E5E7EB'}`,
            borderRadius: '8px',
            padding: '40px',
            textAlign: 'center',
            backgroundColor: '#fff',
            transition: 'border-color 0.2s ease'
          }}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          <div style={{ marginBottom: '16px' }}>
            <DocumentIcon width={48} color="#0066FF" />
          </div>
          <p style={{ marginBottom: '8px' }}>Drag & drop one or more Assortment Plan files,</p>
          <p style={{ marginBottom: '16px' }}>or <span style={{ color: '#0066FF', cursor: 'pointer' }} onClick={handleFileClick}>click to upload</span></p>
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileInputChange}
            style={{ display: 'none' }}
            multiple
            accept=".csv,.xlsx,.xls,.pdf"
          />
          <p style={{ color: '#6B7280', fontSize: '14px' }}>
            The Assortment file should have the same format as the sample file.<br />
            The file type should be .csv, .xls, .xlsx or .zip and should be less than 50MB in size.
          </p>
        </div>
      ) : (
        <div>
          {uploadedFiles.map((file, index) => (
            <div key={index} style={{
              backgroundColor: '#fff',
              border: '1px solid #E5E7EB',
              borderRadius: '8px',
              padding: '16px',
              marginBottom: '16px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div>
                  <h3 style={{ fontSize: '16px', marginBottom: '4px' }}>{file.name}</h3>
                  <p style={{ color: '#6B7280', fontSize: '14px' }}>Uploaded on {file.uploadDate} · {file.size}</p>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button style={{ padding: '8px', border: 'none', background: 'none', cursor: 'pointer' }}>↓</button>
                  <button 
                    onClick={() => handleRemoveFile(index)}
                    style={{ padding: '8px', border: 'none', background: 'none', cursor: 'pointer' }}
                  >
                    ×
                  </button>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '24px' }}>
                <div>
                  <p style={{ color: '#6B7280', fontSize: '14px', marginBottom: '4px' }}>TECHPACKS UPLOADED</p>
                  <p style={{ fontSize: '16px', fontWeight: '500' }}>{file.techpacksUploaded}</p>
                </div>
                <div>
                  <p style={{ color: '#22C55E', fontSize: '14px', marginBottom: '4px' }}>TECH PACKS SUCCESSFUL</p>
                  <p style={{ fontSize: '16px', fontWeight: '500', color: '#22C55E' }}>{file.techpacksSuccessful}</p>
                </div>
              </div>
            </div>
          ))}
          <button 
            onClick={handleFileClick}
            style={{
              color: '#0066FF',
              background: 'none',
              border: 'none',
              padding: '8px 16px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            Upload New File
          </button>
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileInputChange}
            style={{ display: 'none' }}
            multiple
            accept=".csv,.xlsx,.xls,.pdf"
          />
        </div>
      )}
    </div>
  );

  const renderSuccess = () => (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '60vh',
      padding: '48px 0',
      backgroundColor: '#fff',
      borderRadius: '8px',
      border: '1px solid #E5E7EB'
    }}>
      <div style={{
        width: '48px',
        height: '48px',
        borderRadius: '50%',
        backgroundColor: '#22C55E',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '24px'
      }}>
        <span style={{ color: '#fff', fontSize: '24px' }}>✓</span>
      </div>
      <h2 style={{ 
        fontSize: '20px', 
        marginBottom: '8px',
        color: '#111827',
        fontWeight: '500'
      }}>Your file has been saved successfully</h2>
      <button
        onClick={onBack}
        style={{
          padding: '8px 16px',
          backgroundColor: '#0066FF',
          color: '#fff',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer',
          marginTop: '24px',
          fontSize: '14px'
        }}
      >
        Go to Assortment Plan
      </button>
    </div>
  );

  if (showSuccess) {
    return renderSuccess();
  }

  return (
    <div style={{ padding: '32px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}>←</button>
            <span style={{ color: '#6B7280' }}>All Assortments Plans</span>
            <span style={{ color: '#6B7280' }}>/</span>
            <span>Upload Assortment Plan</span>
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: '600' }}>Upload Assortment Plan</h1>
        </div>
        <button
          style={{
            color: '#0066FF',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          <span>CHECK PAST UPLOADS</span>
        </button>
      </div>

      <div style={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #E5E7EB' }}>
        <div style={{ borderBottom: '1px solid #E5E7EB', padding: '16px 24px' }}>
          <div style={{ display: 'flex', gap: '48px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: currentStep === 1 ? '#0066FF' : '#6B7280' }}>
              <div style={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                border: `2px solid ${currentStep === 1 ? '#0066FF' : '#E5E7EB'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: currentStep === 1 ? '#0066FF' : '#6B7280'
              }}>
                1
              </div>
              <span>Input Details</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: currentStep === 2 ? '#0066FF' : '#6B7280' }}>
              <div style={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                border: `2px solid ${currentStep === 2 ? '#0066FF' : '#E5E7EB'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: currentStep === 2 ? '#0066FF' : '#6B7280'
              }}>
                2
              </div>
              <span>Upload Files</span>
            </div>
          </div>
        </div>

        <div style={{ padding: '24px' }}>
          {currentStep === 1 && renderInputDetails()}
          {currentStep === 2 && renderUploadFiles()}
        </div>

        <div style={{ 
          borderTop: '1px solid #E5E7EB', 
          padding: '16px 24px',
          display: 'flex',
          justifyContent: 'space-between'
        }}>
          <button
            onClick={onBack}
            style={{
              padding: '8px 16px',
              backgroundColor: '#fff',
              border: '1px solid #E5E7EB',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            Go back
          </button>
          <button
            onClick={handleContinue}
            disabled={currentStep === 1 && (!formData.season || !formData.articleType || !formData.gender)}
            style={{
              padding: '8px 16px',
              backgroundColor: '#0066FF',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              opacity: currentStep === 1 && (!formData.season || !formData.articleType || !formData.gender) ? 0.5 : 1
            }}
          >
            {currentStep === 1 ? 'Continue' : 'Save File'}
          </button>
        </div>
      </div>
    </div>
  );
};

const DetailView = ({ planId, onBack }) => {
  const [plan, setPlan] = useState(null);

  useEffect(() => {
    fetch(`/api/assortment-plans/${planId}`)
      .then(res => res.json())
      .then(data => setPlan(data));
  }, [planId]);

  if (!plan) return <div>Loading...</div>;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
        <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}>←</button>
        <span style={{ color: '#6B7280' }}>All Assortments Plans</span>
        <span style={{ color: '#6B7280' }}>/</span>
        <span>Assortment Plan {planId}</span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '600' }}>Assortment Plan {planId}</h1>
        <div style={{ display: 'flex', gap: '16px' }}>
          <button style={{ padding: '8px 16px', border: '1px solid #E5E7EB', borderRadius: '6px', backgroundColor: '#fff' }}>
            FILTER
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input 
              type="text" 
              placeholder="Search Assortment"
              style={{
                padding: '8px 12px',
                border: '1px solid #E5E7EB',
                borderRadius: '6px',
                width: '200px'
              }}
            />
          </div>
        </div>
      </div>

      <div style={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #E5E7EB', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #E5E7EB' }}>
              <th style={{ padding: '12px 16px', textAlign: 'left' }}>Category ↓</th>
              <th style={{ padding: '12px 16px', textAlign: 'left' }}>Range ↓</th>
              <th style={{ padding: '12px 16px', textAlign: 'left' }}>MRP</th>
              <th style={{ padding: '12px 16px', textAlign: 'left' }}>MIX</th>
              <th style={{ padding: '12px 16px', textAlign: 'left' }}>ASRP</th>
              <th style={{ padding: '12px 16px', textAlign: 'left' }}>PP Segment ↓</th>
              <th style={{ padding: '12px 16px', textAlign: 'left' }}>Basic/Fashion ↓</th>
              <th style={{ padding: '12px 16px', textAlign: 'left' }}>Discount</th>
              <th style={{ padding: '12px 16px', textAlign: 'left' }}>DEPTH</th>
              <th style={{ padding: '12px 16px', textAlign: 'left' }}>QTY</th>
            </tr>
          </thead>
          <tbody>
            {plan.details.map((row, index) => (
              <tr key={index} style={{ borderBottom: '1px solid #E5E7EB' }}>
                <td style={{ padding: '12px 16px' }}>{row.category}</td>
                <td style={{ padding: '12px 16px' }}>{row.range}</td>
                <td style={{ padding: '12px 16px' }}>{row.mrp}</td>
                <td style={{ padding: '12px 16px' }}>{row.mix}</td>
                <td style={{ padding: '12px 16px' }}>{row.asrp}</td>
                <td style={{ padding: '12px 16px' }}>{row.ppSegment}</td>
                <td style={{ padding: '12px 16px' }}>{row.basicFashion}</td>
                <td style={{ padding: '12px 16px' }}>{row.discount}</td>
                <td style={{ padding: '12px 16px' }}>{row.depth}</td>
                <td style={{ padding: '12px 16px' }}>{row.qty}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>Page Size</span>
          <select style={{ padding: '4px 8px', border: '1px solid #E5E7EB', borderRadius: '4px' }}>
            <option>10</option>
            <option>20</option>
            <option>50</option>
          </select>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button style={{ padding: '4px 12px', border: '1px solid #E5E7EB', borderRadius: '4px', backgroundColor: '#fff' }}>Previous</button>
          <button style={{ padding: '4px 12px', border: '1px solid #E5E7EB', borderRadius: '4px', backgroundColor: '#fff' }}>Next</button>
        </div>
      </div>
    </div>
  );
};

const AssortmentPlans = () => {
  const [view, setView] = useState('list');
  const [selectedPlanId, setSelectedPlanId] = useState(null);
  const [plans, setPlans] = useState([]);

  useEffect(() => {
    fetch('/api/assortment-plans')
      .then(res => res.json())
      .then(data => setPlans(data));
  }, []);

  const renderMainView = () => (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '600', marginBottom: '8px' }}>Assortment Plan</h1>
          <p style={{ color: '#666666', fontSize: '14px' }}>Plan and structure your product mix across categories and timelines.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '14px', color: '#6B7280' }}>SEASON</span>
            <select style={{
              padding: '8px 12px',
              border: '1px solid #E5E7EB',
              borderRadius: '6px',
              backgroundColor: '#fff'
            }}>
              <option>SS 25</option>
              <option>AW 25</option>
            </select>
          </div>
          <button
            onClick={() => setView('upload')}
            style={{
              padding: '8px 16px',
              backgroundColor: '#0066FF',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            Upload Assortment Plan
          </button>
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
        gap: '24px'
      }}>
        {plans.map((plan) => (
          <div
            key={plan.id}
            onClick={() => {
              setSelectedPlanId(plan.id);
              setView('detail');
            }}
            style={{
              backgroundColor: '#fff',
              borderRadius: '8px',
              border: '1px solid #E5E7EB',
              padding: '24px',
              cursor: 'pointer',
              transition: 'transform 0.2s ease',
              ':hover': {
                transform: 'scale(1.02)'
              }
            }}
          >
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '24px'
            }}>
              <DocumentIcon width={32} color="#0066FF" />
              <span style={{ color: '#6B7280' }}>→</span>
            </div>
            <h3 style={{ fontSize: '16px', marginBottom: '16px' }}>Assortment Plan {plan.id}</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <p style={{ color: '#6B7280', fontSize: '12px', marginBottom: '4px' }}>SEASON</p>
                <p style={{ fontSize: '14px' }}>{plan.season}</p>
              </div>
              <div>
                <p style={{ color: '#6B7280', fontSize: '12px', marginBottom: '4px' }}>ADDED DATE</p>
                <p style={{ fontSize: '14px' }}>{plan.addedDate}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );

  if (view === 'detail') {
    return (
      <div style={{ padding: '32px' }}>
        <DetailView planId={selectedPlanId} onBack={() => setView('list')} />
      </div>
    );
  }

  if (view === 'list') {
    return (
      <div style={{ padding: '32px' }}>
        {renderMainView()}
      </div>
    );
  }

  return (
    <div style={{ padding: '32px' }}>
      <UploadAssortmentPlan 
        onBack={() => {
          setView('list');
        }}
        onComplete={() => {}}
      />
    </div>
  );
};

export default AssortmentPlans;