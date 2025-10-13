import React from 'react';
import { BrowserRouter as Router, Route, Routes, NavLink } from 'react-router-dom';
import './App.css';
import Dashboard from './pages/Dashboard';
import AssortmentPlans from './pages/AssortmentPlans';
import TechPacks from './pages/TechPacks';
import PrintStrike from './pages/PrintStrike';
import PreProduction from './pages/PreProduction';
import AOPPlans from './pages/AOPPlans';
import BuyPlan from './pages/BuyPlan';
import LineSheet from './pages/LineSheet';
import BestSellingStyles from './pages/BestSellingStyles';
import RepeatOrders from './pages/RepeatOrders';
import FashionOrders from './pages/FashionOrders';
import DevelopmentStatus from './pages/DevelopmentStatus';
import PantoneLibrary from './pages/PantoneLibrary';
import Pantone from './pages/Pantone';
import logo from './assets/modozo-logo.png';
import Header from './components/Header';

function App() {
  return (
    <Router>
      <div className="layout">
        <aside className="sidebar">
          <div className="sidebar-header">
            <img src={logo} alt="Modozo Logo" className="logo" />
          </div>
          <nav className="nav-links">
            <NavLink to="/dashboard">Dashboard</NavLink>
            
            <span className="section-title">PLANNING</span>
            <NavLink to="/aop-plans">AOP Plans</NavLink>
            <NavLink to="/assortment-plans">Assortment Plans</NavLink>
            <NavLink to="/buy-plan">Buy Plan</NavLink>
            
            <span className="section-title">DESIGN</span>
            <NavLink to="/line-sheet">Line Sheet</NavLink>
            <NavLink to="/tech-packs">Tech Packs</NavLink>
            
            <span className="section-title">SAMPLES</span>
            <NavLink to="/pantone">Pantone</NavLink>
            <NavLink to="/pantone-library">Pantone Library</NavLink>
            <NavLink to="/print-strike">Print Strike</NavLink>
            <NavLink to="/pre-production">Pre-Production</NavLink>
            
            <span className="section-title">ORDERS</span>
            <NavLink to="/best-selling-styles">Best-Selling Styles</NavLink>
            <NavLink to="/repeat-orders">Repeat Orders</NavLink>
            <NavLink to="/fashion-orders">Fashion Orders</NavLink>
            
            <span className="section-title">R&D</span>
            <NavLink to="/development-status">Development Status</NavLink>
          </nav>
        </aside>
        <main className="main-content">
          <Header />
          <Routes>
            <Route path="/" element={<AssortmentPlans />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/aop-plans" element={<AOPPlans />} />
            <Route path="/assortment-plans" element={<AssortmentPlans />} />
            <Route path="/buy-plan" element={<BuyPlan />} />
            <Route path="/line-sheet" element={<LineSheet />} />
            <Route path="/tech-packs" element={<TechPacks />} />
            <Route path="/pantone" element={<Pantone />} />
            <Route path="/pantone-library" element={<PantoneLibrary />} />
            <Route path="/print-strike" element={<PrintStrike />} />
            <Route path="/pre-production" element={<PreProduction />} />
            <Route path="/best-selling-styles" element={<BestSellingStyles />} />
            <Route path="/repeat-orders" element={<RepeatOrders />} />
            <Route path="/fashion-orders" element={<FashionOrders />} />
            <Route path="/development-status" element={<DevelopmentStatus />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
