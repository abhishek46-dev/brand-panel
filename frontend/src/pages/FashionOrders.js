import React, { useState, useEffect } from 'react';
import { FaDownload } from 'react-icons/fa';
import { FaThLarge } from 'react-icons/fa';
                            
export default function FashionOrders() {
  const [managers, setManagers] = useState([]);
  const [newOrderRows, setNewOrderRows] = useState([]);
  const [finalOrderRows, setFinalOrderRows] = useState([]);
  const [finalOrderDetailsRows, setFinalOrderDetailsRows] = useState([]);
  const [gridItems, setGridItems] = useState([]);
  const [step, setStep] = useState(1); 
  const [selectedManager, setSelectedManager] = useState(null);
  const [tab, setTab] = useState(0);

  
  const hardcodedManagers = [
    { name: 'Sridhar Sourcing manager', total: 32, date: '10/02/2025' },
    { name: 'Vivek Sourcing manager', total: 32, date: '10/02/2025' },
    { name: 'Ramesh Sourcing manager', total: 100, date: '18/04/2025' },
   
  ];

  const hardcodedNewOrderRows = [
    {
      techpack: 'FWD_AW24_MW_TST_132',
      styleName: 'FWD_AW24_MW_TST_132',
      category: 'Tshirt',
      fabricType: 'Single Jersey Knit',
      description: 'Regular fit graphic tshirt',
      fit: 'Regular fit',
      fitReference: '15809010',
    },
    
  ];
  while (hardcodedNewOrderRows.length < 10) hardcodedNewOrderRows.push({ ...hardcodedNewOrderRows[0] });

  const hardcodedFinalOrderRows = [
    {
      fit: 'Regular fit',
      fitReference: '15809010',
      printTechnique: 'Pigment Print for Light Base',
      fabricType: 'Single Jersey Knit',
      gsm: '180 GSM',
      fabricSpecifications: 'Single Jersey',
      finalQty: 300,
    },
    
  ];
  while (hardcodedFinalOrderRows.length < 10) hardcodedFinalOrderRows.push({ ...hardcodedFinalOrderRows[0] });

  
  useEffect(() => {
    setManagers(hardcodedManagers);
    setNewOrderRows(hardcodedNewOrderRows);
    setFinalOrderRows(hardcodedFinalOrderRows);
  }, []);

  useEffect(() => {
    fetch('/api/final-order-details-rows')
      .then(res => res.json())
      .then(data => setFinalOrderDetailsRows(data));
  }, []);

  useEffect(() => {
    fetch('/api/grid-items')
      .then(res => res.json())
      .then(data => setGridItems(data));
  }, []);

  
  useEffect(() => {
    if (managers.length > 0 && !selectedManager) {
      setSelectedManager(managers[0]);
    }
  }, [managers, selectedManager]);

  if (step === 1) {
    return (
      <div style={{ padding: '32px 32px', background: '#F9FAFB', minHeight: '100vh' }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>Fashion Orders</h1>
        <p style={{ color: '#888', fontSize: 16, marginBottom: 24 }}>
          Track orders by manager and style count
        </p>
        <div style={{
          background: '#fff',
          borderRadius: 16,
          padding: 32,
          maxWidth: 1400,
          margin: '0 auto',
          boxShadow: '0 2px 8px #0001'
        }}>
          <input
            type="text"
            placeholder="Search Sourcing Manager..."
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
            {managers.map((mgr, idx) => (
              <div
                key={mgr.name}
                style={{
                  flex: '1 1 0',
                  background: '#F7FAFC',
                  borderRadius: 12,
                  padding: 24,
                  minWidth: 320,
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
                    <div style={{ fontWeight: 500, color: '#888', fontSize: 13 }}>UPLOADED ON</div>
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

 
  const tabTitles = [
    'New Order Details',
    'Final Order Details',
    'Grid View',
  ];

  return (
    <div style={{ padding: '32px 32px', background: '#F9FAFB', minHeight: '100vh' }}>
      <div style={{ color: '#888', fontSize: 15, marginBottom: 8 }}>
        All Sourcing manager&apos;s &gt; <span style={{ color: '#222' }}>{selectedManager?.name.split(' ')[0]}</span>
      </div>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>Fashion Orders</h1>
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
        boxShadow: '0 2px 8px #0001',
        minHeight: 500,
      }}>
        {tab === 0 && (
          <div style={{ overflowX: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, alignItems: 'center' }}>
              <input
                type="text"
                placeholder="Search Style ID"
                style={{
                  padding: '8px 16px',
                  borderRadius: 6,
                  border: '1px solid #ccc',
                  width: 240,
                  fontSize: 16,
                }}
              />
              <div style={{ display: 'flex', gap: 8 }}>
              <button
                style={{
                    background: '#fff',
                    border: '1px solid #E5E7EB',
                    borderRadius: 8,
                  padding: '8px 20px',
                    fontSize: 15,
                    fontWeight: 600,
                    color: '#222',
                  cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                }}
              >
                FILTER
              </button>
              <button
                style={{
                    background: '#fff',
                    border: '1px solid #E5E7EB',
                    borderRadius: 8,
                  padding: '8px 20px',
                    fontSize: 15,
                    fontWeight: 600,
                    color: '#222',
                  cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                }}
              >
                  <FaDownload style={{ fontSize: 16 }} /> DOWNLOAD FILE
              </button>
              <button
                style={{
                    background: '#fff',
                    border: '1px solid #E5E7EB',
                    borderRadius: 8,
                    padding: '8px 16px',
                    fontSize: 15,
                    color: '#222',
                  cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                }}
                onClick={() => setTab(2)}
              >
                  <FaThLarge style={{ fontSize: 18 }} />
              </button>
              </div>
            </div>
            <table style={{ minWidth: 1200, width: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
              <thead>
                <tr>
                  <th style={{ width: 180, textAlign: 'left', padding: '10px 12px', fontWeight: 700, fontSize: 15 }}>Techpack</th>
                  <th style={{ width: 180, textAlign: 'left', padding: '10px 12px', fontWeight: 700, fontSize: 15 }}>Style name</th>
                  <th style={{ width: 120, textAlign: 'left', padding: '10px 12px', fontWeight: 700, fontSize: 15 }}>Category</th>
                  <th style={{ width: 180, textAlign: 'left', padding: '10px 12px', fontWeight: 700, fontSize: 15 }}>Fabric Type</th>
                  <th style={{ width: 220, textAlign: 'left', padding: '10px 12px', fontWeight: 700, fontSize: 15 }}>Description</th>
                  <th style={{ width: 120, textAlign: 'left', padding: '10px 12px', fontWeight: 700, fontSize: 15 }}>Fit</th>
                  <th style={{ width: 140, textAlign: 'left', padding: '10px 12px', fontWeight: 700, fontSize: 15 }}>Fit Reference</th>
                </tr>
              </thead>
              <tbody>
                {newOrderRows.map((row, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '10px 12px', fontSize: 15 }}>{row.techpack}</td>
                    <td style={{ padding: '10px 12px', fontSize: 15 }}>{row.styleName}</td>
                    <td style={{ padding: '10px 12px', fontSize: 15 }}>{row.category}</td>
                    <td style={{ padding: '10px 12px', fontSize: 15 }}>{row.fabricType}</td>
                    <td style={{ padding: '10px 12px', fontSize: 15 }}>{row.description}</td>
                    <td style={{ padding: '10px 12px', fontSize: 15 }}>{row.fit}</td>
                    <td style={{ padding: '10px 12px', fontSize: 15 }}>{row.fitReference}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24, alignItems: 'center' }}>
              <div style={{ fontSize: 15 }}>
                Page Size{' '}
                <select style={{ padding: '4px 8px', borderRadius: 4, fontSize: 15 }}>
                  <option>10</option>
                  <option>20</option>
                  <option>50</option>
                </select>
              </div>
              <div>
                <button
                  style={{
                    background: '#fff',
                    border: '1px solid #E5E7EB',
                    borderRadius: 8,
                    padding: '8px 20px',
                    fontSize: 15,
                    color: '#222',
                    marginLeft: 8,
                    cursor: 'pointer',
                  }}
                >
                  Previous
                </button>
                <button
                  style={{
                    background: '#fff',
                    border: '1px solid #E5E7EB',
                    borderRadius: 8,
                    padding: '8px 20px',
                    fontSize: 15,
                    color: '#222',
                    marginLeft: 8,
                    cursor: 'pointer',
                  }}
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
        {tab === 1 && (
          <div style={{ overflowX: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, alignItems: 'center' }}>
              <input
                type="text"
                placeholder="Search Style ID"
                style={{
                  padding: '8px 16px',
                  borderRadius: 6,
                  border: '1px solid #ccc',
                  width: 240,
                  fontSize: 16,
                }}
              />
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  style={{
                    background: '#fff',
                    border: '1px solid #E5E7EB',
                    borderRadius: 8,
                    padding: '8px 20px',
                    fontSize: 15,
                    fontWeight: 600,
                    color: '#222',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  FILTER
                </button>
                <button
                  style={{
                    background: '#fff',
                    border: '1px solid #E5E7EB',
                    borderRadius: 8,
                    padding: '8px 20px',
                    fontSize: 15,
                    fontWeight: 600,
                    color: '#222',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <FaDownload style={{ fontSize: 16 }} /> DOWNLOAD FILE
                </button>
                <button
                  style={{
                    background: '#fff',
                    border: '1px solid #E5E7EB',
                    borderRadius: 8,
                    padding: '8px 16px',
                    fontSize: 15,
                    color: '#222',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                  onClick={() => setTab(2)}
                >
                  <FaThLarge style={{ fontSize: 18 }} />
                </button>
              </div>
            </div>
            <table style={{ minWidth: 1200, width: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
              <thead>
                <tr>
                  <th style={{ width: 120, textAlign: 'left', padding: '10px 12px', fontWeight: 700, fontSize: 15 }}>Fit</th>
                  <th style={{ width: 180, textAlign: 'left', padding: '10px 12px', fontWeight: 700, fontSize: 15 }}>Fit Reference Number</th>
                  <th style={{ width: 220, textAlign: 'left', padding: '10px 12px', fontWeight: 700, fontSize: 15 }}>Print Technique</th>
                  <th style={{ width: 180, textAlign: 'left', padding: '10px 12px', fontWeight: 700, fontSize: 15 }}>Fabric Type</th>
                  <th style={{ width: 120, textAlign: 'left', padding: '10px 12px', fontWeight: 700, fontSize: 15 }}>GSM</th>
                  <th style={{ width: 180, textAlign: 'left', padding: '10px 12px', fontWeight: 700, fontSize: 15 }}>Fabric Specifications</th>
                  <th style={{ width: 120, textAlign: 'left', padding: '10px 12px', fontWeight: 700, fontSize: 15 }}>Final QTY</th>
                </tr>
              </thead>
              <tbody>
                {finalOrderRows.map((row, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '10px 12px', fontSize: 15 }}>{row.fit}</td>
                    <td style={{ padding: '10px 12px', fontSize: 15 }}>{row.fitReference}</td>
                    <td style={{ padding: '10px 12px', fontSize: 15 }}>{row.printTechnique}</td>
                    <td style={{ padding: '10px 12px', fontSize: 15 }}>{row.fabricType}</td>
                    <td style={{ padding: '10px 12px', fontSize: 15 }}>{row.gsm}</td>
                    <td style={{ padding: '10px 12px', fontSize: 15 }}>{row.fabricSpecifications}</td>
                    <td style={{ padding: '10px 12px', fontSize: 15 }}>{row.finalQty}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24, alignItems: 'center' }}>
              <div style={{ fontSize: 15 }}>
                Page Size{' '}
                <select style={{ padding: '4px 8px', borderRadius: 4, fontSize: 15 }}>
                  <option>10</option>
                  <option>20</option>
                  <option>50</option>
                </select>
              </div>
              <div>
                <button
                  style={{
                    background: '#fff',
                    border: '1px solid #E5E7EB',
                    borderRadius: 8,
                    padding: '8px 20px',
                    fontSize: 15,
                    color: '#222',
                    marginLeft: 8,
                    cursor: 'pointer',
                  }}
                >
                  Previous
                </button>
                <button
                  style={{
                    background: '#fff',
                    border: '1px solid #E5E7EB',
                    borderRadius: 8,
                    padding: '8px 20px',
                    fontSize: 15,
                    color: '#222',
                    marginLeft: 8,
                    cursor: 'pointer',
                  }}
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
        {tab === 2 && (
          <div style={{ display: 'flex', gap: 32, justifyContent: 'flex-start', flexWrap: 'wrap' }}>
            {gridItems.map((item, idx) => (
              <div key={idx} style={{ background: '#F7FAFC', borderRadius: 12, padding: 24, minWidth: 260, maxWidth: 260, boxShadow: '0 1px 4px #0001', border: '1px solid #e5e7eb', display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer' }}>
                <img src={item.img} alt={item.name} style={{ width: 120, height: 140, objectFit: 'contain', marginBottom: 16 }} />
                <div style={{ fontWeight: 600, fontSize: 17, marginBottom: 4 }}>{item.name}</div>
                <div style={{ color: '#888', fontSize: 15 }}>{item.files} Files</div>
                <span style={{ marginLeft: 'auto', fontSize: 24, color: '#bbb', alignSelf: 'flex-end' }}>›</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const thStyle = {
  padding: '10px 8px',
  fontWeight: 600,
  fontSize: 15,
  borderBottom: '2px solid #e0e0e0',
  textAlign: 'left',
  whiteSpace: 'nowrap'
};
const tdStyle = {
  padding: '10px 8px',
  fontSize: 15,
  color: '#222',
  whiteSpace: 'nowrap'
}; 