import React from 'react';
import { PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend, ResponsiveContainer } from 'recharts';
import DocumentIcon from '../assets/DocumentIcon';
import pdfViewImage from '../assets/pdfview.png';
import commentIcon from '../assets/comment-icon.svg';
import tableIcon from '../assets/table-icon.svg';
import gridIcon from '../assets/grid-icon.svg';
import searchIcon from '../assets/search-icon.svg';
import sortIcon from '../assets/sort-icon.svg';
import filterIcon from '../assets/filter-icon.svg';
import modozoLogo from '../assets/modozo-logo.png';
import tshirt from '../assets/tshirt.png';
import techpacksImg from '../assets/Techpacks.png';
import assortmentImg from '../assets/AssortmentPlans.png';

const pieData = [
  { name: 'Approved', value: 60, color: '#22C55E' },
  { name: 'Rejected', value: 20, color: '#EF4444' },
  { name: 'Commented', value: 10, color: '#3B82F6' },
];

const buyPlanData = [
  { month: 'Aug', Requested: 200, Released: 100, Pending: 50 },
  { month: 'Sep', Requested: 300, Released: 200, Pending: 100 },
  { month: 'Oct', Requested: 400, Released: 300, Pending: 150 },
  { month: 'Nov', Requested: 350, Released: 250, Pending: 120 },
  { month: 'Dec', Requested: 320, Released: 220, Pending: 80 },
];

const dispatchData = [
  { month: 'Aug', Dispatched: 100, Released: 80, Dropped: 20 },
  { month: 'Sep', Dispatched: 200, Released: 150, Dropped: 30 },
  { month: 'Oct', Dispatched: 300, Released: 250, Dropped: 40 },
  { month: 'Nov', Dispatched: 250, Released: 200, Dropped: 30 },
  { month: 'Dec', Dispatched: 220, Released: 180, Dropped: 20 },
];

const Dashboard = () => {
  return (
    <div className="page" style={{ background: '#F7F8FA', minHeight: '100vh', padding: 0 }}>
      <div style={{ padding: '32px 40px 0 40px' }}>
        <div style={{ fontSize: 22, fontWeight: 600, marginBottom: 2 }}>Welcome back , Brand Manager</div>
        <div style={{ color: '#6e6e73', fontSize: 15, marginBottom: 24 }}>Let's pick up where you left off and make something beautiful today.</div>
        <div style={{ display: 'flex', gap: 24, marginBottom: 24 }}>
          {/* Top summary cards */}
          <div style={{ background: '#fff', borderRadius: 14, boxShadow: '0 1px 4px #0001', padding: 24, flex: 1, minWidth: 180 }}>
            <div style={{ color: '#6e6e73', fontSize: 13 }}>Total Line Sheets</div>
            <div style={{ fontWeight: 700, fontSize: 28, marginTop: 4 }}>120</div>
          </div>
          <div style={{ background: '#fff', borderRadius: 14, boxShadow: '0 1px 4px #0001', padding: 24, flex: 1, minWidth: 180 }}>
            <div style={{ color: '#6e6e73', fontSize: 13 }}>Total Tech-packs</div>
            <div style={{ fontWeight: 700, fontSize: 28, marginTop: 4 }}>89</div>
          </div>
          <div style={{ background: '#fff', borderRadius: 14, boxShadow: '0 1px 4px #0001', padding: 24, flex: 1, minWidth: 180 }}>
            <div style={{ color: '#6e6e73', fontSize: 13 }}>Total Cases</div>
            <div style={{ fontWeight: 700, fontSize: 28, marginTop: 4 }}>10</div>
          </div>
          <div style={{ background: '#fff', borderRadius: 14, boxShadow: '0 1px 4px #0001', padding: 24, flex: 1, minWidth: 180 }}>
            <div style={{ color: '#6e6e73', fontSize: 13 }}>Confirmed Orders</div>
            <div style={{ fontWeight: 700, fontSize: 28, marginTop: 4 }}>10</div>
          </div>
          <div style={{ background: '#fff', borderRadius: 14, boxShadow: '0 1px 4px #0001', padding: 24, flex: 1, minWidth: 180 }}>
            <div style={{ color: '#6e6e73', fontSize: 13 }}>Total PP Samples</div>
            <div style={{ fontWeight: 700, fontSize: 28, marginTop: 4 }}>12</div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.2fr', gap: 24, marginBottom: 24 }}>
          {/* Status Distribution + Actions to be taken */}
          <div style={{ background: '#fff', borderRadius: 14, boxShadow: '0 1px 4px #0001', padding: 24, minHeight: 280 }}>
            <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 12 }}>Status Distribution</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
              <PieChart width={180} height={180}>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label>
                  {pieData.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                  <span style={{ width: 14, height: 14, background: '#22C55E', borderRadius: 3, display: 'inline-block' }}></span>
                  <span style={{ fontSize: 14 }}>Approved (60)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                  <span style={{ width: 14, height: 14, background: '#EF4444', borderRadius: 3, display: 'inline-block' }}></span>
                  <span style={{ fontSize: 14 }}>Rejected (20)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ width: 14, height: 14, background: '#3B82F6', borderRadius: 3, display: 'inline-block' }}></span>
                  <span style={{ fontSize: 14 }}>Commented (10)</span>
                </div>
              </div>
            </div>
          </div>
          <div style={{ background: '#fff', borderRadius: 14, boxShadow: '0 1px 4px #0001', padding: 24, minHeight: 280 }}>
            <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 12 }}>Actions to be taken</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Approve 7 Final Line Sheets</span>
                <a href="#" style={{ color: '#0EA5E9', fontWeight: 500 }}>RELEASE</a>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Review 2 New Techpacks Submitted</span>
                <a href="#" style={{ color: '#0EA5E9', fontWeight: 500 }}>VIEW</a>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Send Feedback for 1 Rejected PP Sample</span>
                <a href="#" style={{ color: '#0EA5E9', fontWeight: 500 }}>RELEASE</a>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Upload Revised Style Guide For Advance Drop</span>
                <a href="#" style={{ color: '#0EA5E9', fontWeight: 500 }}>RELEASE</a>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Confirm 4 Pending Style Sheets</span>
                <a href="#" style={{ color: '#0EA5E9', fontWeight: 500 }}>RELEASE</a>
              </div>
            </div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.2fr', gap: 24, marginBottom: 24 }}>
          {/* Buy Plan + Quick Actions */}
          <div style={{ background: '#fff', borderRadius: 14, boxShadow: '0 1px 4px #0001', padding: 24, minHeight: 280 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div style={{ fontWeight: 600, fontSize: 16 }}>Buy Plan</div>
              <div style={{ color: '#6e6e73', fontSize: 13 }}>Monthly</div>
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={buyPlanData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="Requested" fill="#3B82F6" />
                <Bar dataKey="Released" fill="#22C55E" />
                <Bar dataKey="Pending" fill="#FACC15" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div style={{ background: '#fff', borderRadius: 14, boxShadow: '0 1px 4px #0001', padding: 24, minHeight: 280 }}>
            <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 12 }}>Quick Actions</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ background: '#F1F5F9', borderRadius: 6, padding: '6px 10px', fontWeight: 500 }}>Approve Tech packs</span>
                <span style={{ color: '#6e6e73', fontSize: 13 }}>2 pending</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ background: '#F1F5F9', borderRadius: 6, padding: '6px 10px', fontWeight: 500 }}>Review Line Sheets</span>
                <span style={{ color: '#6e6e73', fontSize: 13 }}>4 pending</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ background: '#F1F5F9', borderRadius: 6, padding: '6px 10px', fontWeight: 500 }}>Upload Cases</span>
                <span style={{ color: '#6e6e73', fontSize: 13 }}>1 pending</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ background: '#F1F5F9', borderRadius: 6, padding: '6px 10px', fontWeight: 500 }}>Upload Style Guides</span>
                <span style={{ color: '#6e6e73', fontSize: 13 }}>2 pending</span>
              </div>
            </div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.2fr', gap: 24 }}>
          {/* Dispatch Overview + Production & Style Metrics */}
          <div style={{ background: '#fff', borderRadius: 14, boxShadow: '0 1px 4px #0001', padding: 24, minHeight: 280 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div style={{ fontWeight: 600, fontSize: 16 }}>Dispatch Overview</div>
              <div style={{ color: '#6e6e73', fontSize: 13 }}>Monthly</div>
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={dispatchData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="Dispatched" fill="#3B82F6" />
                <Bar dataKey="Released" fill="#22C55E" />
                <Bar dataKey="Dropped" fill="#EF4444" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div style={{ background: '#fff', borderRadius: 14, boxShadow: '0 1px 4px #0001', padding: 24, minHeight: 280, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 12 }}>Production & Style Metrics</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15 }}>
                <span>No. of Products</span>
                <span style={{ fontWeight: 700 }}>120</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15 }}>
                <span>No. of Styles</span>
                <span style={{ fontWeight: 700 }}>150</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15 }}>
                <span>Dispatched Quantity</span>
                <span style={{ fontWeight: 700 }}>400</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15 }}>
                <span>Released Quantity</span>
                <span style={{ fontWeight: 700 }}>150</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15 }}>
                <span>No. of Orders</span>
                <span style={{ fontWeight: 700 }}>10</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15 }}>
                <span>Dispatched Quantity</span>
                <span style={{ fontWeight: 700 }}>120</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15 }}>
                <span>Pending to Dispatch</span>
                <span style={{ fontWeight: 700 }}>120</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15 }}>
                <span>Dropped Quantity</span>
                <span style={{ fontWeight: 700 }}>60</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
