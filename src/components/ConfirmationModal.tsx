"use client";

import React from 'react';
import { createPortal } from 'react-dom';

export interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string | null;
  isDestructive?: boolean;
}

export default function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm Action",
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  isDestructive = true
}: ConfirmationModalProps) {
  if (!isOpen || typeof document === "undefined") return null;

  return createPortal(
    <div 
      onClick={onClose}
      style={{ 
        position: 'fixed', 
        inset: 0, 
        backgroundColor: 'rgba(0,0,0,0.5)', 
        backdropFilter: 'blur(8px)',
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
        className="card animate-fade-in" 
        style={{ 
          maxWidth: '420px', 
          width: '100%', 
          padding: '2.5rem 1.5rem', 
          textAlign: 'center',
          borderRadius: '2rem',
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
          border: '1px solid var(--border)',
          maxHeight: 'calc(100vh - 2rem)',
          overflowY: 'auto',
          boxSizing: 'border-box',
        }}
      >
        <h3 style={{ fontSize: '1.75rem', marginBottom: '1rem', color: 'var(--foreground)' }}>{title}</h3>
        <p style={{ color: 'var(--secondary-foreground)', marginBottom: '2rem', fontSize: '1.05rem', lineHeight: 1.6 }}>
          {message}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <button 
            className="btn btn-primary" 
            style={{ 
              width: '100%', 
              padding: '1rem', 
              borderRadius: '1rem', 
              backgroundColor: isDestructive ? 'var(--destructive)' : 'var(--primary)',
              color: 'white',
              fontWeight: 'bold'
            }} 
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmText}
          </button>
          {cancelText && (
            <button 
              className="btn btn-outline" 
              style={{ width: '100%', padding: '1rem', borderRadius: '1rem' }} 
              onClick={onClose}
            >
              {cancelText}
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
