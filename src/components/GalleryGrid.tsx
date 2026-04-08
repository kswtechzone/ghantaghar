"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";

interface GalleryGridProps {
  images: string[];
  coverImage?: string | null;
}

export default function GalleryGrid({ images, coverImage }: GalleryGridProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Main hero image prioritizing coverImage
  const mainImg = coverImage || images[0] || '/images/hero.png';
  const subImg1 = images[1] || images[0] || '/images/hero.png';
  const subImg2 = images[2] || images[1] || '/images/hero.png';
  const totalRemaining = Math.max(0, images.length - 2);

  const safeImages = images.length > 0 ? images : [mainImg];

  const goPrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex(prev => prev === 0 ? safeImages.length - 1 : prev - 1);
  };

  const goNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex(prev => prev === safeImages.length - 1 ? 0 : prev + 1);
  };

  return (
    <>
      <div style={{
          display: "grid",
          gridTemplateColumns: "2fr 1fr",
          gridTemplateRows: "minmax(250px, 400px)",
          gap: "1rem",
          marginBottom: "2rem",
          borderRadius: "var(--radius)",
          overflow: "hidden"
        }}>
        
        {/* Main big image */}
        <div 
          onClick={() => { setCurrentIndex(0); setIsOpen(true); }}
          style={{ 
            backgroundImage: `url('${mainImg}')`, 
            backgroundPosition: "center",
            backgroundSize: "cover",
            backgroundColor: "var(--secondary)",
            height: "100%", width: "100%",
            cursor: "pointer"
          }}
        ></div>
        
        {/* Small images column */}
        <div style={{ display: "grid", gridTemplateRows: "1fr 1fr", gap: "1rem" }}>
          
          <div 
            onClick={() => { setCurrentIndex(1 % safeImages.length); setIsOpen(true); }}
            style={{ 
              backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.2), rgba(15, 23, 42, 0.2)), url('${subImg1}')`, 
              backgroundPosition: "center",
              backgroundSize: "cover",
              backgroundColor: "var(--secondary)",
              height: "100%", width: "100%",
              cursor: "pointer"
            }}
          ></div>

          <div 
            onClick={() => { setCurrentIndex(2 % safeImages.length); setIsOpen(true); }}
            style={{ 
              backgroundImage: `linear-gradient(rgba(15, 23, 42, ${totalRemaining > 0 ? '0.6' : '0.2'}), rgba(15, 23, 42, ${totalRemaining > 0 ? '0.6' : '0.2'})), url('${subImg2}')`, 
              backgroundPosition: "center",
              backgroundSize: "cover",
              backgroundColor: "var(--secondary)",
              height: "100%", width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              fontWeight: "bold",
              fontSize: "1.25rem",
              cursor: "pointer"
            }}
          >
            {totalRemaining > 0 ? `+${totalRemaining} More Photos` : ""}
          </div>
          
        </div>
      </div>

      {/* LIGHTBOX */}
      {mounted && isOpen && createPortal(
        <div style={{
          position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh",
          backgroundColor: "rgba(0,0,0,0.9)", zIndex: 99999,
          display: "flex", alignItems: "center", justifyContent: "center"
        }} onClick={() => setIsOpen(false)}>
          
          {/* Close button */}
          <button style={{
            position: "absolute", top: "2rem", right: "2rem",
            color: "white", background: "none", border: "none",
            fontSize: "3rem", cursor: "pointer", zIndex: 100000
          }} onClick={() => setIsOpen(false)}>✕</button>

          {/* Left Button */}
          <button style={{
            position: "absolute", left: "2rem", top: "50%", transform: "translateY(-50%)",
            color: "white", background: "rgba(255,255,255,0.2)", border: "none",
            borderRadius: "50%", width: "60px", height: "60px", fontSize: "1.5rem",
            cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
            zIndex: 100000
          }} onClick={goPrev}>
            ◀
          </button>

          {/* Display Current Image */}
          <img 
            src={safeImages[currentIndex]} 
            alt={`Gallery ${currentIndex}`} 
            style={{ 
              maxWidth: "90vw", maxHeight: "85vh",
              objectFit: "contain", borderRadius: "8px"
            }} 
            onClick={(e) => e.stopPropagation()} 
          />

          {/* Right Button */}
          <button style={{
            position: "absolute", right: "2rem", top: "50%", transform: "translateY(-50%)",
            color: "white", background: "rgba(255,255,255,0.2)", border: "none",
            borderRadius: "50%", width: "60px", height: "60px", fontSize: "1.5rem",
            cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
            zIndex: 100000
          }} onClick={goNext}>
            ▶
          </button>

          {/* Counter text */}
          <div style={{
            position: "absolute", bottom: "2rem", left: "50%", transform: "translateX(-50%)",
            color: "white", fontSize: "1.2rem", fontWeight: "bold"
          }}>
            {currentIndex + 1} / {safeImages.length}
          </div>
          
        </div>,
        document.body
      )}
    </>
  );
}
