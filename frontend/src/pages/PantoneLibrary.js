import React, { useEffect, useState } from 'react';

const DocIcon = () => (
  <svg width="24" height="24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="24" height="24" rx="8" fill="#E0E7FF"/><path d="M8.5 9.5v5a1 1 0 001 1h5a1 1 0 001-1v-5a1 1 0 00-1-1h-5a1 1 0 00-1 1z" stroke="#2563EB" strokeWidth="1.5"/><path d="M10 12h4" stroke="#2563EB" strokeWidth="1.5" strokeLinecap="round"/></svg>
);

function groupByDesigner(libraries) {
  // Group by designer (addedBy or similar, fallback to 'Unknown')
  const map = {};
  libraries.forEach(lib => {
    // Assume each library is for a designer (addedBy or similar)
    const designer = lib.file && lib.file.name ? lib.file.name.split(' ')[0] + ' Designer' : 'Unknown Designer';
    if (!map[designer]) {
      map[designer] = {
        name: designer,
        totalPantones: 0,
        addedDate: lib.uploadedAt ? new Date(lib.uploadedAt).toLocaleDateString('en-GB') : '-',
        season: lib.season,
        library: lib
      };
    }
    map[designer].totalPantones += lib.pantones.length;
    // Use the latest date
    if (lib.uploadedAt && (!map[designer].addedDate || new Date(lib.uploadedAt) > new Date(map[designer].addedDate))) {
      map[designer].addedDate = new Date(lib.uploadedAt).toLocaleDateString('en-GB');
    }
  });
  return Object.values(map);
}

const PantoneLibrary = () => {
  const [libraries, setLibraries] = useState([]);
  const [designers, setDesigners] = useState([]);
  const [selectedDesigner, setSelectedDesigner] = useState(null);
  const [season, setSeason] = useState('SS 25');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/pantone-libraries')
      .then(res => res.json())
      .then(data => {
        setLibraries(data);
        setDesigners(groupByDesigner(data));
      });
  }, []);

  const filteredDesigners = designers.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) && d.season === season
  );

  // UI for designer list
  if (!selectedDesigner) {
    return (
      <div className="page" style={{ background: '#F7F8FA', minHeight: '100vh', padding: 0 }}>
        <div style={{ padding: '32px 40px 0 40px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <div>
              <div style={{ fontSize: 28, fontWeight: 700 }}>Pantone Library</div>
              <div style={{ color: '#6e6e73', fontSize: 15, marginTop: 4 }}>View all Pantone's added by the designer</div>
            </div>
            <button style={{ background: '#2563EB', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 22px', fontWeight: 600, fontSize: 15, cursor: 'pointer' }}>Upload Pantone Library</button>
          </div>
          <div style={{ background: '#fff', borderRadius: 14, boxShadow: '0 1px 4px #0001', padding: 24, marginTop: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
              <input
                type="text"
                placeholder="Search Vendors"
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ padding: '10px 18px', borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 16, width: 220 }}
              />
              <button style={{ background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 8, padding: '8px 18px', fontWeight: 500, color: '#222', fontSize: 15, display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <svg width="18" height="18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 9l3 3 3-3" stroke="#222" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                SORT
              </button>
              <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ color: '#6e6e73', fontSize: 14 }}>SEASON</span>
                <select value={season} onChange={e => setSeason(e.target.value)} style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 15 }}>
                  <option>SS 25</option>
                  <option>FW 25</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
              {filteredDesigners.length === 0 ? (
                <p>No designers found for this season.</p>
              ) : (
                filteredDesigners.map((designer, idx) => (
                  <div
                    key={designer.name || idx}
                    style={{
                      background: '#fff',
                      borderRadius: 12,
                      boxShadow: '0 1px 4px #0001',
                      border: '1px solid #E5E7EB',
                      minWidth: 320,
                      maxWidth: 340,
                      flex: '1 1 320px',
                      cursor: 'pointer',
                      transition: 'box-shadow 0.2s',
                      display: 'flex',
                      flexDirection: 'column',
                      marginBottom: 0,
                    }}
                    onClick={() => setSelectedDesigner(designer)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '20px 20px 0 20px' }}>
                      <DocIcon />
                      <span style={{ fontWeight: 600, fontSize: 18 }}>{designer.name}</span>
                      <span style={{ marginLeft: 'auto', fontSize: 24, color: '#bbb' }}>›</span>
                    </div>
                    <div style={{ background: '#F9FAFB', borderBottomLeftRadius: 12, borderBottomRightRadius: 12, marginTop: 18, padding: '18px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontSize: 13, color: '#6B7280', fontWeight: 500, letterSpacing: 1 }}>TOTAL PANTONES</div>
                        <div style={{ fontWeight: 700, fontSize: 16 }}>{designer.totalPantones}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: 13, color: '#6B7280', fontWeight: 500, letterSpacing: 1 }}>ADDED DATE</div>
                        <div style={{ fontWeight: 600, fontSize: 15 }}>{designer.addedDate}</div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // UI for pantone table for selected designer
  const pantones = selectedDesigner.library.pantones;
  const pdfUrl = selectedDesigner.library.file && (selectedDesigner.library.file.pdfUrl || selectedDesigner.library.file.previewUrl);
  return (
    <div className="page" style={{ background: '#F7F8FA', minHeight: '100vh', padding: 0 }}>
      <div style={{ padding: '32px 40px 0 40px' }}>
        <div style={{ color: '#6B7280', fontSize: 15, marginBottom: 8 }}>
          <span onClick={() => setSelectedDesigner(null)} style={{ cursor: 'pointer', textDecoration: 'underline' }}>All Designers</span> &gt; <span style={{ color: '#222' }}>{selectedDesigner.name}</span>
        </div>
        <div style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>Pantone library</div>
        <div style={{ background: '#fff', borderRadius: 14, boxShadow: '0 1px 4px #0001', padding: 24, marginTop: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
            <input
              type="text"
              placeholder="Search Pantone.."
              style={{ padding: '10px 18px', borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 16, width: 220 }}
            />
            <button style={{ background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 8, padding: '8px 18px', fontWeight: 500, color: '#222', fontSize: 15, display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <svg width="18" height="18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 9l3 3 3-3" stroke="#222" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              FILTER
            </button>
            <button style={{ background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 8, padding: '8px 18px', fontWeight: 500, color: '#222', fontSize: 15, display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <svg width="18" height="18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 9l3 3 3-3" stroke="#222" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              STATUS
            </button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff' }}>
              <thead>
                <tr style={{ background: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
                  <th style={{ textAlign: 'left', padding: '12px 16px', fontWeight: 600, fontSize: 15 }}>Code</th>
                  <th style={{ textAlign: 'left', padding: '12px 16px', fontWeight: 600, fontSize: 15 }}>Color name</th>
                  <th style={{ textAlign: 'left', padding: '12px 16px', fontWeight: 600, fontSize: 15 }}>Color</th>
                  <th style={{ textAlign: 'left', padding: '12px 16px', fontWeight: 600, fontSize: 15 }}>Pantone</th>
                  <th style={{ textAlign: 'left', padding: '12px 16px', fontWeight: 600, fontSize: 15 }}>Added by</th>
                  <th style={{ textAlign: 'left', padding: '12px 16px', fontWeight: 600, fontSize: 15 }}>Season</th>
                </tr>
              </thead>
              <tbody>
                {pantones.map((p, idx) => (
                  <tr
                    key={idx}
                    style={{ borderBottom: '1px solid #E5E7EB', cursor: pdfUrl ? 'pointer' : 'default', transition: 'background 0.15s' }}
                    onClick={() => pdfUrl && window.open(pdfUrl, '_blank', 'noopener,noreferrer')}
                    onMouseOver={e => pdfUrl && (e.currentTarget.style.background = '#F3F4F6')}
                    onMouseOut={e => pdfUrl && (e.currentTarget.style.background = '')}
                  >
                    <td style={{ padding: '12px 16px' }}>{p.pantoneNumber}</td>
                    <td style={{ padding: '12px 16px' }}>{p.colorName}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ display: 'inline-block', width: 32, height: 24, borderRadius: 6, background: p.hex, border: '1px solid #E5E7EB' }}></span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>{p.pantoneNumber}</td>
                    <td style={{ padding: '12px 16px' }}>{selectedDesigner.name}</td>
                    <td style={{ padding: '12px 16px' }}>{selectedDesigner.season}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 18 }}>
            <span style={{ color: '#6e6e73', fontSize: 15 }}>Page Size</span>
            <select style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 15 }}>
              <option>10</option>
              <option>20</option>
              <option>50</option>
            </select>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
              <button style={{ background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 8, padding: '8px 18px', fontWeight: 500, color: '#222', fontSize: 15, cursor: 'pointer' }}>Previous</button>
              <button style={{ background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 8, padding: '8px 18px', fontWeight: 500, color: '#222', fontSize: 15, cursor: 'pointer' }}>Next</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PantoneLibrary; 