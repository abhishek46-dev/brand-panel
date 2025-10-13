import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { SOCKET_URL } from '../config';

const socket = io(SOCKET_URL, { autoConnect: true });

const Header = ({ onNotificationClick }) => {
  const [showChat, setShowChat] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [hasNotification, setHasNotification] = useState(false);
  const [techpackNotifications, setTechpackNotifications] = useState([]);

  const chatMessages = [
    { id: 1, sender: 'Sridhar', message: 'Please review the latest tech pack changes', time: '2m ago' },
    { id: 2, sender: 'Vivek', message: 'Updates for SS25 collection needed by EOD', time: '1h ago' },
    { id: 3, sender: 'Gautham', message: 'New design requirements for the next sprint', time: '3h ago' },
  ];

  const notifications = [
    { id: 1, title: 'Tech Pack Approved', message: 'Sridhar has approved your tech pack submission', time: '5m ago' },
    { id: 2, title: 'New Comment', message: 'Vivek commented on SS25 collection', time: '1h ago' },
    { id: 3, title: 'Deadline Reminder', message: 'Gautham: Tech pack review meeting at 3 PM', time: '2h ago' },
  ];

  const profileData = {
    name: 'Abhishek Raj',
    role: 'Designer',
    email: 'abhishek.raj@modozo.com',
  };

  useEffect(() => {
    const handleNotification = (data) => {
      if (data.type === 'techpack_uploaded') {
        const newNotification = {
          id: Date.now(),
          title: 'New Tech Pack Uploaded',
          message:
            data.brandManager && data.name
              ? `New Tech Pack uploaded by ${data.brandManager}: ${data.name}`
              : data.brandManager
              ? `New Tech Pack uploaded by ${data.brandManager}`
              : data.name
              ? `New Tech Pack uploaded: ${data.name}`
              : 'New Tech Pack uploaded',
          time: 'Just now',
          type: 'techpack_upload',
          techpackId: data._id
        };
        setTechpackNotifications(prev => [newNotification, ...prev]);
        setHasNotification(true);
      }
    };
    socket.on('notification', handleNotification);
    return () => socket.off('notification', handleNotification);
  }, []);

  // Load notifications from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('techpackNotifications');
    if (saved) {
      setTechpackNotifications(JSON.parse(saved));
      setHasNotification(JSON.parse(saved).length > 0);
    }
  }, []);

  // Save notifications to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('techpackNotifications', JSON.stringify(techpackNotifications));
  }, [techpackNotifications]);

  const handleNotificationClick = (notification) => {
    if (notification.type === 'techpack_upload' && onNotificationClick) {
      onNotificationClick(notification.techpackId);
    }
    // Remove the clicked notification
    setTechpackNotifications(prev => prev.filter(n => n.id !== notification.id));
    if (techpackNotifications.length <= 1) {
      setHasNotification(false);
    }
  };

  const clearAllNotifications = () => {
    setTechpackNotifications([]);
    setHasNotification(false);
  };

  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.dropdown-content') && !event.target.closest('.icon-button')) {
        setShowChat(false);
        setShowNotifications(false);
        setShowProfile(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Combine static notifications with real-time techpack notifications
  const allNotifications = [...techpackNotifications, ...notifications];

  return (
    <header style={{
      height: '65px',
      minHeight: '65px',
      maxHeight: '65px',
      backgroundColor: '#fff',
      borderBottom: '2px solid #E5E7EB',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '0 32px',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      width: '100%',
      boxSizing: 'border-box',
      boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
    }}>
      <div className="header-left">
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span style={{
            fontSize: '14px',
            color: '#6B7280'
          }}>SEASON</span>
          <select style={{
            padding: '6px 12px',
            border: '1px solid #E5E7EB',
            borderRadius: '4px',
            fontSize: '14px',
            color: '#1F2937',
            backgroundColor: '#fff'
          }}>
            <option>SS 25</option>
            <option>FW 25</option>
          </select>
        </div>
      </div>
      
      <div className="header-right" style={{
        display: 'flex',
        alignItems: 'center',
        gap: '24px'
      }}>
        {/* Chat Icon */}
        <div className="icon-button" style={{
          width: '32px',
          height: '32px',
          borderRadius: '50%',
          backgroundColor: '#F3F4F6',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          position: 'relative'
        }} onClick={() => {
          setShowChat(!showChat);
          setShowNotifications(false);
          setShowProfile(false);
        }}>
          <div style={{
            width: '16px',
            height: '16px',
            position: 'relative'
          }}>
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 4H4C2.9 4 2 4.9 2 6V18C2 19.1 2.9 20 4 20H20C21.1 20 22 19.1 22 18V6C22 4.9 21.1 4 20 4Z" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2 6L12 13L22 6" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <g style={{ position: 'absolute', top: '-2px', right: '-2px' }}>
                <circle cx="2" cy="2" r="2" fill="#EF4444" />
              </g>
            </svg>
          </div>
        </div>

       
        {showChat && (
          <div className="dropdown-content" style={{
            position: 'absolute',
            top: '80px',
            right: '180px',
            width: '320px',
            backgroundColor: '#fff',
            borderRadius: '8px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            zIndex: 20
          }}>
            <div style={{ padding: '16px', borderBottom: '1px solid #E5E7EB' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600 }}>Messages</h3>
            </div>
            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {chatMessages.map(msg => (
                <div key={msg.id} style={{ 
                  padding: '12px 16px',
                  borderBottom: '1px solid #F3F4F6',
                  cursor: 'pointer',
                  ':hover': { backgroundColor: '#F9FAFB' }
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <strong style={{ fontSize: '14px' }}>{msg.sender}</strong>
                    <span style={{ fontSize: '12px', color: '#6B7280' }}>{msg.time}</span>
                  </div>
                  <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: '#4B5563' }}>{msg.message}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        
        <div className="icon-button" style={{
          width: '32px',
          height: '32px',
          borderRadius: '50%',
          backgroundColor: '#F3F4F6',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          position: 'relative'
        }} onClick={() => {
          setShowNotifications(!showNotifications);
          setShowChat(false);
          setShowProfile(false);
        }}>
          <div style={{
            width: '16px',
            height: '16px',
            position: 'relative'
          }}>
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12.02 2.91C8.71 2.91 6.02 5.6 6.02 8.91V11.8C6.02 12.41 5.76 13.34 5.45 13.86L4.3 15.77C3.59 16.95 4.08 18.26 5.38 18.7C9.69 20.14 14.34 20.14 18.65 18.7C19.86 18.3 20.39 16.87 19.73 15.77L18.58 13.86C18.28 13.34 18.02 12.41 18.02 11.8V8.91C18.02 5.61 15.32 2.91 12.02 2.91Z" stroke="#1F2937" strokeWidth="2" strokeMiterlimit="10" strokeLinecap="round"/>
              <path d="M13.87 3.2C13.56 3.11 13.24 3.04 12.91 3C11.95 2.88 11.03 2.95 10.17 3.2C10.46 2.46 11.18 1.94 12.02 1.94C12.86 1.94 13.58 2.46 13.87 3.2Z" stroke="#1F2937" strokeWidth="2" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M15.02 19.06C15.02 20.71 13.67 22.06 12.02 22.06C11.2 22.06 10.44 21.72 9.89999 21.18C9.35999 20.64 9.01999 19.88 9.01999 19.06" stroke="#1F2937" strokeWidth="2" strokeMiterlimit="10"/>
              {hasNotification && (
                <g style={{ position: 'absolute', top: '-2px', right: '-2px' }}>
                  <circle cx="2" cy="2" r="2" fill="#EF4444" />
                </g>
              )}
            </svg>
          </div>
        </div>

        
        {showNotifications && (
          <div className="dropdown-content" style={{
            position: 'absolute',
            top: '80px',
            right: '120px',
            width: '320px',
            backgroundColor: '#fff',
            borderRadius: '8px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            zIndex: 20
          }}>
            <div style={{ padding: '16px', borderBottom: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600 }}>Notifications</h3>
              {techpackNotifications.length > 0 && (
                <button 
                  onClick={clearAllNotifications}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#6B7280',
                    fontSize: '12px',
                    cursor: 'pointer',
                    textDecoration: 'underline'
                  }}
                >
                  Clear all
                </button>
              )}
            </div>
            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {allNotifications.length === 0 ? (
                <div style={{ padding: '16px', textAlign: 'center', color: '#6B7280' }}>
                  No notifications
                </div>
              ) : (
                allNotifications.map(notif => (
                  <div 
                    key={notif.id} 
                    style={{ 
                      padding: '12px 16px',
                      borderBottom: '1px solid #F3F4F6',
                      cursor: 'pointer',
                      backgroundColor: notif.type === 'techpack_upload' ? '#F0F9FF' : 'transparent',
                      ':hover': { backgroundColor: '#F9FAFB' }
                    }}
                    onClick={() => handleNotificationClick(notif)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <strong style={{ fontSize: '14px', color: notif.type === 'techpack_upload' ? '#2563EB' : '#1F2937' }}>
                        {notif.title}
                      </strong>
                      <span style={{ fontSize: '12px', color: '#6B7280' }}>{notif.time}</span>
                    </div>
                    <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: '#4B5563' }}>{notif.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        
        <div className="icon-button" style={{
          width: '32px',
          height: '32px',
          borderRadius: '50%',
          backgroundColor: '#F3F4F6',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          position: 'relative'
        }} onClick={() => {
          setShowProfile(!showProfile);
          setShowChat(false);
          setShowNotifications(false);
        }}>
          <img 
            src="https://ui-avatars.com/api/?name=Abhishek+Raj&background=0066ff&color=fff" 
            alt="Profile"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover'
            }}
          />
        </div>

        
        {showProfile && (
          <div className="dropdown-content" style={{
            position: 'absolute',
            top: '80px',
            right: '32px',
            width: '240px',
            backgroundColor: '#fff',
            borderRadius: '8px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            zIndex: 20
          }}>
            <div style={{ padding: '16px', borderBottom: '1px solid #E5E7EB' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <img 
                  src="https://ui-avatars.com/api/?name=Abhishek+Raj&background=0066ff&color=fff" 
                  alt="Profile"
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%'
                  }}
                />
                <div>
                  <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 600 }}>{profileData.name}</h3>
                  <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#6B7280' }}>{profileData.role}</p>
                </div>
              </div>
            </div>
            <div style={{ padding: '8px 0' }}>
              <div style={{ padding: '8px 16px', fontSize: '14px', color: '#4B5563' }}>
                {profileData.email}
              </div>
              <div style={{ 
                padding: '8px 16px',
                fontSize: '14px',
                color: '#DC2626',
                cursor: 'pointer',
                ':hover': { backgroundColor: '#F9FAFB' }
              }}>
                Sign out
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header; 