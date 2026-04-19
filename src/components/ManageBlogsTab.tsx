"use client";

import { useState, useEffect, useRef } from "react";

import Link from "next/link";
import ConfirmationModal from "@/components/ConfirmationModal";

export default function VendorBlogsTab({ isAdmin = false }: { isAdmin?: boolean }) {
  const [blogs, setBlogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Form State
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmText?: string;
    isDestructive?: boolean;
    onConfirm: () => void;
  }>({ isOpen: false, title: "", message: "", onConfirm: () => {} });
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/blogs");
      const data = await res.json();
      if (Array.isArray(data)) setBlogs(data);
    } catch(err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      if (imageFiles.length + files.length > 5) {
        alert("Maximum of 5 images allowed per blog.");
        return;
      }
      setImageFiles(prev => [...prev, ...files].slice(0, 5));
    }
  };

  const removeImage = (index: number) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return alert("Title and content required");
    
    setUploading(true);
    
    try {
      // 1. Upload images
      const imageUrls: string[] = [];
      for (const file of imageFiles) {
        const formData = new FormData();
        formData.append("file", file);
        const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
        const uploadData = await uploadRes.json();
        if (uploadData.url) imageUrls.push(uploadData.url);
      }

      // 2. Create Blog
      const res = await fetch("/api/blogs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content, images: imageUrls })
      });
      
      if (res.ok) {
        setTitle("");
        setContent("");
        setImageFiles([]);
        if (fileInputRef.current) fileInputRef.current.value = "";
        fetchBlogs();
      } else {
        const errorData = await res.json();
        alert(errorData.error || "Failed to create blog");
      }
    } catch(err) {
      console.error(err);
    }
    setUploading(false);
  };

  const handleDelete = (id: string) => {
    setConfirmConfig({
      isOpen: true,
      title: "Delete Blog",
      message: "Are you sure you want to delete this blog?",
      confirmText: "Delete",
      isDestructive: true,
      onConfirm: async () => {
        try {
          await fetch(`/api/blogs/${id}`, { method: "DELETE" });
          fetchBlogs();
        } catch(err) {
          console.error(err);
        }
      }
    });
  };

  return (
    <>
      <ConfirmationModal
        isOpen={confirmConfig.isOpen}
        onClose={() => setConfirmConfig({ ...confirmConfig, isOpen: false })}
        onConfirm={confirmConfig.onConfirm}
        title={confirmConfig.title}
        message={confirmConfig.message}
        confirmText={confirmConfig.confirmText}
        isDestructive={confirmConfig.isDestructive}
      />
      <div>
        <h2>Manage Blogs</h2>
      <p style={{ color: "var(--secondary-foreground)", marginBottom: "2rem" }}>
        Write engaging articles to attract customers. You can attach up to 5 images per blog. Images will be beautifully displayed at the top of the article.
      </p>

      {/* Create Form */}
      <div className="card" style={{ marginBottom: "2rem", backgroundColor: "var(--background)" }}>
        <h3>Write a New Blog</h3>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "1rem" }}>
          <div>
            <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem" }}>Blog Title</label>
            <input className="input" placeholder="Enter title..." required value={title} onChange={e => setTitle(e.target.value)} />
          </div>
          
          <div>
            <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem" }}>Content</label>
            <textarea className="input" rows={6} placeholder="Write your blog content here..." required value={content} onChange={e => setContent(e.target.value)}></textarea>
          </div>

          <div>
            <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem" }}>Attach Images (Max 5)</label>
            <input 
              type="file" 
              accept="image/*" 
              multiple 
              onChange={handleFileChange} 
              ref={fileInputRef}
              disabled={imageFiles.length >= 5}
              style={{ padding: "0.5rem 0" }}
            />
            {imageFiles.length > 0 && (
              <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem", flexWrap: "wrap" }}>
                {imageFiles.map((file, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: "0.25rem", padding: "0.25rem 0.5rem", background: "var(--secondary)", borderRadius: "var(--radius)", fontSize: "0.75rem" }}>
                    <span style={{ maxWidth: "150px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{file.name}</span>
                    <button type="button" onClick={() => removeImage(i)} style={{ color: "var(--destructive)", background: "none", border: "none", cursor: "pointer" }}>&times;</button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button type="submit" className="btn btn-primary" disabled={uploading}>
            {uploading ? "Publishing..." : "Publish Blog"}
          </button>
        </form>
      </div>

      {/* List */}
      <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
        {loading ? <p>Loading blogs...</p> : blogs.length === 0 ? <p style={{ color: "var(--secondary-foreground)" }}>You haven't written any blogs yet.</p> : (
          blogs.map(blog => (
            <div key={blog.id} className="card" style={{ padding: "1.5rem" }}>
               {/* Images header layout */}
               {blog.images && blog.images.length > 0 && (
                 <div style={{ 
                   display: "grid", 
                   gridTemplateColumns: blog.images.length > 1 ? "repeat(auto-fit, minmax(200px, 1fr))" : "1fr", 
                   gap: "0.5rem", 
                   marginBottom: "1.5rem",
                   borderRadius: "var(--radius)",
                   overflow: "hidden"
                 }}>
                   {blog.images.map((img: any) => (
                     <img key={img.id} src={img.imageUrl} alt="Blog attachment" style={{ width: "100%", height: "200px", objectFit: "cover" }} />
                   ))}
                 </div>
               )}
               
               <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                 <h3 style={{ margin: "0 0 0.5rem 0" }}>{blog.title}</h3>
                 <button className="btn btn-outline" style={{ borderColor: "var(--destructive)", color: "var(--destructive)", padding: "0.25rem 0.75rem", fontSize: "0.75rem" }} onClick={() => handleDelete(blog.id)}>
                   Delete
                 </button>
               </div>
               
               <p style={{ color: "var(--secondary-foreground)", fontSize: "0.85rem", marginBottom: "0.5rem" }}>
                 Published on {new Date(blog.createdAt).toLocaleDateString()}
               </p>
                
               {isAdmin && blog.vendor?.businessName && (
                 <p style={{ margin: "0 0 1rem 0", fontSize: "0.85rem", fontWeight: 600, color: "var(--primary)" }}>
                   Vendor: {blog.vendor.businessName}
                 </p>
               )}

               {!isAdmin && blog.author?.name && (
                 <p style={{ margin: "0 0 1rem 0", fontSize: "0.85rem", color: "var(--secondary-foreground)" }}>
                   By: {blog.author.name}
                 </p>
               )}

               <div style={{ marginBottom: "1.5rem" }}>
                 <Link href={`/blog/${blog.id}`} target="_blank" className="btn btn-outline" style={{ fontSize: "0.75rem", padding: "0.4rem 1rem" }}>
                   Read Full Article ↗
                 </Link>
               </div>
               
               <div style={{ whiteSpace: "pre-wrap", color: "var(--foreground)", lineHeight: 1.6 }}>
                 {blog.content}
               </div>
            </div>
          ))
        )}
      </div>
    </div>
    </>
  );
}
