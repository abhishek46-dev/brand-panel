import React, { useState, useEffect, useCallback } from 'react';
import * as XLSX from 'xlsx';
import commentIcon from '../assets/comment-icon.svg';
import { io } from 'socket.io-client';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { API_BASE, SOCKET_URL } from '../config';

const statusColors = {

  PENDING: '#FACC15', 
  ACCEPTED: '#22C55E', 
  REJECTED: '#EF4444', 
};

const ArrowIcon = () => (
  <svg width="20" height="20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 5l4 5-4 5" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
);

const DocIcon = () => (
  <svg width="24" height="24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="24" height="24" rx="8" fill="#E0E7FF"/><path d="M8.5 9.5v5a1 1 0 001 1h5a1 1 0 001-1v-5a1 1 0 00-1-1h-5a1 1 0 00-1 1z" stroke="#2563EB" strokeWidth="1.5"/><path d="M10 12h4" stroke="#2563EB" strokeWidth="1.5" strokeLinecap="round"/></svg>
);

function groupByDesigner(techpacks) {
  const map = {};
  techpacks.forEach(tp => {
    const designer = tp.designer || tp.brandManager || 'Unknown';
    if (!map[designer]) {
      map[designer] = {
        name: designer,
        techPacks: 0,
        submittedOn: tp.timestamp || '',
        techPackDetails: [],
      };
    }
    map[designer].techPacks += 1;
    map[designer].techPackDetails.push(tp);
  });
  return Object.values(map);
}

// Expand each techpack into up to two variants (A and B)
// Colours are derived from extractedImages where source === 'rasterized'.
// We gather unique ocr_colours across those images and take the first two.
function expandTechpacks(techpacks) {
  const results = [];
  techpacks.forEach(tp => {
    // Collect colours from extracted rasterized images
    const rasterizedColours = (tp.extractedImages || [])
      .filter(img => img && img.source === 'rasterized')
      .flatMap(img => Array.isArray(img.ocr_colours) ? img.ocr_colours : []);

    // Remove duplicates while preserving order
    const uniqueColours = Array.from(new Set(rasterizedColours.filter(c => !!c)));

    // Fallback to tp.colour if no colours found
    const coloursToUse = uniqueColours.length > 0 ? uniqueColours.slice(0, 2) : [tp.colour].filter(Boolean);

    // Generate variants
    if (coloursToUse.length === 0) {
      // If no valid colors, push original tp once
      results.push(tp);
    } else {
      coloursToUse.forEach((col, idx) => {
        const suffix = idx === 0 ? 'A' : 'B';
        results.push({
          ...tp,
          colour: col || tp.colour,
          // Append suffix to styleId (ensure it's a string)
          styleId: `${tp.styleId || ''} ${suffix}`.trim(),
        });
      });
    }
  });
  return results;
}

const sampleComments = [
  { id: 1, sender: 'Sridhar', message: 'The pattern is wrong in the back. Can you add pleats both?', time: '2 Jul 2023 07:05 PM' },
  { id: 2, sender: 'Pranavi', message: 'The belt is not required. Please remove the cinched mark.', time: '2 Jul 2023 07:06 PM' },
];


const getStatusBadgeStyle = (status) => {
  if (status === 'ACCEPTED') {
    return {
      background: '#D1FADF',
      color: '#039855',
      border: '1.5px solid #A6F4C5',
      borderRadius: 999,
      padding: '2px 16px',
      fontWeight: 700,
      fontSize: 14,
      display: 'inline-block',
      minWidth: 80,
      textAlign: 'center',
    };
  } else if (status === 'REJECTED') {
    return {
      background: '#FEE4E2',
      color: '#D92D20',
      border: '1.5px solid #FDA29B',
      borderRadius: 999,
      padding: '2px 16px',
      fontWeight: 700,
      fontSize: 14,
      display: 'inline-block',
      minWidth: 80,
      textAlign: 'center',
    };
  } else {
    return {
      background: '#FEF9C3',
      color: '#D97706',
      border: '1.5px solid #FACC15',
      borderRadius: 999,
      padding: '2px 16px',
      fontWeight: 700,
      fontSize: 14,
      display: 'inline-block',
      minWidth: 80,
      textAlign: 'center',
    };
  }
};

const socket = io(SOCKET_URL, { autoConnect: true });

const currentUser = 'Shridhar';

// Helper to get full backend URL for file, supporting both attachments and fs buckets
const getFileUrl = (urlOrId, bucket = 'attachments') => {
  if (!urlOrId) return '';
  // If it's already a full URL, return as is
  if (urlOrId.startsWith('http')) return urlOrId;
  // If it's a /api/file/:fileId path, prepend backend
  if (urlOrId.startsWith('/api/file/')) return `${API_BASE}${urlOrId}`;
  // If it's just a fileId, build the full URL for the correct bucket
  if (bucket === 'fs') {
    return `${API_BASE}/api/fsfile/${urlOrId}`;
  }
  return `${API_BASE}/api/file/${urlOrId}`;
};

// Determine if techpack has any PDF reference
const hasPdf = (tp) => {
  const hasPdfUrl = !!tp.pdfUrl;
  const hasS3Key = !!tp.s3Key;
  console.log('🔍 Checking PDF availability for techpack:', tp.name, {
    hasPdfUrl,
    hasS3Key,
    pdfUrl: tp.pdfUrl,
    s3Key: tp.s3Key
  });
  return hasPdfUrl || hasS3Key;
};

// Build API URL to stream PDF via backend proxy (no presigned URL exposure)
const fetchSignedPdfUrl = async (tpId) => {
  // No prefetch; let iframe stream directly from backend
  return `${API_BASE}/api/techpacks/${tpId}/pdf`;
};

// Helper to check if a string is a base64 image data URL
const isBase64Image = (str) => typeof str === 'string' && str.startsWith('data:image');

const TechPacks = () => {
  const [designers, setDesigners] = useState([]);
  
  const [selectedDesigner, setSelectedDesigner] = useState(null);
  const [selectedTechPack, setSelectedTechPack] = useState(null);
  const [techPackStatus, setTechPackStatus] = useState({});
  const [selectedRows, setSelectedRows] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [viewMode, setViewMode] = useState('table');
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [showSourcingModal, setShowSourcingModal] = useState(false);
  // New: store selected PDF url to show inline
  const [selectedPdfUrl, setSelectedPdfUrl] = useState('');
  // New: store techpack meta for the opened PDF
  const [selectedPdfTp, setSelectedPdfTp] = useState(null);


  const [commentLoading, setCommentLoading] = useState(false);

  const fetchTechpacks = useCallback(() => {
    fetch(`${API_BASE}/api/techpacks`)
      .then(res => res.json())
      .then(data => {
        console.log('Fetched techpacks:', data);
      if (Array.isArray(data)) {
          
          setDesigners(groupByDesigner(data));
        } else {
          setDesigners([]);
        
        }
      })
      .catch(err => {
        setDesigners([]);
        
      });
  }, []);

  useEffect(() => {
    fetchTechpacks();
  }, [fetchTechpacks]);

  
  useEffect(() => {
    socket.on('connect', () => {
      console.log('Socket.IO connected successfully');
    });
    
    socket.on('disconnect', () => {
      console.log('Socket.IO disconnected');
    });
    
    socket.on('connect_error', (error) => {
      console.error('Socket.IO connection error:', error);
    });
    
    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('connect_error');
    };
  }, []);

  useEffect(() => {
    socket.on('techpack_status_updated', ({ id, status }) => {
      setDesigners(prevDesigners => {
        
        const newDesigners = prevDesigners.map(designer => ({
          ...designer,
          techPackDetails: designer.techPackDetails.map(tp =>
            tp._id === id ? { ...tp, status } : tp
          )
        }));
        return newDesigners;
      });
      setTechPackStatus(prev => ({
        ...prev,
        [`${selectedDesigner}_${id}`]: status
      }));
    });
    return () => socket.off('techpack_status_updated');
  }, [selectedDesigner]);

  useEffect(() => {
    if (selectedTechPack) {
     
      fetch(`/api/techpacks/${selectedTechPack}/comments`)
        .then(res => {
          if (!res.ok) {
            throw new Error('Failed to fetch comments');
          }
          return res.json();
        })
        .then(data => setComments(data || []))
        .catch(err => {
          console.error('Failed to fetch comments:', err);
          setComments([]);
        });
    } else {
      setComments([]);
    }
  }, [selectedTechPack]);

  useEffect(() => {
    socket.on('techpack_comment_added', ({ techpackId, comment }) => {
      if (techpackId === selectedTechPack) {
        setComments(prev => {
          // Check if comment already exists to avoid duplicates
          const commentExists = prev.some(c => 
            c.sender === comment.sender && 
            c.message === comment.message && 
            new Date(c.time).getTime() === new Date(comment.time).getTime()
          );
          if (commentExists) {
            return prev;
          }
          return [...prev, comment];
        });
      }
    });
    return () => socket.off('techpack_comment_added');
  }, [selectedTechPack]);

  useEffect(() => {
    const handleNotification = (data) => {
      if (data.type === 'techpack_uploaded') {
        let msg = 'New Tech Pack uploaded';
        if (data.brandManager && data.name) {
          msg = `New Tech Pack uploaded by ${data.brandManager}: ${data.name}`;
        } else if (data.brandManager) {
          msg = `New Tech Pack uploaded by ${data.brandManager}`;
        } else if (data.name) {
          msg = `New Tech Pack uploaded: ${data.name}`;
        }
        toast.success(msg);
      }
    };
    socket.on('notification', handleNotification);
    return () => socket.off('notification', handleNotification);
  }, []);

  const handleAddComment = async () => {
    if (!newComment.trim() || !selectedTechPack) return;
    setCommentLoading(true);
    const commentText = newComment.trim();
    const commentData = {
      sender: currentUser,
      message: commentText,
      time: new Date()
    };
    try {
      socket.emit('add_techpack_comment', {
        techpackId: selectedTechPack,
        sender: currentUser,
        message: commentText
      });
      setNewComment('');
      try {
        await fetch(`/api/techpacks/${selectedTechPack}/comments`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sender: currentUser, message: commentText })
        });
      } catch(apiErr) {
        console.error('REST comment save failed:', apiErr);
      }
    } catch (err) {
      setComments(prev => [...prev, commentData]);
      setNewComment('');
      try {
        await fetch(`/api/techpacks/${selectedTechPack}/comments`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sender: currentUser, message: commentText })
        });
      } catch(apiErr) {
        console.error('REST comment save failed:', apiErr);
      }
    } finally {
      setCommentLoading(false);
    }
  };

  const handleNotificationClick = (techpackId) => {
    // Find the techpack and set it as selected
    const allTechPacks = designers.flatMap(designer => designer.techPackDetails);
    const techpack = allTechPacks.find(tp => tp._id === techpackId);
    
    if (techpack) {
      // Find which designer this techpack belongs to
      const designerIndex = designers.findIndex(designer => 
        designer.techPackDetails.some(tp => tp._id === techpackId)
      );
      
      if (designerIndex !== -1) {
        setSelectedDesigner(designerIndex);
        setSelectedTechPack(techpackId);
      }
    }
  };

  if (selectedDesigner === null) {
    return (
      <div style={{ padding: 32, background: '#F9FAFB', minHeight: '100vh' }}>
        <ToastContainer position="top-right" autoClose={4000} />
        <h2 style={{ fontWeight: 700, fontSize: 28, marginBottom: 4 }}>Tech Packs</h2>
        <p style={{ color: '#6B7280', marginBottom: 32, fontSize: 16 }}>
          Track the status and progress of your best-selling styles.
        </p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <input
            type="text"
            placeholder="Search Designers"
            style={{
              padding: '12px 16px',
              borderRadius: 8,
              border: '1px solid #E5E7EB',
              fontSize: 15,
              width: 320,
              background: '#fff',
              marginRight: 16
            }}
          />
          <div style={{ display: 'flex', gap: 12 }}>
            <button style={{ padding: '10px 18px', borderRadius: 8, border: '1px solid #E5E7EB', background: '#fff', fontWeight: 500, fontSize: 15, display: 'flex', alignItems: 'center', gap: 8 }}>
              <svg width="18" height="18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 9h12M9 3v12" stroke="#6B7280" strokeWidth="2" strokeLinecap="round"/></svg>
              FILTER
            </button>
            <button style={{ padding: '10px 18px', borderRadius: 8, border: '1px solid #E5E7EB', background: '#fff', fontWeight: 500, fontSize: 15, display: 'flex', alignItems: 'center', gap: 8 }}>
              <svg width="18" height="18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 9l3 3 3-3" stroke="#6B7280" strokeWidth="2" strokeLinecap="round"/></svg>
              SORT
            </button>
          </div>
        </div>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 28
        }}>
          {designers.map((designer, idx) => (
            <div
              key={designer.name}
              style={{
                background: '#fff',
                borderRadius: 16,
                boxShadow: '0 2px 8px #0001',
                border: '1px solid #E5E7EB',
                minWidth: 300,
                minHeight: 120,
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'box-shadow 0.2s',
              }}
              onClick={() => setSelectedDesigner(idx)}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '24px 24px 0 24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <DocIcon />
                  <span style={{ fontWeight: 600, fontSize: 18 }}>{designer.name}</span>
                </div>
                <ArrowIcon />
              </div>
              <div style={{ background: '#F9FAFB', borderBottomLeftRadius: 16, borderBottomRightRadius: 16, marginTop: 18, padding: '18px 24px 18px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 13, color: '#6B7280', fontWeight: 500, letterSpacing: 1 }}>TECH PACKS</div>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{designer.techPacks.toString().padStart(2, '0')}</div>
                </div>
                <div>
                  <div style={{ fontSize: 13, color: '#6B7280', fontWeight: 500, letterSpacing: 1 }}>SUBMITTED ON</div>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>{designer.submittedOn}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Show tech pack table for selected designer
  const designer = designers[selectedDesigner];
  // Derive flat list of tech packs for table/grid view
  let techPacks = designer.techPackDetails.map(tp => ({
    ...tp,
    category: tp.category || tp.articletype || '',
    printTechnique: 'Puff Print',
  }));
  // Filter by status
  if (statusFilter !== 'ALL') {
    techPacks = techPacks.filter(tp => tp.status === statusFilter);
  }
  // Filter by search term (case-insensitive, by name)
  if (searchTerm.trim()) {
    techPacks = techPacks.filter(tp =>
      tp.name && tp.name.toLowerCase().includes(searchTerm.trim().toLowerCase())
    );
  }

  // Row selection handler
  const handleSelectRow = (rowKey, checked) => {
    setSelectedRows(prev =>
      checked ? [...prev, rowKey] : prev.filter(k => k !== rowKey)
    );
  };

  // Excel Export
  const handleExportToExcel = () => {
    // Get selected tech packs
        // Flatten techpacks from designers for lookup
    const allTechpacks = designers.flatMap(d => d.techPackDetails);
    const selectedTechPacks = allTechpacks.filter(tp => selectedRows.includes(tp._id));
    if (selectedTechPacks.length === 0) return;
            // Expand selected techpacks so the Excel contains separate rows for first two non-RGB colours
    const excelVariants = expandTechpacks(selectedTechPacks);
    // Prepare data for Excel
    const excelData = excelVariants.map(tp => ({
      Name: tp.name,
      Description: tp.description,
      Category: tp.category || tp.articletype || '',
      Colour: tp.colour,
      Fit: tp.fit,
      'Print Technique': tp.printTechnique,
      StyleID: tp.styleId || '',
      Status: tp.status,
      PDF: tp.pdfUrl ? getFileUrl(tp.pdfUrl, tp.bucket) : '',
    }));
    // 1. Download the Excel locally for the user
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(excelData);
    XLSX.utils.book_append_sheet(wb, ws, 'TechPacks');
    XLSX.writeFile(wb, 'selected_techpacks.xlsx');

    // 2. Send to backend for server-side Excel creation & S3 upload
    fetch(`${API_BASE}/api/techpack-excel/export`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ techpackIds: selectedRows, uploader: currentUser }),
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          toast.success('Excel uploaded to cloud successfully');
        } else {
          toast.error('Export failed');
        }
      })
      .catch(err => {
        console.error('Export error:', err);
        // Local download already succeeded – inform only about cloud failure
        toast.error('Cloud upload error');
      });
  };

  // Submit to Sourcing Manager
  const handleSubmitToSourcing = () => {
    setShowSourcingModal(true);
  };

  // Comments modal
  const CommentsModal = ({ onClose }) => {
    const [localComment, setLocalComment] = useState('');
    
    const handleLocalAddComment = async () => {
      if (!localComment.trim() || !selectedTechPack) return;
      
      setCommentLoading(true);
      const commentText = localComment.trim();
      const commentData = {
        sender: currentUser,
        message: commentText,
        time: new Date()
      };
      try {
        socket.emit('add_techpack_comment', {
          techpackId: selectedTechPack,
          sender: currentUser,
          message: commentText
        });
        setLocalComment('');
        try {
          await fetch(`/api/techpacks/${selectedTechPack}/comments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sender: currentUser, message: commentText })
          });
        } catch(apiErr) {
          console.error('REST comment save failed:', apiErr);
        }
      } catch (err) {
        setComments(prev => [...prev, commentData]);
        setLocalComment('');
        try {
          await fetch(`/api/techpacks/${selectedTechPack}/comments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sender: currentUser, message: commentText })
          });
        } catch(apiErr) {
          console.error('REST comment save failed:', apiErr);
        }
      } finally {
        setCommentLoading(false);
      }
    };

    return (
      <div style={{ position: 'fixed', inset: 0, background: '#0008', zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ background: '#fff', borderRadius: 16, width: 400, maxWidth: '98vw', padding: 24, position: 'relative' }}>
          <button onClick={onClose} style={{ position: 'absolute', top: 8, right: 12, background: 'none', border: 'none', fontSize: 24, cursor: 'pointer', zIndex: 2 }}>&times;</button>
          <h3 style={{ fontWeight: 700, fontSize: 20, marginBottom: 16 }}>Comments</h3>
          <div style={{ maxHeight: 300, overflowY: 'auto', marginBottom: 16 }}>
            {comments.length === 0 ? (
              <p style={{ color: '#6B7280', textAlign: 'center', fontStyle: 'italic' }}>No comments yet. Be the first to comment!</p>
            ) : (
              comments.map((c, index) => (
                <div key={index} style={{ marginBottom: 12, padding: '8px 12px', background: '#F9FAFB', borderRadius: 8 }}>
                  <div style={{ fontWeight: 600, color: '#2563EB' }}>{c.sender}</div>
                  <div style={{ fontSize: 13, color: '#6B7280', marginBottom: 4 }}>
                    {new Date(c.time).toLocaleString()}
                  </div>
                  <div style={{ fontSize: 15, marginTop: 2, color: '#374151' }}>{c.message}</div>
                </div>
              ))
            )}
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
            <textarea 
              placeholder="Write a comment..." 
              value={localComment}
              onChange={(e) => {
                console.log('Textarea onChange:', e.target.value);
                setLocalComment(e.target.value);
              }}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleLocalAddComment();
                }
              }}
              style={{ 
                flex: 1,
                borderRadius: 8, 
                border: '1px solid #E5E7EB', 
                padding: 12, 
                fontSize: 15, 
                resize: 'none',
                minHeight: 60,
                fontFamily: 'inherit'
              }} 
              rows={3}
              disabled={commentLoading}
            />
            <button 
              onClick={handleLocalAddComment}
              disabled={!localComment.trim() || commentLoading}
              style={{ 
                background: commentLoading || !localComment.trim() ? '#9CA3AF' : '#2563EB', 
                color: '#fff', 
                border: 'none', 
                borderRadius: 8, 
                padding: '12px 20px', 
                fontWeight: 600, 
                fontSize: 14, 
                cursor: commentLoading || !localComment.trim() ? 'not-allowed' : 'pointer',
                minWidth: 80
              }}
            >
              {commentLoading ? 'Sending...' : 'Send'}
            </button>
          </div>
          {/* Debug info */}
          <div style={{ marginTop: 12, fontSize: 12, color: '#6B7280' }}>
            <div>Selected TechPack: {selectedTechPack}</div>
            <div>Socket Connected: {socket.connected ? 'Yes' : 'No'}</div>
            <div>Comments Count: {comments.length}</div>
            <div>Local Comment Length: {localComment.length}</div>
            <div>Local Comment Value: "{localComment}"</div>
            
            {/* Test input */}
            <div style={{ marginTop: 8 }}>
              <input 
                type="text"
                placeholder="Test input"
                value={localComment}
                onChange={(e) => {
                  console.log('Test input onChange:', e.target.value);
                  setLocalComment(e.target.value);
                }}
                style={{ 
                  width: '100%', 
                  padding: '4px 8px', 
                  border: '1px solid #ccc',
                  borderRadius: 4,
                  fontSize: 12
                }}
              />
            </div>
            
            {/* Simple test textarea */}
            <div style={{ marginTop: 8 }}>
              <textarea
                placeholder="Simple test textarea"
                value={localComment}
                onChange={(e) => {
                  console.log('Simple test textarea onChange:', e.target.value);
                  setLocalComment(e.target.value);
                }}
                style={{ 
                  width: '100%', 
                  height: 40,
                  padding: '4px 8px', 
                  border: '1px solid #ccc',
                  borderRadius: 4,
                  fontSize: 12,
                  resize: 'none'
                }}
              />
            </div>
            
            <button 
              onClick={async () => {
                try {
                  const response = await fetch(`/api/test-comment/${selectedTechPack}`);
                  const result = await response.json();
                  console.log('Test comment result:', result);
                  alert('Test comment added! Check console for details.');
                } catch (err) {
                  console.error('Test comment failed:', err);
                  alert('Test comment failed! Check console for details.');
                }
              }}
              style={{
                marginTop: 8,
                background: '#10B981',
                color: '#fff',
                border: 'none',
                borderRadius: 4,
                padding: '4px 8px',
                fontSize: 10,
                cursor: 'pointer'
              }}
            >
              Test Comment
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Show tech pack details modal
  if (selectedTechPack) {
    const tp = techPacks.find(t => t._id === selectedTechPack);
    const status = tp.status;
    return (
      <div style={{ position: 'fixed', inset: 0, background: '#0008', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ background: '#fff', borderRadius: 16, width: 900, maxWidth: '98vw', padding: 32, position: 'relative', minHeight: 600 }}>
          {/* Close button */}
          <button onClick={() => setSelectedTechPack(null)} style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', fontSize: 28, cursor: 'pointer', zIndex: 2 }}>&times;</button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ fontWeight: 700, fontSize: 26 }}>{tp.name}</div>
            <span style={getStatusBadgeStyle(status)}>{status}</span>
          </div>
          <div style={{ color: '#6B7280', margin: '12px 0 20px 0', fontSize: 18 }}>{tp.description}</div>
          <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
            <span style={{ background: '#F3F4F6', borderRadius: 6, padding: '4px 14px', fontSize: 15 }}>{tp.category}</span>
            <span style={{ background: '#F3F4F6', borderRadius: 6, padding: '4px 14px', fontSize: 15 }}>{tp.colour}</span>
            <span style={{ background: '#F3F4F6', borderRadius: 6, padding: '4px 14px', fontSize: 15 }}>{tp.fit}</span>
            <span style={{ background: '#F3F4F6', borderRadius: 6, padding: '4px 14px', fontSize: 15 }}>{tp.printTechnique}</span>
          </div>
          {/* Image container with comment button in top right */}
          <div style={{ display: 'flex', justifyContent: 'center', margin: '40px 0', position: 'relative', height: 400, background: '#fafbfc', borderRadius: 16, boxShadow: '0 2px 12px #0001' }}>
            {isBase64Image(tp.previewUrl) ? (
              <img src={tp.previewUrl} alt="Tech Pack" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 12 }} />
            ) : (
              <img src={getFileUrl(tp.previewUrl, tp.bucket)} alt="Tech Pack" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 12 }} />
            )}
            <button 
              style={{ 
                position: 'absolute', 
                top: 18, 
                right: 24, 
                background: '#2563EB', 
                border: 'none', 
                borderRadius: '50%', 
                width: 44, 
                height: 44, 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                cursor: 'pointer', 
                boxShadow: '0 2px 8px #0002' 
              }} 
              title="Comment" 
              onClick={() => setShowComments(true)}
            >
              <img src={commentIcon} alt="Comment" width={24} height={24} style={{ filter: 'brightness(0) invert(1)' }} />
            </button>
          </div>
          {/* PDF Open Button */}
          {hasPdf(tp) && (
            <div style={{ margin: '24px 0' }}>
              <button
                onClick={async () => {
                  const url = await fetchSignedPdfUrl(tp._id);
                  if (url) {
                    setSelectedPdfUrl(url);
                    setSelectedPdfTp(tp);
                  }
                }}
                style={{ color: '#fff', background: '#2563EB', fontWeight: 600, fontSize: 16, padding: '10px 24px', border: 'none', borderRadius: 8, cursor: 'pointer' }}
              >
                Open PDF
              </button>
            </div>
          )}
          
          {status === 'SUBMITTED' && (
            <div style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              background: '#0a2236',
              color: '#fff',
              borderBottomLeftRadius: 16,
              borderBottomRightRadius: 16,
              padding: '18px 32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              zIndex: 10
            }}>
              <span>Click anywhere to comment on the techpack</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                <span style={{ fontWeight: 600, marginRight: 18 }}>Action:</span>
                <button
                  style={{ background: '#EF4444', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 28px', fontWeight: 700, fontSize: 16, cursor: 'pointer' }}
                  onClick={async () => {
                    // Emit socket event for real-time updates
                    socket.emit('update_techpack_status', { id: tp._id, status: 'REJECTED' });
                    
                    // Also update via REST API for reliability
                    try {
                      await fetch(`/api/techpacks/${tp._id}/status`, {
                        method: 'PUT',
                        headers: {
                          'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({ status: 'REJECTED' }),
                      });
                    } catch (err) {
                      console.error('Failed to update status via API:', err);
                    }
                    
                    setSelectedTechPack(null);
                  }}
                >Reject</button>
                <button
                  style={{ background: '#22C55E', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 28px', fontWeight: 700, fontSize: 16, cursor: 'pointer' }}
                  onClick={async () => {
                    // Emit socket event for real-time updates
                    socket.emit('update_techpack_status', { id: tp._id, status: 'ACCEPTED' });
                    
                    // Also update via REST API for reliability
                    try {
                      await fetch(`/api/techpacks/${tp._id}/status`, {
                        method: 'PUT',
                        headers: {
                          'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({ status: 'ACCEPTED' }),
                      });
                    } catch (err) {
                      console.error('Failed to update status via API:', err);
                    }
                    
                    setSelectedTechPack(null);
                  }}
                >Accept</button>
              </div>
            </div>
          )}
          {status === 'ACCEPTED' && (
            <div style={{ marginTop: 32, textAlign: 'center' }}>
              <div style={{ background: '#22C55E', color: '#fff', borderRadius: 10, padding: '12px 36px', display: 'inline-block', fontWeight: 700, fontSize: 20 }}>
                Tech packs Accepted Successfully
              </div>
            </div>
          )}
          {status === 'REJECTED' && (
            <div style={{ marginTop: 32, textAlign: 'center' }}>
              <div style={{ background: '#EF4444', color: '#fff', borderRadius: 10, padding: '12px 36px', display: 'inline-block', fontWeight: 700, fontSize: 20 }}>
                Tech packs Rejected Successfully
              </div>
            </div>
          )}
          {showComments && <CommentsModal onClose={() => setShowComments(false)} />}
        </div>
      </div>
    );
  }

 
  return (
    <div style={{ padding: 32 }}>
      <button onClick={() => setSelectedDesigner(null)} style={{ marginBottom: 24, background: 'none', border: 'none', color: '#2563EB', fontWeight: 600, fontSize: 16, cursor: 'pointer' }}>{'< All Designers'}</button>
      <h2 style={{ fontWeight: 700, fontSize: 24 }}>Tech Pack Details</h2>
      <div style={{ margin: '24px 0', display: 'flex', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <input
            placeholder="Search Techpack"
            style={{ padding: '8px 16px', borderRadius: 6, border: '1px solid #D1D5DB', fontSize: 15, width: 240 }}
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
          <div style={{ position: 'relative' }}>
            <button
              style={{ padding: '8px 16px', borderRadius: 6, border: '1px solid #D1D5DB', background: '#fff', fontWeight: 500, fontSize: 15 }}
              onClick={() => setShowFilterDropdown(v => !v)}
            >
              FILTER
            </button>
            {showFilterDropdown && (
              <div style={{ position: 'absolute', top: 40, left: 0, background: '#fff', border: '1px solid #D1D5DB', borderRadius: 8, boxShadow: '0 2px 8px #0001', zIndex: 10, minWidth: 180 }}>
                <div style={{ padding: 12, fontWeight: 600, borderBottom: '1px solid #eee' }}>Status</div>
                <div style={{ padding: 8 }}>
                  <label style={{ display: 'block', marginBottom: 6 }}>
                    <input type="radio" name="statusFilter" value="ALL" checked={statusFilter === 'ALL'} onChange={e => { setStatusFilter('ALL'); setShowFilterDropdown(false); }} /> All Status
                  </label>
                  <label style={{ display: 'block', marginBottom: 6 }}>
                    <input type="radio" name="statusFilter" value="PENDING" checked={statusFilter === 'PENDING'} onChange={e => { setStatusFilter('PENDING'); setShowFilterDropdown(false); }} /> Pending
                  </label>
                  <label style={{ display: 'block', marginBottom: 6 }}>
                    <input type="radio" name="statusFilter" value="ACCEPTED" checked={statusFilter === 'ACCEPTED'} onChange={e => { setStatusFilter('ACCEPTED'); setShowFilterDropdown(false); }} /> Accepted
                  </label>
                  <label style={{ display: 'block', marginBottom: 6 }}>
                    <input type="radio" name="statusFilter" value="REJECTED" checked={statusFilter === 'REJECTED'} onChange={e => { setStatusFilter('REJECTED'); setShowFilterDropdown(false); }} /> Rejected
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {/* Table view icon button */}
          <button
            onClick={() => setViewMode('table')}
            style={{
              background: viewMode === 'table' ? '#F3F4F6' : '#fff',
              border: '1px solid #D1D5DB',
              borderRadius: 6,
              padding: 8,
              display: 'flex',
              alignItems: 'center',
              cursor: 'pointer',
              outline: viewMode === 'table' ? '2px solid #2563EB' : 'none',
              boxShadow: viewMode === 'table' ? '0 0 0 2px #DBEAFE' : 'none',
            }}
            title="Table View"
          >
            {/* Table icon SVG */}
            <svg width="22" height="22" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="5" width="16" height="12" rx="2" stroke="#222" strokeWidth="1.5"/><path d="M3 9h16M3 13h16M8 5v12M14 5v12" stroke="#222" strokeWidth="1.5"/></svg>
          </button>
          {/* Grid view icon button */}
          <button
            onClick={() => setViewMode('grid')}
            style={{
              background: viewMode === 'grid' ? '#F3F4F6' : '#fff',
              border: '1px solid #D1D5DB',
              borderRadius: 6,
              padding: 8,
              display: 'flex',
              alignItems: 'center',
              cursor: 'pointer',
              outline: viewMode === 'grid' ? '2px solid #2563EB' : 'none',
              boxShadow: viewMode === 'grid' ? '0 0 0 2px #DBEAFE' : 'none',
            }}
            title="Grid View"
          >
            {/* Grid icon SVG */}
            <svg width="22" height="22" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="5" width="6" height="6" rx="1.5" stroke="#222" strokeWidth="1.5"/><rect x="13" y="5" width="6" height="6" rx="1.5" stroke="#222" strokeWidth="1.5"/><rect x="3" y="13" width="6" height="6" rx="1.5" stroke="#222" strokeWidth="1.5"/><rect x="13" y="13" width="6" height="6" rx="1.5" stroke="#222" strokeWidth="1.5"/></svg>
          </button>
        </div>
      </div>
      {viewMode === 'table' ? (
        <div style={{ overflowX: 'auto', background: '#fff', borderRadius: 12, boxShadow: '0 1px 4px #0001' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#F3F4F6', textAlign: 'left' }}>
                <th style={{ padding: 12 }}>
                  <input
                    type="checkbox"
                    checked={selectedRows.length === techPacks.filter(tp => tp.status === 'ACCEPTED').length && techPacks.filter(tp => tp.status === 'ACCEPTED').length > 0}
                    onChange={e => {
                      const acceptedIds = techPacks.filter(tp => tp.status === 'ACCEPTED').map(tp => tp._id);
                      if (e.target.checked) setSelectedRows(acceptedIds);
                      else setSelectedRows([]);
                    }}
                  />
                </th>
                <th style={{ padding: 12 }}>Tech Pack Name</th>
                <th style={{ padding: 12 }}>Description</th>
                <th style={{ padding: 12 }}>Category</th>
                <th style={{ padding: 12 }}>Colour</th>
                <th style={{ padding: 12 }}>Fit</th>
                <th style={{ padding: 12 }}>Print Technique</th>
                <th style={{ padding: 12 }}>Status</th>
                <th style={{ padding: 12 }}>PDF</th>
              </tr>
            </thead>
            <tbody>
              {techPacks.map(tp => (
                <tr
                  key={tp._id}
                  style={{ cursor: hasPdf(tp) ? 'pointer' : 'default', background: '#fff' }}
                  onClick={async () => {
                    if (hasPdf(tp)) {
                      const url = await fetchSignedPdfUrl(tp._id);
                      if (url) {
                        setSelectedPdfUrl(url);
                        setSelectedPdfTp(tp);
                      }
                    } else {
                      setSelectedTechPack(tp._id);
                    }
                  }}
                >
                  <td style={{ padding: 12 }}>
                    <input
                      type="checkbox"
                      checked={selectedRows.includes(tp._id)}
                      onChange={e => { e.stopPropagation(); handleSelectRow(tp._id, e.target.checked); }}
                      disabled={tp.status !== 'ACCEPTED'}
                    />
                  </td>
                  <td style={{ padding: 12 }}>{tp.name}</td>
                  <td style={{ padding: 12 }}>{tp.description}</td>
                  <td style={{ padding: 12 }}>{tp.category}</td>
                  <td style={{ padding: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{
                        display: 'inline-block',
                        width: 18,
                        height: 18,
                        borderRadius: '50%',
                        background: tp.colour,
                        border: '1px solid #ccc',
                        verticalAlign: 'middle'
                      }} />
                      <span style={{ verticalAlign: 'middle' }}>{tp.colour}</span>
                    </div>
                  </td>
                  <td style={{ padding: 12 }}>{tp.fit}</td>
                  <td style={{ padding: 12 }}>{tp.printTechnique}</td>
                  <td style={{ padding: 12 }}>
                    <span style={getStatusBadgeStyle(tp.status)}>{tp.status}</span>
                  </td>
                  <td style={{ padding: 12 }}>
                    {hasPdf(tp) && (
                      <button 
                        onClick={async e => { 
                          e.stopPropagation(); 
                          const url = await fetchSignedPdfUrl(tp._id); 
                          if (url) { setSelectedTechPack(tp._id); setSelectedPdfUrl(url); setSelectedPdfTp(tp); } 
                        }} 
                        style={{ 
                          color: '#2563EB', 
                          background: 'none', 
                          border: '1px solid #2563EB', 
                          borderRadius: '6px',
                          padding: '6px 12px',
                          cursor: 'pointer', 
                          fontWeight: 600,
                          fontSize: '13px'
                        }}
                        title="View PDF"
                      >
                        View PDF
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 32, background: '#fff', borderRadius: 12, boxShadow: '0 1px 4px #0001', padding: 32, maxWidth: '800px', margin: '0 auto' }}>
          {techPacks.map(tp => (
            <div
              key={tp._id}
              style={{
                border: '1px solid #E5E7EB',
                borderRadius: 12,
                background: '#fff',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                padding: 12,
                cursor: 'pointer'
              }}
              onClick={() => setSelectedTechPack(tp._id)}
            >
              {hasPdf(tp) ? (
                <iframe
                  src={`${API_BASE}/api/techpacks/${tp._id}/pdf`}
                  title={`${tp.name} PDF`}
                  style={{
                    width: '100%',
                    height: '500px',
                    border: 'none',
                    borderRadius: 8,
                    marginBottom: 12,
                    background: '#f9fafb'
                  }}
                />
              ) : isBase64Image(tp.previewUrl) ? (
                <img
                  src={tp.previewUrl}
                  alt={tp.name}
                  style={{
                    width: '100%',
                    height: 'auto',
                    maxHeight: '500px',
                    objectFit: 'contain',
                    borderRadius: 8,
                    marginBottom: 12,
                    background: '#f3f4f6'
                  }}
                />
              ) : (
                <img
                  src={getFileUrl(tp.previewUrl, tp.bucket)}
                  alt={tp.name}
                  style={{
                    width: '100%',
                    height: 'auto',
                    maxHeight: '500px',
                    objectFit: 'contain',
                    borderRadius: 8,
                    marginBottom: 12,
                    background: '#f3f4f6'
                  }}
                />
              )}
              <div style={{ fontWeight: 700, fontSize: 16, textAlign: 'center', marginBottom: 8 }}>{tp.name}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <span style={{
                  display: 'inline-block',
                  width: 18,
                  height: 18,
                  borderRadius: '50%',
                  background: tp.colour,
                  border: '1px solid #ccc',
                  verticalAlign: 'middle'
                }} />
                <span style={{ fontSize: 15 }}>{tp.colour}</span>
              </div>
              <span style={getStatusBadgeStyle(tp.status)}>{tp.status}</span>
              {/* Add PDF button to grid view */}
              {hasPdf(tp) && (
                <button 
                  onClick={async (e) => { 
                    e.stopPropagation(); 
                    const url = await fetchSignedPdfUrl(tp._id); 
                    if (url) { setSelectedTechPack(tp._id); setSelectedPdfUrl(url); setSelectedPdfTp(tp); } 
                  }} 
                  style={{ 
                    color: '#2563EB', 
                    background: 'none', 
                    border: '1px solid #2563EB', 
                    borderRadius: '6px',
                    padding: '8px 16px',
                    cursor: 'pointer', 
                    fontWeight: 600,
                    marginTop: '8px',
                    fontSize: '14px'
                  }}
                >
                  View PDF
                </button>
              )}
            </div>
          ))}
        </div>
      )}
      {selectedPdfUrl && (
        <PdfModal 
          url={selectedPdfUrl} 
          tpId={selectedPdfTp?._id}
          status={selectedPdfTp?.status}
          onClose={() => { setSelectedPdfUrl(''); setSelectedPdfTp(null); }}
          onComment={() => { setSelectedPdfUrl(''); setSelectedPdfTp(null); setShowComments(true); }} 
        />
      )}
      {showComments && <CommentsModal onClose={() => setShowComments(false)} />}
      {/* Show export and submit buttons if any accepted row is selected */}
      {selectedRows.length > 0 && (
        <div style={{ marginTop: 24, display: 'flex', justifyContent: 'flex-end', gap: 16 }}>
          <button
            style={{ background: '#10B981', color: '#fff', border: 'none', borderRadius: 8, padding: '14px 28px', fontWeight: 700, fontSize: 16, cursor: 'pointer' }}
            onClick={handleExportToExcel}
          >
            Convert to Excel
          </button>
          <button
            style={{ background: '#2563EB', color: '#fff', border: 'none', borderRadius: 8, padding: '14px 36px', fontWeight: 700, fontSize: 18, cursor: 'pointer' }}
            onClick={handleSubmitToSourcing}
          >
            Send to Sourcing Manager
          </button>
        </div>
      )}
    {showSourcingModal && <SourcingModal onClose={() => setShowSourcingModal(false)} selectedRows={selectedRows} />}
    </div>
  );
}

// Modal to select sourcing manager
// Enhanced PDF modal with better UX
const PdfModal = ({ url, tpId, status, onClose, onComment }) => (
  <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 2200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <div style={{ position: 'relative', background: '#fff', borderRadius: 12, width: '95%', maxWidth: 1200, height: '95%', boxShadow: '0 20px 40px rgba(0,0,0,0.3)', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ 
        padding: '16px 24px', 
        borderBottom: '1px solid #e5e7eb', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        background: '#f9fafb',
        borderTopLeftRadius: '12px',
        borderTopRightRadius: '12px'
      }}>
        <h3 style={{ margin: 0, fontWeight: 600, color: '#374151' }}>Tech Pack PDF Viewer</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            onClick={onComment}
            style={{
              background: '#2563EB',
              border: 'none',
              borderRadius: '50%',
              width: 36,
              height: 36,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
            title="Add Comment"
          >
            <img src={commentIcon} alt="Comment" width={20} height={20} style={{ filter: 'brightness(0) invert(1)' }} />
          </button>
          <button 
            onClick={onClose} 
            style={{ 
              background: 'none', 
              border: 'none', 
              fontSize: 24, 
              cursor: 'pointer',
              color: '#6b7280',
              padding: '4px',
              borderRadius: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '32px',
              height: '32px'
            }}
            title="Close"
          >
            ×
          </button>
        </div>
      </div>
      
      {/* PDF Content */}
      <div style={{ height: 'calc(100% - 80px)', padding: '0', position: 'relative' }}>
        {url ? (
          <iframe 
            src={`${url}#toolbar=1&navpanes=0`} 
            title="Techpack PDF" 
            style={{ 
              width: '100%', 
              height: '100%', 
              border: 'none', 
              borderRadius: '0 0 12px 12px',
              background: '#f9fafb'
            }} 
            onLoad={() => console.log('PDF loaded successfully')}
            onError={(e) => console.error('PDF failed to load:', e)}
          />
        ) : (
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            height: '100%',
            color: '#6b7280',
            fontSize: '16px'
          }}>
            Loading PDF...
          </div>
        )}

        {status === 'SUBMITTED' && (
          <div style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            background: '#0a2236',
            color: '#fff',
            padding: '14px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <span>Click anywhere to comment on the techpack</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontWeight: 600, marginRight: 12 }}>Action:</span>
              <button
                style={{ background: '#EF4444', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 20px', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}
                onClick={async () => {
                  try {
                    socket.emit('update_techpack_status', { id: tpId, status: 'REJECTED' });
                    await fetch(`/api/techpacks/${tpId}/status`, {
                      method: 'PUT',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ status: 'REJECTED' }),
                    });
                  } catch (err) {
                    console.error('Failed to update status via API:', err);
                  }
                  onClose();
                }}
              >Reject</button>
              <button
                style={{ background: '#22C55E', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 20px', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}
                onClick={async () => {
                  try {
                    socket.emit('update_techpack_status', { id: tpId, status: 'ACCEPTED' });
                    await fetch(`/api/techpacks/${tpId}/status`, {
                      method: 'PUT',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ status: 'ACCEPTED' }),
                    });
                  } catch (err) {
                    console.error('Failed to update status via API:', err);
                  }
                  onClose();
                }}
              >Accept</button>
            </div>
          </div>
        )}
      </div>
    </div>
  </div>
);

const SourcingModal = ({ onClose, selectedRows }) => {
  const [manager, setManager] = useState('ramesh');

  const handleSubmit = () => {
    if (selectedRows.length === 0) {
      toast.error('Select tech packs first');
      return;
    }
    fetch(`${API_BASE}/api/techpack-excel/export`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ techpackIds: selectedRows, uploader: currentUser, manager }),
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          toast.success('Sent to sourcing manager & uploaded');
        } else {
          toast.error('Failed to send');
        }
        onClose();
      })
      .catch(err => {
        console.error('Sourcing submit error:', err);
        toast.error('Server error');
        onClose();
      });
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#0008', zIndex: 2100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: '#fff', borderRadius: 16, width: 450, maxWidth: '95vw', padding: 28, position: 'relative' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: 12, right: 16, background: 'none', border: 'none', fontSize: 24, cursor: 'pointer' }}>&times;</button>
        <h3 style={{ fontWeight: 700, fontSize: 20, marginBottom: 20 }}>sharing excel and techpacks to Sourcing Manager</h3>
                <div style={{ marginBottom: 24 }}>
          <label style={{ display: 'block', marginBottom: 8, fontWeight: 600 }}>Select Sourcing Manager</label>
          <select value={manager} onChange={(e) => setManager(e.target.value)} style={{ padding: '8px 12px', borderRadius: 6, border: '1px solid #D1D5DB', fontSize: 15, width: '100%' }}>
            <option value="ramesh">Ramesh</option>
            <option value="naveen">Naveen</option>
            <option value="rohan">Rohan</option>
          </select>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
          <button onClick={onClose} style={{ background: '#9CA3AF', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', cursor: 'pointer' }}>Cancel</button>
          <button onClick={handleSubmit} style={{ background: '#2563EB', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', cursor: 'pointer' }}>Submit</button>
        </div>
      </div>
    </div>
  );
};

export default TechPacks;