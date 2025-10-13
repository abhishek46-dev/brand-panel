import React, { useState, useEffect } from 'react';

const BuyPlan = () => {
  const [selectedManager, setSelectedManager] = useState(null);
  const [rows, setRows] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const [shared, setShared] = useState(false);
  const [sourcingManagers, setSourcingManagers] = useState([]);

  useEffect(() => {
    fetch('/api/managers')
      .then(res => res.json())
      .then(data => setSourcingManagers(data));
  }, []);

  useEffect(() => {
    fetch('/api/buyplan-rows')
      .then(res => res.json())
      .then(data => setRows(data));
  }, []);

  // Handle input change for editable fields
  const handleInputChange = (rowIdx, field, value) => {
    setRows(prev => prev.map((row, idx) => idx === rowIdx ? { ...row, [field]: value } : row));
  };

  // Handle row selection
  const handleSelectRow = (rowIdx) => {
    setSelectedRows(prev =>
      prev.includes(rowIdx)
        ? prev.filter(idx => idx !== rowIdx)
        : [...prev, rowIdx]
    );
  };

  // Handle select all
  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedRows([]);
      setSelectAll(false);
    } else {
      setSelectedRows(rows.map((_, idx) => idx));
      setSelectAll(true);
    }
  };

  // Handle submit
  const handleSubmit = () => {
    setShared(true);
    setSelectedRows([]);
    setSelectAll(false);
  };

  // Manager list view
  if (!selectedManager) {
    return (
      <div style={{ padding: '32px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '600', marginBottom: '8px' }}>Buy Plan</h1>
        <p style={{ color: '#666666', fontSize: '14px', marginBottom: '24px' }}>
          Track the status and progress of your best-selling styles.
        </p>
        <div style={{ display: 'flex', gap: '24px' }}>
          {sourcingManagers.map(manager => (
            <div key={manager.id} style={{ background: '#fff', borderRadius: 8, boxShadow: '0 2px 8px #0001', padding: 24, minWidth: 260 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <span style={{ fontSize: 22, background: '#E0E7FF', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>👤</span>
                <span style={{ fontWeight: 600 }}>{manager.name}</span>
                <button onClick={() => setSelectedManager(manager)} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', fontSize: 18 }}>→</button>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#6B7280' }}>
                <div>
                  <div style={{ fontWeight: 500 }}>TOTAL STYLES</div>
                  <div style={{ fontWeight: 700 }}>{manager.totalStyles}</div>
                </div>
                <div>
                  <div style={{ fontWeight: 500 }}>SHARED ON</div>
                  <div style={{ fontWeight: 700 }}>{manager.sharedOn}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Table view for selected manager
  return (
    <div style={{ padding: '32px' }}>
      <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
        <button onClick={() => setSelectedManager(null)} style={{ background: 'none', border: 'none', color: '#2563EB', fontWeight: 600, fontSize: 16, cursor: 'pointer' }}>{'< All Sourcing manager\'s'}</button>
        <span style={{ color: '#6B7280' }}>/</span>
        <span style={{ fontWeight: 600, fontSize: 18 }}>{selectedManager.name}</span>
      </div>
      <h1 style={{ fontSize: '24px', fontWeight: '600', marginBottom: '8px' }}>Buy Plan</h1>
      <div style={{ background: '#fff', borderRadius: 8, boxShadow: '0 2px 8px #0001', padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
          <input type="text" placeholder="Search Styles..." style={{ padding: '8px 12px', borderRadius: 6, border: '1px solid #E5E7EB', width: 220 }} />
          <div style={{ display: 'flex', gap: 8 }}>
            <button style={{ padding: '8px 16px', borderRadius: 6, border: '1px solid #E5E7EB', background: '#fff', fontWeight: 500 }}>FILTER</button>
            <button style={{ padding: '8px 16px', borderRadius: 6, border: '1px solid #E5E7EB', background: '#fff', fontWeight: 500 }}>SORT</button>
            <button style={{ padding: '8px 16px', borderRadius: 6, border: '1px solid #E5E7EB', background: '#fff', fontWeight: 500 }}>DOWNLOAD FILE</button>
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 900 }}>
            <thead>
              <tr style={{ background: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
                <th style={{ padding: '16px 18px', fontSize: 15, fontWeight: 600 }}><input type="checkbox" checked={selectAll} onChange={handleSelectAll} /></th>
                <th style={{ padding: '16px 18px', fontSize: 15, fontWeight: 600 }}>Style ID</th>
                <th style={{ padding: '16px 18px', fontSize: 15, fontWeight: 600 }}>Season</th>
                <th style={{ padding: '16px 18px', fontSize: 15, fontWeight: 600 }}>Vendor Article No</th>
                <th style={{ padding: '16px 18px', fontSize: 15, fontWeight: 600 }}>Color</th>
                <th style={{ padding: '16px 18px', fontSize: 15, fontWeight: 600 }}>GSM</th>
                <th style={{ padding: '16px 18px', fontSize: 15, fontWeight: 600 }}>Target Cost</th>
                <th style={{ padding: '16px 18px', fontSize: 15, fontWeight: 600 }}>Final QTY</th>
                <th style={{ padding: '16px 18px', fontSize: 15, fontWeight: 600 }}>Final Cost by Vendor</th>
                <th style={{ padding: '16px 18px', fontSize: 15, fontWeight: 600 }}>Final Cost by Sourcing Manager</th>
                <th style={{ padding: '16px 18px', fontSize: 15, fontWeight: 600 }}>MRP</th>
                <th style={{ padding: '16px 18px', fontSize: 15, fontWeight: 600 }}>Final delivery Date</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <tr key={row.id} style={{ borderBottom: '1px solid #E5E7EB', height: 56 }}>
                  <td style={{ padding: '16px 18px' }}><input type="checkbox" checked={selectedRows.includes(idx)} onChange={() => handleSelectRow(idx)} /></td>
                  <td style={{ padding: '16px 18px' }}>{row.styleId}</td>
                  <td style={{ padding: '16px 18px' }}>{row.season}</td>
                  <td style={{ padding: '16px 18px' }}>{row.vendorArticleNo}</td>
                  <td style={{ padding: '16px 18px' }}>{row.color}</td>
                  <td style={{ padding: '16px 18px' }}>{row.gsm}</td>
                  <td style={{ padding: '16px 18px' }}>{row.targetCost}</td>
                  <td style={{ padding: '16px 18px' }}>{row.finalQty}</td>
                  <td style={{ padding: '16px 18px' }}>{row.finalCostByVendor}</td>
                  <td style={{ padding: '16px 18px' }}>{row.finalCostBySourcingManager}</td>
                  <td style={{ padding: '16px 18px' }}>
                    <input
                      type="text"
                      value={row.mrp}
                      onChange={e => handleInputChange(idx, 'mrp', e.target.value)}
                      placeholder="Enter MRP"
                      style={{ width: 80, padding: '8px 10px', borderRadius: 4, border: '1px solid #E5E7EB', fontSize: 15 }}
                      disabled={shared}
                    />
                  </td>
                  <td style={{ padding: '16px 18px' }}>
                    <input
                      type="date"
                      value={row.finalDeliveryDate}
                      onChange={e => handleInputChange(idx, 'finalDeliveryDate', e.target.value)}
                      style={{ width: 140, padding: '8px 10px', borderRadius: 4, border: '1px solid #E5E7EB', fontSize: 15 }}
                      disabled={shared}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
          <div>
            <span style={{ fontWeight: 500 }}>{selectedRows.length} selected</span>
            <button onClick={handleSelectAll} style={{ marginLeft: 12, background: 'none', border: 'none', color: '#2563EB', cursor: 'pointer' }}>Select all</button>
          </div>
          {selectedRows.length > 0 && !shared && (
            <button
              onClick={handleSubmit}
              style={{ padding: '10px 24px', background: '#2563EB', color: '#fff', border: 'none', borderRadius: 6, fontWeight: 600, fontSize: 15, cursor: 'pointer' }}
            >
              Submit to Sourcing Manager
            </button>
          )}
          {shared && (
            <span style={{ color: '#22C55E', fontWeight: 600 }}>Shared with {selectedManager.name}!</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default BuyPlan; 