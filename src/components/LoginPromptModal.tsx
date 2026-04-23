"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createPortal } from 'react-dom';

interface LoginPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LoginPromptModal({ isOpen, onClose }: LoginPromptModalProps) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!mounted || !isOpen) return null;

  const modalContent = (
    <div 
      style={{ 
        position: 'fixed', 
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.7)', 
        backdropFilter: 'blur(16px) saturate(180%)',
        zIndex: 100000, 
      }}
      onClick={onClose}
    >
      <div 
        className="card" 
        style={{ 
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          maxWidth: '440px', 
          width: '90%', 
          padding: '3rem 2.5rem', 
          textAlign: 'center', 
          background: 'var(--card)',
          borderRadius: '40px',
          boxShadow: '0 40px 100px -20px rgba(0, 0, 0, 0.5)',
          border: '1px solid rgba(255, 255, 255, 0.15)',
          animation: 'modalPopUp 0.5s cubic-bezier(0.19, 1, 0.22, 1)',
          zIndex: 100001
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div 
          style={{ 
            width: '90px', 
            height: '90px', 
            backgroundColor: 'rgba(var(--primary-rgb), 0.15)', 
            borderRadius: '28px', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            margin: '0 auto 2rem',
            color: 'var(--primary)',
            fontSize: '3rem',
            boxShadow: 'inset 0 0 20px rgba(var(--primary-rgb), 0.1)',
            transform: 'rotate(-8deg)'
          }}
        >
          ✨
        </div>
        
        <h2 style={{ marginBottom: '1.25rem', fontSize: '2rem', fontWeight: 900, color: 'var(--foreground)', letterSpacing: '-0.04em', lineHeight: 1.1 }}>
          Welcome to <br/> HourlyPlace
        </h2>
        
        <p style={{ color: 'var(--secondary-foreground)', marginBottom: '3rem', fontSize: '1.1rem', lineHeight: '1.6', opacity: 0.9 }}>
          Your next great stay is just a click away. Please sign in to finalize your booking.
        </p>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <button 
            className="btn btn-primary" 
            style={{ 
              padding: '1.125rem', 
              fontSize: '1.1rem', 
              fontWeight: 800,
              borderRadius: '20px',
              width: '100%',
              boxShadow: '0 20px 30px -10px rgba(var(--primary-rgb), 0.4)',
              transition: 'all 0.3s'
            }}
            onClick={() => router.push('/login')}
          >
            Sign In to Continue
          </button>
          
          <button 
            className="btn" 
            style={{ 
              padding: '1rem', 
              fontSize: '1rem',
              fontWeight: 600,
              color: 'var(--foreground)',
              backgroundColor: 'transparent',
              border: '1px solid var(--border)',
              borderRadius: '20px',
              width: '100%',
              opacity: 0.7
            }}
            onClick={onClose}
          >
            Maybe later
          </button>
        </div>

        <button 
          style={{ 
            position: 'absolute', 
            top: '2rem', 
            right: '2rem', 
            background: 'rgba(var(--primary-rgb), 0.05)', 
            border: 'none', 
            width: '40px',
            height: '40px',
            borderRadius: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.5rem', 
            cursor: 'pointer', 
            color: 'var(--foreground)',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
          }}
          onClick={onClose}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'rotate(90deg) scale(1.1)';
            e.currentTarget.style.background = 'rgba(var(--primary-rgb), 0.1)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'rotate(0deg) scale(1)';
            e.currentTarget.style.background = 'rgba(var(--primary-rgb), 0.05)';
          }}
        >
          &times;
        </button>

        <style jsx>{`
          @keyframes modalPopUp {
            0% { opacity: 0; transform: scale(0.9) translateY(40px); filter: blur(10px); }
            100% { opacity: 1; transform: scale(1) translateY(0); filter: blur(0); }
          }
        `}</style>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
