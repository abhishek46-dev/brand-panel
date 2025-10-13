import React, { useState, useEffect, useCallback, useRef } from 'react';
import { io } from 'socket.io-client';
import commentIcon from '../assets/comment-icon.svg';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { API_BASE, SOCKET_URL } from '../config';

const socket = io(SOCKET_URL, { autoConnect: false });

const getStatusBadgeStyle = (status) => {
  return {
    background: status === 'ACCEPTED' ? '#D1FADF' : status === 'REJECTED' ? '#FEE4E2' : status === 'SUBMITTED' ? '#DBEAFE' : '#FEF9C3',
    color: status === 'ACCEPTED' ? '#039855' : status === 'REJECTED' ? '#D92D20' : status === 'SUBMITTED' ? '#1D4ED8' : '#D97706',
    border: `1.5px solid ${
      status === 'ACCEPTED' ? '#A6F4C5' : 
      status === 'REJECTED' ? '#FDA29B' : 
      status === 'SUBMITTED' ? '#93C5FD' : 
      '#FACC15'
    }`,
    borderRadius: 999,
    padding: '2px 16px',
    fontWeight: 700,
    fontSize: 14,
    display: 'inline-block',
    minWidth: 80,
    textAlign: 'center',
  };
};

function groupByBrandManager(lineSheets) {
  const map = {};
  lineSheets.forEach(ls => {
    const brandManager = ls.brandManager || 'Unknown';
    if (!map[brandManager]) {
      map[brandManager] = {
        name: brandManager,
        files: 0,
        date: '', 
        lineSheetDetails: [],
      };
    }
    map[brandManager].files += 1;
    map[brandManager].lineSheetDetails.push(ls);
    if (!map[brandManager].date || new Date(ls.addedDate) > new Date(map[brandManager].date)) {
      map[brandManager].date = ls.addedDate;
    }
  });
  
  return Object.values(map);
}



export default function LineSheet() {
  const [view, setView] = useState('designers');
  const [lineSheets, setLineSheets] = useState([]);
  const [designers, setDesigners] = useState([]);
  const [selectedDesigner, setSelectedDesigner] = useState(null);
  const [selectedLineSheet, setSelectedLineSheet] = useState(null);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);
  const [commentLoading, setCommentLoading] = useState(false);
  const [mainPreviewIndex, setMainPreviewIndex] = useState(0);
  const [lineSheetImages, setLineSheetImages] = useState([]);
  const [loadingImages, setLoadingImages] = useState(false);

  const lineSheetsRef = useRef(lineSheets);
  const selectedLineSheetRef = useRef(selectedLineSheet);

  useEffect(() => { lineSheetsRef.current = lineSheets; }, [lineSheets]);
  useEffect(() => { selectedLineSheetRef.current = selectedLineSheet; }, [selectedLineSheet]);

  const fetchLineSheets = useCallback(() => {
    fetch(`${API_BASE}/api/line--sheets`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setLineSheets(data);
          setDesigners(groupByBrandManager(data));
        } else {
          setLineSheets([]);
          setDesigners([]);
          console.error("Fetched data is not an array:", data);
        }
      })
      .catch(err => {
        setLineSheets([]);
        setDesigners([]);
        console.error("Failed to fetch line sheets:", err);
      });
  }, []);

  // --- Socket Setup (only once) ---
  useEffect(() => {
    socket.connect();

    const onStatusUpdated = ({ id, status }) => {
      setLineSheets(prevLineSheets =>
        prevLineSheets.map(ls => (ls.id === id ? { ...ls, status } : ls))
      );
      setDesigners(groupByBrandManager(lineSheetsRef.current));
      setSelectedLineSheet(prev => (prev && prev.id === id ? { ...prev, status } : prev));
    };

    const onCommentAdded = ({ linesheetId, comment }) => {
      if (
        selectedLineSheetRef.current &&
        selectedLineSheetRef.current.id === linesheetId
      ) {
        setComments(prev => {
          const exists = prev.some(
            c =>
              c.sender === comment.sender &&
              c.message === comment.message &&
              new Date(c.time).getTime() === new Date(comment.time).getTime()
          );
          if (exists) return prev;
          return [...prev, comment];
        });
      }
    };

    const onLineSheetUploaded = () => {
      fetchLineSheets();
    };

    socket.on('linesheet_status_updated', onStatusUpdated);
    socket.on('linesheet_comment_added', onCommentAdded);
    socket.on('linesheet_uploaded', onLineSheetUploaded);

    return () => {
      socket.off('linesheet_status_updated', onStatusUpdated);
      socket.off('linesheet_comment_added', onCommentAdded);
      socket.off('linesheet_uploaded', onLineSheetUploaded);
      socket.disconnect();
    };
  }, [fetchLineSheets]);

  useEffect(() => {
    fetchLineSheets();
  }, [fetchLineSheets]);

  // Fetch Comments from server
  useEffect(() => {
    if (showComments && selectedLineSheet) {
      fetch(`/api/line--sheets/${selectedLineSheet.id}/comments`)
        .then(res => res.json())
        .then(data => setComments(data || []))
        .catch(() => setComments([]));
    }
  }, [showComments, selectedLineSheet]);

  useEffect(() => {
    setMainPreviewIndex(0);
    if (selectedLineSheet) {
      // ALWAYS fetch from backend API to get fresh presigned URLs
      // This ensures we get valid S3 presigned URLs every time
      fetchLineSheetImages(selectedLineSheet._id || selectedLineSheet.id);
    } else {
      setLineSheetImages([]);
    }
  }, [selectedLineSheet]);

  const fetchLineSheetImages = async (lineSheetId) => {
    if (!lineSheetId) return;
    try {
      setLoadingImages(true);
      console.log(`Fetching images for line sheet: ${lineSheetId}`);
      const response = await fetch(`${API_BASE}/api/line-sheets/${lineSheetId}/images`);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to fetch images');
      }
      const data = await response.json();
      console.log('Fetched images:', data.images);
      setLineSheetImages(Array.isArray(data.images) ? data.images : []);
    } catch (error) {
      console.error('Error fetching line sheet images:', error);
      // If no images from API, check if there are any in the line sheet's files
      if (selectedLineSheet?.files?.length) {
        const imageFiles = selectedLineSheet.files.filter(file => 
          file.type?.startsWith('image/') || 
          file.name?.match(/\.(jpg|jpeg|png|gif|webp)$/i)
        );
        if (imageFiles.length > 0) {
          const imageUrls = imageFiles.map(file => 
            file.url || 
            (file.fileId ? `${API_BASE}/api/file/${file.fileId}` : null)
          ).filter(Boolean);
          setLineSheetImages(imageUrls);
          return;
        }
      }
      setLineSheetImages([]);
    } finally {
      setLoadingImages(false);
    }
  };

  // Send comment to server
  const handleSendComment = async (commentText) => {
    if (!commentText || !commentText.trim() || !selectedLineSheet) {
      return false;
    }
    setCommentLoading(true);
    try {
      // Send comment via socket
      socket.emit('add_linesheet_comment', {
        linesheetId: selectedLineSheet.id,
        sender: 'User',
        message: commentText.trim()
      });
      setCommentLoading(false);
      return true;
    } catch (error) {
      console.error('Error sending comment:', error);
      setCommentLoading(false);
      return false;
    }
  };

  // --- The rest is unchanged ---

  const DocIcon = () => (
    <svg width="24" height="24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="24" height="24" rx="8" fill="#E0E7FF"/><path d="M8.5 9.5v5a1 1 0 001 1h5a1 1 0 001-1v-5a1 1 0 00-1-1h-5a1 1 0 00-1 1z" stroke="#2563EB" strokeWidth="1.5"/><path d="M10 12h4" stroke="#2563EB" strokeWidth="1.5" strokeLinecap="round"/></svg>
  );

  const getImageFiles = (files) => {
    if (!Array.isArray(files)) return [];
    return files.filter(f => {
      const t = f.type ? f.type.toLowerCase() : '';
      if (t.includes('png') || t.includes('jpg') || t.includes('jpeg') || t.includes('webp') || t.startsWith('image/')) {
        return true;
      }
      if (f.name && f.name.match(/\.(png|jpg|jpeg|webp)$/i)) {
        return true;
      }
      return false;
    });
  };

  const renderFilePreview = (file) => {
    const isBase64 =
      (file.base64 && file.base64.startsWith('data:image')) ||
      (file.data && file.data.startsWith('data:image')) ||
      (file.previewUrl && file.previewUrl.startsWith('data:image'));
    const base64Src = file.base64 || file.data || file.previewUrl;
    const importedSrc = file.src;
    const fileUrl = `${API_BASE}/api/file/${file.fileId}`;
    const isPdf = (file.type && file.type.toLowerCase() === 'application/pdf') || (file.name && file.name.toLowerCase().endsWith('.pdf'));
    const isImage = (file.type && file.type.startsWith('image/')) || (file.name && file.name.match(/\.(png|jpg|jpeg|webp)$/i));
    
    if (isPdf) {
      return (
        <div style={{ width: '100%', textAlign: 'center' }}>
          {file.previewImage && (
            <img src={file.previewImage} alt={file.name + ' preview'} style={{ maxWidth: '100%', maxHeight: 180, marginBottom: 12, borderRadius: 8, boxShadow: '0 1px 4px #0001' }} />
          )}
          <iframe src={`${fileUrl}#toolbar=1&navpanes=0`} width="100%" height="500px" title={file.name} style={{ border: '1px solid #E5E7EB', borderRadius: 8, marginBottom: 8 }} />
          <div>
            <a href={fileUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#2563EB', fontWeight: 600, textDecoration: 'underline' }}>Download PDF</a>
          </div>
        </div>
      );
    } else if (isBase64) {
      return (
        <img src={base64Src} alt={file.name} style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 12 }} />
      );
    } else if (importedSrc) {
      return (
        <img src={importedSrc} alt={file.name} style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 12 }} />
      );
    } else if (isImage) {
      return (
        <img src={fileUrl} alt={file.name} style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 12 }} />
      );
    } else {
      return <div style={{ color: '#6B7280' }}>No preview available</div>;
    }
  };

  const renderDesignerList = () => (
    <div style={{ padding: '32px 32px', background: '#F9FAFB', minHeight: '100vh' }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>Line Sheets</h1>
      <p style={{ color: '#6B7280', fontSize: 16, marginBottom: 24 }}>
        View all line sheets and their statuses
      </p>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24, gap: 16 }}>
        <input
          type="text"
          placeholder="Search Designers..."
          style={{
            padding: '10px 18px',
            borderRadius: 8,
            border: '1px solid #E5E7EB',
            fontSize: 16,
            width: 320,
            flex: 'none',
          }}
        />
        <button style={{ marginLeft: 'auto', background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 8, padding: '8px 18px', fontWeight: 500, color: '#222', fontSize: 15, display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
          <svg width="18" height="18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 9l3 3 3-3" stroke="#222" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          SORT
        </button>
      </div>
      <div style={{ display: 'flex', gap: 24 }}>
        {designers.length === 0 ? (
          <p>No designers found with line sheets. Upload line sheets to see them here.</p>
        ) : (
          designers.map((designer, idx) => (
            <div
              key={designer._id || designer.name || idx}
              style={{
                background: '#fff',
                borderRadius: 12,
                boxShadow: '0 1px 4px #0001',
                border: '1px solid #E5E7EB',
                minWidth: 320,
                maxWidth: 340,
                flex: 1,
                cursor: 'pointer',
                transition: 'box-shadow 0.2s',
                display: 'flex',
                flexDirection: 'column',
                marginBottom: 0,
              }}
              onClick={() => { setSelectedDesigner(designer); setView('list'); setSelectedLineSheet(null); setShowComments(false); }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '20px 20px 0 20px' }}>
                <DocIcon />
                <span style={{ fontWeight: 600, fontSize: 18 }}>{designer.name}</span>
                <span style={{ marginLeft: 'auto', fontSize: 24, color: '#bbb' }}>›</span>
              </div>
              <div style={{ background: '#F9FAFB', borderBottomLeftRadius: 12, borderBottomRightRadius: 12, marginTop: 18, padding: '18px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 13, color: '#6B7280', fontWeight: 500, letterSpacing: 1 }}>LINE SHEET FILES</div>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{designer.files.toString().padStart(2, '0')}</div>
                </div>
                <div>
                  <div style={{ fontSize: 13, color: '#6B7280', fontWeight: 500, letterSpacing: 1 }}>SUBMITTED ON</div>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>{designer.date ? new Date(designer.date).toLocaleDateString('en-GB') : '-'}</div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  const renderLineSheetList = () => {
    if (!selectedDesigner) return null;
    const filteredLineSheets = lineSheets.filter(ls => ls.brandManager === selectedDesigner.name);

    return (
      <div style={{ padding: '32px 32px', background: '#F9FAFB', minHeight: '100vh' }}>
        <div style={{ color: '#6B7280', fontSize: 15, marginBottom: 8 }}>
          <span onClick={() => { setView('designers'); setSelectedDesigner(null); setSelectedLineSheet(null); }} style={{ cursor: 'pointer', textDecoration: 'underline' }}>All Designers</span> &gt; <span style={{ color: '#222' }}>{selectedDesigner.name}</span>
        </div>
        <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 24 }}>Line Sheets by {selectedDesigner.name}</h1>
        <div style={{
          background: '#fff',
          borderRadius: 16,
          padding: 24,
          maxWidth: 1600,
          margin: '0 auto',
          boxShadow: '0 2px 8px #0001',
          display: 'flex',
          gap: 24,
          height: 'calc(100vh - 200px)',
          overflow: 'hidden'
        }}>
          <div style={{ width: 340, borderRight: '1px solid #eee', paddingRight: 16, overflowY: 'auto', overflowX: 'hidden' }}>
            <input
              type="text"
              placeholder="Search Style ID ..."
              style={{
                padding: '8px 16px',
                borderRadius: 6,
                border: '1px solid #E5E7EB',
                width: '100%',
                fontSize: 16,
                marginBottom: 16,
              }}
            />
            {filteredLineSheets.length === 0 ? (
              <p>No line sheets for this designer.</p>
            ) : (
              filteredLineSheets.map((lsItem, idx) => (
                <div
                  key={lsItem._id || lsItem.id || idx}
                  style={{
                    background: lsItem.id === selectedLineSheet?.id ? '#e6f0fa' : '#f7fafc',
                    borderRadius: 8,
                    padding: '12px 12px',
                    marginBottom: 10,
                    cursor: 'pointer',
                    border: lsItem.id === selectedLineSheet?.id ? '2px solid #1976d2' : '1px solid #e5e7eb',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4
                  }}
                  onClick={() => { setSelectedLineSheet(lsItem); setShowComments(false); setView('detail'); }}
                >
                  <span style={getStatusBadgeStyle(lsItem.status)}>{lsItem.status}</span>
                  <span style={{ fontWeight: 500, fontSize: 15, color: '#222' }}>{lsItem.name}</span>
                  <span style={{ color: '#222', fontWeight: 600, fontSize: 14, textDecoration: 'underline' }}>
                    ID: {lsItem.id}
                  </span>
                </div>
              ))
            )}
          </div>
          <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column' }}>
            <p style={{ color: '#6B7280', fontSize: 16 }}>Select a line sheet from the left to view details.</p>
          </div>
        </div>
      </div>
    );
  };

  const renderLineSheetDetails = () => {
    if (!selectedLineSheet) return null;
    const ls = selectedLineSheet;
    const imageFiles = getImageFiles(ls.files || []);
    const hasImages = imageFiles.length > 0;
    const mainImage = hasImages ? imageFiles[mainPreviewIndex] : null;

    return (
      <div style={{ padding: '32px 32px', background: '#F9FAFB', minHeight: '100vh' }}>
        <div style={{ color: '#6B7280', fontSize: 15, marginBottom: 8 }}>
          <span onClick={() => { setView('list'); setSelectedLineSheet(null); }} style={{ cursor: 'pointer', textDecoration: 'underline' }}>Line Sheets by {selectedDesigner?.name}</span> &gt; <span style={{ color: '#222' }}>{ls.name}</span>
        </div>
        <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 24 }}>
          Line Sheet Details: {ls.id}
        </h1>
        <div style={{
          background: '#fff',
          borderRadius: 16,
          padding: 24,
          maxWidth: 1600,
          margin: '0 auto',
          boxShadow: '0 2px 8px #0001',
          display: 'flex',
          gap: 24,
          height: 'calc(100vh - 200px)',
          overflow: 'hidden'
        }}>
          <div style={{ width: 340, borderRight: '1px solid #eee', paddingRight: 16, overflowY: 'auto', overflowX: 'hidden' }}>
            <input
              type="text"
              placeholder="Search Style ID ..."
              style={{
                padding: '8px 16px',
                borderRadius: 6,
                border: '1px solid #E5E7EB',
                width: '100%',
                fontSize: 16,
                marginBottom: 16,
              }}
            />
            {lineSheets.filter(lsItem => lsItem.brandManager === selectedDesigner?.name).map((lsItem, idx) => (
              <div
                key={lsItem._id || lsItem.id || idx}
                style={{
                  background: lsItem.id === ls.id ? '#e6f0fa' : '#f7fafc',
                  borderRadius: 8,
                  padding: '12px 12px',
                  marginBottom: 10,
                  cursor: 'pointer',
                  border: lsItem.id === ls.id ? '2px solid #1976d2' : '1px solid #e5e7eb',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4
                }}
                onClick={() => { setSelectedLineSheet(lsItem); setShowComments(false); }}
              >
                <span style={getStatusBadgeStyle(lsItem.status)}>{lsItem.status}</span>
                <span style={{ fontWeight: 500, fontSize: 15, color: '#222' }}>{lsItem.name}</span>
                                  <span style={{ color: '#222', fontWeight: 600, fontSize: 14, textDecoration: 'underline' }}>
                    ID: {lsItem.id}
                  </span>
              </div>
            ))}
          </div>
          <div style={{ flex: 1, paddingLeft: 24, position: 'relative', minWidth: 0, overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontWeight: 700, fontSize: 22 }}>{ls.id}</span>
              <span style={{ marginLeft: 16, color: '#6B7280', fontWeight: 500 }}>{ls.description}</span>
              <span style={getStatusBadgeStyle(ls.status)}>{ls.status}</span>
            </div>
            <div style={{ fontWeight: 500, fontSize: 17, marginBottom: 6 }}>{ls.name}</div>
            <div style={{ color: '#6B7280', fontSize: 15, marginBottom: 18 }}>
              Fabric: {ls.articletype} · Gender: {ls.gender} · Season: {ls.season}
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', margin: '20px 0', position: 'relative', height: 'calc(100vh - 400px)', width: '100%', background: '#fafbfc', borderRadius: 16, boxShadow: '0 2px 12px #0001', overflow: 'hidden' }}>
              {loadingImages ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                  <p>Loading images...</p>
                </div>
              ) : lineSheetImages.length > 0 ? (
                <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                  {/* Quick 4-image grid */}
                  {lineSheetImages.length > 0 && (
                    <div style={{ display: 'flex', gap: 12, position: 'absolute', top: 12, left: 12, zIndex: 20 }}>
                      {lineSheetImages.slice(0, 4).map((img, idx) => (
                        <img
                          key={img}
                          src={img}
                          alt={`Preview ${idx + 1}`}
                          onClick={(e) => { e.stopPropagation(); setMainPreviewIndex(idx); }}
                          style={{
                            width: 80,
                            height: 80,
                            objectFit: 'cover',
                            borderRadius: 8,
                            cursor: 'pointer',
                            border: mainPreviewIndex === idx ? '3px solid #2563EB' : '1px solid #e5e7eb'
                          }}
                        />
                      ))}
                    </div>
                  )}

                  {/* Main image display */}
                  <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <img 
                      src={lineSheetImages[mainPreviewIndex]} 
                      alt={`Line Sheet ${mainPreviewIndex + 1}`} 
                      style={{ 
                        maxWidth: '100%', 
                        maxHeight: '100%', 
                        objectFit: 'contain',
                        borderRadius: 12
                      }} 
                    />
                  </div>
                  
                  {/* Navigation arrows */}
                  {lineSheetImages.length > 1 && (
                    <>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setMainPreviewIndex(prev => (prev > 0 ? prev - 1 : lineSheetImages.length - 1));
                        }}
                        style={{
                          position: 'absolute',
                          left: 20,
                          top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'rgba(0,0,0,0.5)',
                          color: 'white',
                          border: 'none',
                          borderRadius: '50%',
                          width: 40,
                          height: 40,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          zIndex: 10
                        }}
                      >
                        <ChevronLeft size={24} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setMainPreviewIndex(prev => (prev < lineSheetImages.length - 1 ? prev + 1 : 0));
                        }}
                        style={{
                          position: 'absolute',
                          right: 20,
                          top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'rgba(0,0,0,0.5)',
                          color: 'white',
                          border: 'none',
                          borderRadius: '50%',
                          width: 40,
                          height: 40,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          zIndex: 10
                        }}
                      >
                        <ChevronRight size={24} />
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', padding: '20px', textAlign: 'center' }}>
                  <p style={{ color: '#6B7280', marginBottom: '16px' }}>No images available for this line sheet.</p>
                  {selectedLineSheet?.files?.length > 0 && (
                    <button 
                      onClick={() => fetchLineSheetImages(selectedLineSheet.id)}
                      style={{
                        background: '#2563EB',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '8px 16px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: '500'
                      }}
                    >
                      Retry Loading Images
                    </button>
                  )}
                </div>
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
                  boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                  zIndex: 5
                }}
                onClick={() => setShowComments(true)}
                title="Show Comments"
              >
                <img src={commentIcon} alt="Comment" width={24} height={24} style={{ filter: 'brightness(0) invert(1)' }} />
              </button>
            </div>
            
            {/* Thumbnail navigation */}
            {lineSheetImages.length > 1 && (
              <div style={{ 
                display: 'flex', 
                gap: 12, 
                padding: '12px 0',
                overflowX: 'auto',
                margin: '0 -24px',
                paddingLeft: 24,
                paddingRight: 24,
                scrollbarWidth: 'thin',
                '&::-webkit-scrollbar': {
                  height: '6px'
                },
                '&::-webkit-scrollbar-thumb': {
                  backgroundColor: '#c1c1c1',
                  borderRadius: '3px'
                }
              }}>
                {lineSheetImages.map((img, idx) => (
                  <div 
                    key={img}
                    onClick={() => setMainPreviewIndex(idx)}
                    style={{
                      flex: '0 0 auto',
                      width: 80,
                      height: 80,
                      borderRadius: 8,
                      overflow: 'hidden',
                      border: `3px solid ${mainPreviewIndex === idx ? '#2563EB' : '#e5e7eb'}`,
                      cursor: 'pointer',
                      opacity: mainPreviewIndex === idx ? 1 : 0.7,
                      transition: 'all 0.2s',
                      '&:hover': {
                        opacity: 1
                      }
                    }}
                  >
                    <img 
                      src={img} 
                      alt={`Thumbnail ${idx + 1}`}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover'
                      }}
                    />
                  </div>
                ))}
              </div>
            )}
            {/* Image gallery below main preview */}
            {hasImages && imageFiles.length > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: 16, margin: '16px 0', overflowX: 'auto', padding: '0 16px' }}>
                {imageFiles.map((file, idx) => (
                  <div key={file.fileId} style={{ width: 120, height: 120, position: 'relative', flexShrink: 0 }}>
                    {renderFilePreview(file)}
                    {file.type && file.type.toLowerCase().endsWith('.pdf') && (
                      <a href={`${API_BASE}/api/file/${file.fileId}`} target="_blank" rel="noopener noreferrer" style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', textAlign: 'center', color: '#2563EB', fontWeight: 600, textDecoration: 'underline', fontSize: 12 }}>Download PDF</a>
                    )}
                  </div>
                ))}
              </div>
            )}
            {ls.pdfUrl && (
              <div style={{ margin: '24px 0' }}>
                <button
                  onClick={() => window.open(ls.pdfUrl, '_blank', 'noopener,noreferrer')}
                  style={{ color: '#fff', background: '#2563EB', fontWeight: 600, fontSize: 16, padding: '10px 24px', border: 'none', borderRadius: 8, cursor: 'pointer' }}
                >
                  Open PDF
                </button>
              </div>
            )}
            {/* Accept/Reject buttons for SUBMITTED status */}
            {ls.status === 'SUBMITTED' && (
              <div style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                background: '#0a2236',
                color: '#fff',
                borderBottomLeftRadius: 16,
                borderBottomRightRadius: 16,
                padding: '18px 24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                zIndex: 10,
                overflow: 'hidden'
              }}>
                <span>Click anywhere to comment on the Style</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                  <span style={{ fontWeight: 600, marginRight: 18 }}>Action:</span>
                  <button
                    style={{ background: '#EF4444', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 28px', fontWeight: 700, fontSize: 16, cursor: 'pointer' }}
                    onClick={async () => {
                      socket.emit('update_linesheet_status', { id: ls.id, status: 'REJECTED' });
                      setSelectedLineSheet({ ...ls, status: 'REJECTED' });
                      setLineSheets(prev => prev.map(item => item.id === ls.id ? { ...item, status: 'REJECTED' } : item));
                      setDesigners(prev => prev.map(designer => ({
                        ...designer,
                        lineSheetDetails: designer.lineSheetDetails.map(item => item.id === ls.id ? { ...item, status: 'REJECTED' } : item)
                      })));
                    }}
                  >Reject</button>
                  <button
                    style={{ background: '#22C55E', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 28px', fontWeight: 700, fontSize: 16, cursor: 'pointer' }}
                    onClick={async () => {
                      socket.emit('update_linesheet_status', { id: ls.id, status: 'ACCEPTED' });
                      setSelectedLineSheet({ ...ls, status: 'ACCEPTED' });
                      setLineSheets(prev => prev.map(item => item.id === ls.id ? { ...item, status: 'ACCEPTED' } : item));
                      setDesigners(prev => prev.map(designer => ({
                        ...designer,
                        lineSheetDetails: designer.lineSheetDetails.map(item => item.id === ls.id ? { ...item, status: 'ACCEPTED' } : item)
                      })));
                    }}
                  >Accept</button>
                </div>
              </div>
            )}
            {ls.status === 'ACCEPTED' && (
              <div style={{ marginTop: 32, textAlign: 'center' }}>
                <div style={{ background: '#22C55E', color: '#fff', borderRadius: 10, padding: '12px 36px', display: 'inline-block', fontWeight: 700, fontSize: 20 }}>
                  Line Sheet Accepted Successfully
                </div>
              </div>
            )}
            {ls.status === 'REJECTED' && (
              <div style={{ marginTop: 32, textAlign: 'center' }}>
                <div style={{ background: '#EF4444', color: '#fff', borderRadius: 10, padding: '12px 36px', display: 'inline-block', fontWeight: 700, fontSize: 20 }}>
                  Line Sheet Rejected
                </div>
              </div>
            )}
          </div>
          {showComments && (
            <CommentsModal
              comments={comments}
              onSend={handleSendComment}
              onClose={() => setShowComments(false)}
              commentLoading={commentLoading}
            />
          )}
        </div>
      </div>
    );
  };

  const CommentsModal = ({ comments, onSend, onClose, commentLoading }) => {
    const [localComment, setLocalComment] = React.useState('');
    const inputRef = React.useRef();

    const handleLocalAddComment = async () => {
      if (!localComment.trim() || !selectedLineSheet) return;
      setCommentLoading(true);
      const success = await onSend(localComment.trim());
      if (success) setLocalComment('');
      setCommentLoading(false);
      inputRef.current && inputRef.current.focus();
    };

    return (
      <div style={{ position: 'fixed', inset: 0, background: '#0008', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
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
              ref={inputRef}
              placeholder="Write a comment..."
              value={localComment}
              onChange={(e) => setLocalComment(e.target.value)}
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
        </div>
      </div>
    );
  };

  return (
    <div>
      {view === 'designers' && renderDesignerList()}
      {view === 'list' && renderLineSheetList()}
      {view === 'detail' && renderLineSheetDetails()}
    </div>
  );
}