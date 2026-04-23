"use client";

import React from 'react';
import { createPortal } from 'react-dom';

interface BookingConflictModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTime: (date: string, time: string) => void;
  message: string;
  suggestions: string[];
}

export default function BookingConflictModal({
  isOpen,
  onClose,
  onSelectTime,
  message,
  suggestions
}: BookingConflictModalProps) {
  if (!isOpen || typeof document === "undefined") return null;

  const formatSuggestion = (dateStr: string) => {
    const d = new Date(dateStr);
    return {
      date: d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
      time: d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
      rawDate: d.toISOString().split('T')[0],
      rawTime: d.toTimeString().split(' ')[0].substring(0, 5)
    };
  };

  return createPortal(
    <div 
      onClick={onClose}
      style={{ 
        position: 'fixed', 
        inset: 0, 
        backgroundColor: 'rgba(0,0,0,0.6)', 
        backdropFilter: 'blur(10px)',
        zIndex: 100000, 
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        boxSizing: 'border-box',
      }}
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="animate-fade-in" 
        style={{ 
          maxWidth: '480px', 
          width: '100%', 
          backgroundColor: 'var(--card)',
          padding: '2.5rem 2rem', 
          borderRadius: '2.5rem',
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
          border: '1px solid var(--border)',
          maxHeight: 'calc(100vh - 4rem)',
          overflowY: 'auto',
          boxSizing: 'border-box',
          position: 'relative'
        }}
      >
        <button 
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '1.5rem',
            right: '1.5rem',
            background: 'none',
            border: 'none',
            fontSize: '1.5rem',
            cursor: 'pointer',
            color: 'var(--secondary-foreground)',
            padding: '0.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          ✕
        </button>

        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ 
            width: '64px', 
            height: '64px', 
            backgroundColor: 'rgba(var(--destructive-rgb), 0.1)', 
            borderRadius: '50%', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            margin: '0 auto 1.5rem auto',
            fontSize: '2rem'
          }}>
            🕒
          </div>
          <h3 style={{ fontSize: '1.75rem', marginBottom: '0.75rem', color: 'var(--foreground)', fontWeight: 800 }}>
            Time Conflict
          </h3>
          <p style={{ color: 'var(--secondary-foreground)', fontSize: '1.05rem', lineHeight: 1.6 }}>
            {message}
          </p>
        </div>

        {suggestions.length > 0 && (
          <div style={{ marginBottom: '2rem' }}>
            <p style={{ 
              fontSize: '0.9rem', 
              fontWeight: 700, 
              color: 'var(--primary)', 
              textTransform: 'uppercase', 
              letterSpacing: '0.05em',
              marginBottom: '1rem',
              textAlign: 'center'
            }}>
              Suggested Available Times
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {suggestions.map((s, i) => {
                const formatted = formatSuggestion(s);
                return (
                  <button 
                    key={i}
                    onClick={() => onSelectTime(formatted.rawDate, formatted.rawTime)}
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'space-between',
                      width: '100%', 
                      padding: '1.25rem 1.5rem', 
                      borderRadius: '1.25rem', 
                      backgroundColor: 'rgba(var(--primary-rgb), 0.05)',
                      border: '1px solid rgba(var(--primary-rgb), 0.1)',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      textAlign: 'left'
                    }}
                    className="hover-scale"
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--foreground)' }}>
                        {formatted.time}
                      </div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--secondary-foreground)' }}>
                        {formatted.date}
                      </div>
                    </div>
                    <span style={{ 
                      backgroundColor: 'var(--primary)', 
                      color: 'white', 
                      padding: '0.4rem 0.8rem', 
                      borderRadius: '0.75rem', 
                      fontSize: '0.85rem', 
                      fontWeight: 700 
                    }}>
                      Select
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <button 
            className="btn btn-outline" 
            style={{ 
              width: '100%', 
              padding: '1rem', 
              borderRadius: '1.25rem', 
              fontWeight: 700,
              border: '1px solid var(--border)'
            }} 
            onClick={onClose}
          >
            I'll pick another time manually
          </button>
        </div>

        <style>{`
          .hover-scale:hover {
            transform: scale(1.02);
            background-color: rgba(var(--primary-rgb), 0.08) !important;
            border-color: var(--primary) !important;
          }
          @keyframes fadeIn {
            from { opacity: 0; transform: scale(0.95) translateY(10px); }
            to { opacity: 1; transform: scale(1) translateY(0); }
          }
          .animate-fade-in {
            animation: fadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }
        `}</style>
      </div>
    </div>,
    document.body
  );
}
