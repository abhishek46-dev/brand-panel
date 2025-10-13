import React, { useState, useEffect } from 'react';

export default function RepeatOrders() {
  const [managerGroups, setManagerGroups] = useState([]);
  const [selectedManager, setSelectedManager] = useState(null);
  const [step, setStep] = useState(1); // 1: manager cards, 2: details
  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const res = await fetch('/api/best-selling-styles');
      const data = await res.json();
      // Group by manager
      const groups = {};
      data.forEach(style => {
        const mgr = style.manager && style.manager !== '-' ? style.manager : 'Unassigned';
        if (!groups[mgr]) groups[mgr] = [];
        groups[mgr].push(style);
      });
      // Convert to array with meta
      const groupArr = Object.entries(groups).map(([name, styles]) => ({
        name: name + ' Sourcing manager',
        total: styles.length,
        date: styles.reduce((latest, s) => {
          const d = new Date(s.uploadedDate);
          return d > latest ? d : latest;
        }, new Date(0)).toLocaleDateString('en-GB'),
        styles
      }));
      setManagerGroups(groupArr);
      setLoading(false);
    }
    fetchData();
  }, []);

  // Filter managers by search
  const filteredManagers = managerGroups.filter(mgr =>
    mgr.name.toLowerCase().includes(search.toLowerCase())
  );

  // Step 1: Sourcing manager cards
  if (step === 1) {
    return (
      <div style={{ padding: '32px 32px', background: '#F9FAFB', minHeight: '100vh' }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>Repeat Orders Status</h1>
        <p style={{ color: '#888', fontSize: 16, marginBottom: 24 }}>
          Track the status and progress of your best-selling styles.
        </p>
        <div style={{
          background: '#fff',
          borderRadius: 16,
          padding: 32,
          maxWidth: 1400,
          margin: '0 auto',
          boxShadow: '0 2px 8px #0001',
          minHeight: '420px',
          display: 'flex',
          flexDirection: 'column',
          
        }}>
          <input
            type="text"
            placeholder="Search Sourcing manager"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              padding: '10px 18px',
              borderRadius: 8,
              border: '1px solid #ccc',
              fontSize: 16,
              marginBottom: 24,
              width: 320,
              display: 'block'
            }}
          />
          <div style={{ display: 'flex', gap: 24 }}>
            {filteredManagers.map((mgr, idx) => (
              <div
                key={mgr.name}
                style={{
                  flex: '0 0 250px',
                  background: '#F7FAFC',
                  borderRadius: 12,
                  padding: 16,
                  minWidth: 220,
                  maxWidth: 250,
                  boxShadow: '0 1px 4px #0001',
                  cursor: 'pointer',
                  border: '1px solid #e5e7eb',
                  transition: 'box-shadow 0.2s',
                }}
                onClick={() => { setSelectedManager(mgr); setStep(2); setTab(0); }}
              >
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
                  <div style={{
                    width: 32, height: 32, background: '#e6f0fa', borderRadius: 8,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: 12
                  }}>
                    <span role="img" aria-label="manager" style={{ fontSize: 20 }}>👤</span>
                  </div>
                  <span style={{ fontWeight: 600, fontSize: 18 }}>{mgr.name}</span>
                  <span style={{ marginLeft: 'auto', fontSize: 24, color: '#bbb' }}>›</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, color: '#444' }}>
                  <div>
                    <div style={{ fontWeight: 500, color: '#888', fontSize: 13 }}>TOTAL STYLES</div>
                    <div style={{ fontWeight: 600 }}>{mgr.total}</div>
                  </div>
                  <div>
                    <div style={{ fontWeight: 500, color: '#888', fontSize: 13 }}>ASSIGNED ON</div>
                    <div style={{ fontWeight: 600 }}>{mgr.date}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Step 2: Table views for selected manager
  const tabTitles = [
    'Repeat Order Details',
    'Repeat order confirmed final sheets'
  ];
  const styles = selectedManager ? selectedManager.styles : [];

  return (
    <div style={{ padding: '32px 32px', background: '#F9FAFB', minHeight: '100vh' }}>
      <div style={{ color: '#888', fontSize: 15, marginBottom: 8 }}>
        All Sourcing manager&apos;s &gt; <span style={{ color: '#222' }}>{selectedManager?.name.split(' ')[0]}</span>
      </div>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>
        {tab === 0 ? 'Repeat Orders Status' : selectedManager?.name}
      </h1>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {tabTitles.map((title, idx) => (
          <button
            key={title}
            onClick={() => setTab(idx)}
            style={{
              padding: '10px 24px',
              border: 'none',
              borderBottom: idx === tab ? '3px solid #1976d2' : '3px solid transparent',
              background: 'none',
              fontWeight: 600,
              fontSize: 16,
              color: idx === tab ? '#1976d2' : '#222',
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            {title}
          </button>
        ))}
      </div>
      <div style={{
        background: '#fff',
        borderRadius: 16,
        padding: 32,
        maxWidth: 1400,
        margin: '0 auto',
        boxShadow: '0 2px 8px #0001'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
          <input
            type="text"
            placeholder={tab === 0 ? 'Search Style ID' : 'Search Style ID'}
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
        <div style={{ overflowX: 'auto' }}>
          {tab === 0 ? (
            <table style={{ minWidth: 1200, width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f5f5f5' }}>
                  <th style={{ padding: '10px 8px', fontWeight: 600 }}>Style ID</th>
                  <th style={{ padding: '10px 8px', fontWeight: 600 }}>Vendor Article No</th>
                  <th style={{ padding: '10px 8px', fontWeight: 600 }}>Color</th>
                  <th style={{ padding: '10px 8px', fontWeight: 600 }}>Style Patterns</th>
                  <th style={{ padding: '10px 8px', fontWeight: 600 }}>Fabric Pattern</th>
                  <th style={{ padding: '10px 8px', fontWeight: 600 }}>Fabric Content</th>
                  <th style={{ padding: '10px 8px', fontWeight: 600 }}>GSM</th>
                  <th style={{ padding: '10px 8px', fontWeight: 600 }}>Fabric Type</th>
                </tr>
              </thead>
              <tbody>
                {styles.map((row, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '10px 8px' }}>{row.styleId || '-'}</td>
                    <td style={{ padding: '10px 8px' }}>{row.vendor || '-'}</td>
                    <td style={{ padding: '10px 8px' }}>{row.color || '-'}</td>
                    <td style={{ padding: '10px 8px' }}>{row.pattern || '-'}</td>
                    <td style={{ padding: '10px 8px' }}>{row.pattern || '-'}</td>
                    <td style={{ padding: '10px 8px' }}>{row.fabricContent || '-'}</td>
                    <td style={{ padding: '10px 8px' }}>{row.gsm || '-'}</td>
                    <td style={{ padding: '10px 8px' }}>{row.fabricType || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table style={{ minWidth: 900, width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f5f5f5' }}>
                  <th style={{ padding: '10px 8px', fontWeight: 600 }}>Style ID</th>
                  <th style={{ padding: '10px 8px', fontWeight: 600 }}>Fabric Type</th>
                  <th style={{ padding: '10px 8px', fontWeight: 600 }}>Final QTY</th>
                  <th style={{ padding: '10px 8px', fontWeight: 600 }}>Target Cost</th>
                  <th style={{ padding: '10px 8px', fontWeight: 600 }}>Final Quantity</th>
                  <th style={{ padding: '10px 8px', fontWeight: 600 }}>Final Cost by Vendor</th>
                  <th style={{ padding: '10px 8px', fontWeight: 600 }}>Final Cost by Sourcing Manager</th>
                </tr>
              </thead>
              <tbody>
                {styles.map((row, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '10px 8px' }}>{row.styleId || '-'}</td>
                    <td style={{ padding: '10px 8px' }}>{row.fabricType || '-'}</td>
                    <td style={{ padding: '10px 8px' }}>{row.gsm || '-'}</td>
                    <td style={{ padding: '10px 8px' }}>{row.targetCost || '-'}</td>
                    <td style={{ padding: '10px 8px' }}></td>
                    <td style={{ padding: '10px 8px' }}></td>
                    <td style={{ padding: '10px 8px' }}></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
} 