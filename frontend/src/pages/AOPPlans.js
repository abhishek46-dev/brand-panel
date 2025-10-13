import React, { useState, useEffect } from 'react';

export default function AOPPlans() {
  const [view, setView] = useState('list');
  const [season, setSeason] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [step, setStep] = useState(1);
  const [showSuccess, setShowSuccess] = useState(false);
  const [plans, setPlans] = useState([]);
  const [files, setFiles] = useState([]);
  const [selectedPlanId, setSelectedPlanId] = useState(null);

  useEffect(() => {
    fetch('/api/aop-plans')
      .then(res => res.json())
      .then(data => setPlans(data));
  }, []);

  useEffect(() => {
    if (selectedPlanId) {
      fetch(`/api/aop-plan-files/${selectedPlanId}`)
        .then(res => res.json())
        .then(data => setFiles(data));
    }
  }, [selectedPlanId]);

  // Step 1: List view
  if (view === 'list') {
    return (
      <div style={{ padding: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: 700, marginBottom: 4 }}>AOP Plans</h1>
            <p style={{ color: '#666', fontSize: 16, marginBottom: 0 }}>
              Set your annual operating plan to align sourcing with seasonal business goals.
            </p>
          </div>
          <button
            style={{ padding: '10px 22px', background: '#2563EB', color: '#fff', border: 'none', borderRadius: 6, fontWeight: 600, fontSize: 15, cursor: 'pointer' }}
            onClick={() => { setView('upload'); setStep(1); setSeason(''); setUploadedFiles([]); setShowSuccess(false); }}
          >
            Upload AOP Plan
          </button>
        </div>
        <div style={{ background: '#fff', borderRadius: 12, padding: 24, marginTop: 24 }}>
          <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
            <input type="text" placeholder="Search AOP Plan" style={{ padding: '10px 14px', borderRadius: 6, border: '1px solid #E5E7EB', width: 240, marginBottom: 0 }} />
            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 15, color: '#6B7280' }}>SEASON</span>
              <select style={{ padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 6, background: '#fff' }}>
                <option>SS 25</option>
                <option>AW 25</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 24, marginTop: 32 }}>
            {plans.map(plan => (
              <div key={plan.id} style={{ background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px #0001', padding: 24, minWidth: 260, flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                  <span style={{ fontSize: 22, background: '#E0E7FF', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>👤</span>
                  <span style={{ fontWeight: 600 }}>{plan.name}</span>
                  <button style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', fontSize: 18 }}>→</button>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#6B7280', marginTop: 16 }}>
                  <div>
                    <div style={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: 4 }}>❄ SEASON</div>
                    <div style={{ fontWeight: 700 }}>{plan.season}</div>
                  </div>
                  <div>
                    <div style={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: 4 }}>📅 ADDED DATE</div>
                    <div style={{ fontWeight: 700 }}>{plan.addedDate}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Step 2: Upload wizard
  if (view === 'upload') {
    // Success state
    if (showSuccess) {
      return (
        <div style={{ padding: '32px' }}>
          <div style={{ background: '#fff', borderRadius: 12, padding: 48, textAlign: 'center', maxWidth: 600, margin: '60px auto' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
              <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#E6F9ED', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
                <span style={{ color: '#22C55E', fontSize: 48 }}>✓</span>
              </div>
              <h2 style={{ fontWeight: 600, fontSize: 22, marginBottom: 8 }}>Your file have been saved Successfully</h2>
              <p style={{ color: '#666', fontSize: 16 }}>You can track status from AOP Plan of the designs</p>
              <button
                style={{ padding: '10px 24px', background: '#2563EB', color: '#fff', border: 'none', borderRadius: 6, fontWeight: 600, fontSize: 15, cursor: 'pointer', marginTop: 16 }}
                onClick={() => setView('list')}
              >
                Go to AOP Plan
              </button>
            </div>
          </div>
        </div>
      );
    }

    // Stepper
    const renderStepper = () => (
      <div style={{ display: 'flex', alignItems: 'center', gap: 32, marginBottom: 32, marginTop: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontWeight: 600, color: step === 1 ? '#FACC15' : '#22C55E' }}>
            <input type="radio" checked={step === 1} readOnly style={{ accentColor: step === 1 ? '#FACC15' : '#22C55E' }} />
          </span>
          <span style={{ fontWeight: 600, color: step === 1 ? '#FACC15' : '#22C55E' }}>Input Details</span>
        </div>
        <div style={{ flex: 1, height: 4, background: step === 1 ? '#FACC15' : '#22C55E', borderRadius: 2, transition: 'background 0.2s' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontWeight: 600, color: step === 2 ? '#FACC15' : step > 2 ? '#22C55E' : '#6B7280' }}>
            <input type="radio" checked={step === 2} readOnly style={{ accentColor: step === 2 ? '#FACC15' : step > 2 ? '#22C55E' : '#6B7280' }} />
          </span>
          <span style={{ fontWeight: 600, color: step === 2 ? '#FACC15' : step > 2 ? '#22C55E' : '#6B7280' }}>Upload Files</span>
        </div>
      </div>
    );

    // Step 1: Input Details
    if (step === 1) {
      return (
        <div style={{ padding: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24 }}>
            <button onClick={() => setView('list')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: '#2563EB', fontWeight: 600 }}>AOP Plans</button>
            <span style={{ color: '#6B7280' }}>/</span>
            <span style={{ color: '#6B7280' }}>Upload AOP Plan</span>
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: 700, marginBottom: 8 }}>Upload AOP Plan</h1>
          {renderStepper()}
          <div style={{ background: '#fff', borderRadius: 12, padding: 32, marginTop: 16 }}>
            <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 24 }}>Please select the following details to continue</h2>
            <div style={{ maxWidth: 400 }}>
              <label style={{ display: 'block', marginBottom: 8, color: '#374151', fontWeight: 500 }}>Season</label>
              <select
                value={season}
                onChange={e => setSeason(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', border: '1px solid #E5E7EB', borderRadius: 6, background: '#fff', fontSize: 16 }}
              >
                <option value="">Select</option>
                <option value="SS 25">SS 25</option>
                <option value="AW 25">AW 25</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 32 }}>
            <button
              style={{ padding: '10px 32px', background: '#A7B6C8', color: '#fff', border: 'none', borderRadius: 6, fontWeight: 600, fontSize: 16, cursor: season ? 'pointer' : 'not-allowed', opacity: season ? 1 : 0.5 }}
              disabled={!season}
              onClick={() => setStep(2)}
            >
              Continue
            </button>
          </div>
        </div>
      );
    }

    // Step 2: Upload Files
    if (step === 2) {
      return (
        <div style={{ padding: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24 }}>
            <button onClick={() => setView('list')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: '#2563EB', fontWeight: 600 }}>AOP Plans</button>
            <span style={{ color: '#6B7280' }}>/</span>
            <span style={{ color: '#6B7280' }}>Upload AOP Plan</span>
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: 700, marginBottom: 8 }}>Upload AOP Plan</h1>
          {renderStepper()}
          <div style={{ background: '#fff', borderRadius: 12, padding: 32, marginTop: 16 }}>
            <div style={{ border: '2px dashed #2563EB', borderRadius: 12, padding: 48, textAlign: 'center', background: '#F9FAFB', marginBottom: 24 }}>
              <div style={{ marginBottom: 16 }}>
                <span style={{ fontSize: 64, color: '#2563EB' }}>📄</span>
              </div>
              <p style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>Drag & drop an AOP file,<br />or <span style={{ color: '#2563EB', cursor: 'pointer', textDecoration: 'underline' }}>click to upload</span></p>
              <input
                type="file"
                style={{ display: 'none' }}
                multiple
                accept=".csv,.xlsx,.xls,.pdf,.svg,.png"
                onChange={e => setUploadedFiles(Array.from(e.target.files))}
                id="aop-upload-input"
              />
              <p style={{ color: '#6B7280', fontSize: 15, marginTop: 12 }}>
                The AOP file should have the same format as the sample file.<br />The file type should be .csv, .xls, .xlsx, .zip or .pdf and should be &lt; 50MB in size.
              </p>
              <div style={{ marginTop: 18 }}>
                <a href="#" style={{ color: '#2563EB', fontWeight: 500, fontSize: 15, textDecoration: 'underline' }}>Download Sample File</a>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <button
                style={{ padding: '10px 32px', background: '#2563EB', color: '#fff', border: 'none', borderRadius: 6, fontWeight: 600, fontSize: 16, cursor: 'pointer' }}
                onClick={() => setStep(3)}
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      );
    }

    // Step 3: File Review (hardcoded files)
    if (step === 3) {
      return (
        <div style={{ padding: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24 }}>
            <button onClick={() => setView('list')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: '#2563EB', fontWeight: 600 }}>AOP Plans</button>
            <span style={{ color: '#6B7280' }}>/</span>
            <span style={{ color: '#6B7280' }}>Upload AOP Plan</span>
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: 700, marginBottom: 8 }}>Upload AOP Plan</h1>
          {renderStepper()}
          <div style={{ background: '#fff', borderRadius: 12, padding: 32, marginTop: 16 }}>
            <div style={{ display: 'flex', gap: 24 }}>
              {files.map((file, idx) => (
                <div key={idx} style={{ background: '#F9FAFB', borderRadius: 12, padding: 24, flex: 1, minWidth: 260, border: '1px solid #E5E7EB' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <span style={{ fontSize: 32, color: '#2563EB' }}>📄</span>
                    <span style={{ fontWeight: 600 }}>{file.name}</span>
                    <button style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', fontSize: 18 }}>⬇</button>
                    <button style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: '#EF4444' }}>🗑</button>
                  </div>
                  <div style={{ color: '#6B7280', fontSize: 14, marginBottom: 8 }}>Uploaded on {file.uploadedOn} · {file.size}</div>
                  <div style={{ display: 'flex', gap: 24, marginTop: 12 }}>
                    <div>
                      <div style={{ color: '#6B7280', fontSize: 13, marginBottom: 2 }}>TECHPACKS UPLOADED</div>
                      <div style={{ fontWeight: 600, fontSize: 16 }}>{file.techpacksUploaded}</div>
                    </div>
                    <div>
                      <div style={{ color: '#22C55E', fontSize: 13, marginBottom: 2 }}>TECH PACKS SUCCESSFUL</div>
                      <div style={{ fontWeight: 600, fontSize: 16, color: '#22C55E' }}>{file.techpacksSuccessful}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 32, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button style={{ padding: '10px 24px', background: '#fff', border: '1px solid #2563EB', color: '#2563EB', borderRadius: 6, fontWeight: 600, fontSize: 15, cursor: 'pointer' }}>
                Upload New File
              </button>
              <button
                style={{ padding: '10px 32px', background: '#2563EB', color: '#fff', border: 'none', borderRadius: 6, fontWeight: 600, fontSize: 16, cursor: 'pointer' }}
                onClick={() => setShowSuccess(true)}
              >
                Save File
              </button>
            </div>
            <div style={{ marginTop: 18, textAlign: 'right' }}>
              <a href="#" style={{ color: '#2563EB', fontWeight: 500, fontSize: 15, textDecoration: 'underline' }}>Download Sample File</a>
            </div>
          </div>
        </div>
      );
    }
  }

  return null;
} 
 