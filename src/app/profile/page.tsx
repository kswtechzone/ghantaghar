"use client";

import { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    phoneCode: "+977",
    address: "",
    city: "",
    district: "",
    state: "",
    zipCode: "",
    country: "",
    role: "",
    image: "",
    businessName: "",
    dateOfBirth: "",
    isVerified: false
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [modalType, setModalType] = useState<"success" | "error">("success");
  const [modalMessage, setModalMessage] = useState("");
  const [documents, setDocuments] = useState<any[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(true);

  const capitalize = (val: string) => {
    if (!val) return val;
    return val.charAt(0).toUpperCase() + val.slice(1);
  };

  const fetchProfile = () => {
    fetch("/api/user/profile")
      .then(async res => {
        if (!res.ok) {
          const errorData = await res.json().catch(() => ({}));
          const errorObj = {
            status: res.status,
            message: errorData.error || "Failed to load profile"
          };
          throw errorObj;
        }
        return res.json();
      })
      .then(data => {
        setFormData({
          name: data.name || "",
          email: data.email || "",
          phone: data.phone || "",
          phoneCode: data.phoneCode || "+977",
          address: data.address || "",
          city: data.city || "",
          district: data.district || "",
          state: data.state || "",
          zipCode: data.zipCode || "",
          country: data.country || "",
          role: data.role || "",
          image: data.image || "",
          businessName: data.vendorProfile?.businessName || "",
          dateOfBirth: (() => {
            if (!data.dateOfBirth) return "";
            const d = new Date(data.dateOfBirth);
            return isNaN(d.getTime()) ? "" : d.toISOString().split('T')[0];
          })(),
          isVerified: !!data.isVerified
        });
        if (data.image) setPreviewUrl(data.image);
        setLoading(false);
      })
      .catch(err => {
        console.error("Profile Fetch Error:", err);
        setModalType("error");
        setModalMessage(err.message || "Failed to load profile details");
        setShowStatusModal(true);
        setLoading(false);
        if (err.status === 401) {
          router.push("/login?callback=/profile");
        }
      });
  };

  const fetchDocuments = () => {
    setLoadingDocs(true);
    fetch("/api/user/verification")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setDocuments(data);
      })
      .catch(err => console.error("Docs Fetch Error:", err))
      .finally(() => setLoadingDocs(false));
  };

  useEffect(() => {
    fetchProfile();
    fetchDocuments();
  }, [router]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const returnToDashboard = () => {
    const target = formData.role === "VENDOR" ? "/dashboard/vendor" : 
                   formData.role === "ADMIN" ? "/dashboard/admin" : "/dashboard/user";
    router.push(target);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const data = new FormData();
      data.append("name", formData.name);
      data.append("phone", formData.phone);
      data.append("phoneCode", formData.phoneCode);
      data.append("address", formData.address);
      data.append("city", formData.city);
      data.append("district", formData.district);
      data.append("state", formData.state);
      data.append("zipCode", formData.zipCode);
      data.append("country", formData.country);

      if (formData.role === "VENDOR") {
        data.append("businessName", formData.businessName);
      }
      if (formData.dateOfBirth) {
        data.append("dateOfBirth", formData.dateOfBirth);
      }
      if (selectedFile) {
        data.append("image", selectedFile);
      }

      const res = await fetch("/api/user/profile", {
        method: "PUT",
        body: data
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        if (res.status === 401) {
          router.push("/login?callback=/profile");
          return;
        }
        const errorMessage = errData.details 
          ? `${errData.error} (${errData.details})` 
          : (errData.error || "Failed to update profile");
        throw new Error(errorMessage);
      }

      const updatedUser = await res.json();
      setFormData(prev => ({ 
        ...prev, 
        image: updatedUser.image,
        businessName: updatedUser.vendorProfile?.businessName || "" 
      }));
      
      setModalType("success");
      setModalMessage("Profile updated successfully!");
      setShowStatusModal(true);
      
      router.refresh(); // Update the layout avatar
      
      // Close modal after delay
      setTimeout(() => {
        setShowStatusModal(false);
      }, 3000);
      
    } catch (err: any) {
      console.error("Profile Update Error:", err);
      setModalType("error");
      setModalMessage(err.message || "An unexpected error occurred");
      setShowStatusModal(true);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: "4rem 1rem", textAlign: "center" }}>
        <h3>Loading profile...</h3>
      </div>
    );
  }

  return (
    <div className="container animate-fade-in" style={{ padding: "3rem 1rem", maxWidth: "800px" }}>
      <div style={{ marginBottom: "2.5rem", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
        <h1 style={{ margin: 0 }}>Update Profile</h1>
        {/* Display badge for USER role always (Verified or Not), and for other roles ONLY if Verified */}
        {(formData.role === "USER" || formData.isVerified) && (
          <div style={{ 
            display: "flex", 
            alignItems: "center", 
            gap: "0.5rem", 
            padding: "0.5rem 1rem", 
            borderRadius: "50px",
            fontSize: "0.875rem",
            fontWeight: "600",
            backgroundColor: formData.isVerified ? "rgba(16, 185, 129, 0.1)" : "rgba(245, 158, 11, 0.1)",
            color: formData.isVerified ? "var(--success)" : "#f59e0b",
            border: `1px solid ${formData.isVerified ? "var(--success)" : "#f59e0b"}`
          }}>
            {formData.isVerified ? (
              <><span>✅</span> Verified Account</>
            ) : (
              <><span>⚠️</span> Not Verified</>
            )}
          </div>
        )}
      </div>
      
      <div className="card" style={{ padding: "2.5rem" }}>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          
          {/* Profile Picture Section */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: "2rem", gap: "1rem" }}>
            <div 
              onClick={() => fileInputRef.current?.click()}
              style={{ 
                width: "120px", 
                height: "120px", 
                borderRadius: "50%", 
                backgroundColor: "var(--secondary)", 
                display: "flex", 
                alignItems: "center", 
                justifyContent: "center",
                overflow: "hidden",
                cursor: "pointer",
                border: "4px solid var(--primary)",
                position: "relative",
                transition: "transform 0.2s"
              }}
              className="hover-scale"
            >
              {previewUrl ? (
                <img src={previewUrl} alt="Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <span style={{ fontSize: "3rem", color: "var(--primary)" }}>
                  {formData.name.charAt(0).toUpperCase()}
                </span>
              )}
              <div style={{
                position: "absolute",
                bottom: 0,
                width: "100%",
                backgroundColor: "rgba(0,0,0,0.5)",
                color: "white",
                fontSize: "0.75rem",
                padding: "2px 0",
                textAlign: "center"
              }}>
                Change
              </div>
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept="image/*" 
              style={{ display: "none" }} 
            />
            <p style={{ fontSize: "0.875rem", color: "var(--secondary-foreground)" }}>
              Tip: Standard square images work best.
            </p>
          </div>

          <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: "250px" }}>
              <label className="label">Full Name</label>
              <input 
                type="text" 
                className="input" 
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div style={{ flex: 1, minWidth: "250px" }}>
              <label className="label">Phone Number</label>
              <div className="input-group-fluid">
                <select 
                  className="input" 
                  value={formData.phoneCode} 
                  onChange={(e) => setFormData({ ...formData, phoneCode: e.target.value })}
                  style={{ width: "140px" }}
                >
                  <option value="+977">🇳🇵 +977</option>
                  <option value="+91">🇮🇳 +91</option>
                  <option value="+1">🇺🇸 +1</option>
                  <option value="+44">🇬🇧 +44</option>
                  <option value="+61">🇦🇺 +61</option>
                  <option value="+971">🇦🇪 +971</option>
                  <option value="+974">🇶🇦 +974</option>
                  <option value="+966">🇸🇦 +966</option>
                  <option value="+60">🇲🇾 +60</option>
                  <option value="+81">🇯🇵 +81</option>
                  <option value="+82">🇰🇷 +82</option>
                  <option value="+86">🇨🇳 +86</option>
                  <option value="+65">🇸🇬 +65</option>
                  <option value="+49">🇩🇪 +49</option>
                  <option value="+33">🇫🇷 +33</option>
                </select>
                <input 
                  type="text" 
                  className="input" 
                  required 
                  placeholder="98XXXXXXXX"
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div style={{ 
            padding: "1.5rem", 
            backgroundColor: "rgba(var(--primary-rgb), 0.02)", 
            borderRadius: "var(--radius)",
            border: "1px dashed var(--border)",
            marginTop: "0.5rem"
          }}>
            <h3 style={{ fontSize: "1.1rem", marginBottom: "1.5rem", color: "var(--primary)" }}>📍 Detailed Address</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1.25rem" }}>
              <div style={{ gridColumn: "1 / -1" }}>
                <label className="label">Street Address</label>
                <input 
                  type="text" 
                  className="input" 
                  value={formData.address}
                  onChange={e => setFormData({ ...formData, address: capitalize(e.target.value) })}
                  placeholder="Street, House No, Area"
                />
              </div>
              <div>
                <label className="label">City</label>
                <input 
                  type="text" 
                  className="input" 
                  value={formData.city}
                  onChange={e => setFormData({ ...formData, city: capitalize(e.target.value) })}
                  placeholder="City"
                />
              </div>
              <div>
                <label className="label">District</label>
                <input 
                  type="text" 
                  className="input" 
                  value={formData.district}
                  onChange={e => setFormData({ ...formData, district: capitalize(e.target.value) })}
                  placeholder="District"
                />
              </div>
              <div>
                <label className="label">State / Province</label>
                <input 
                  type="text" 
                  className="input" 
                  value={formData.state}
                  onChange={e => setFormData({ ...formData, state: capitalize(e.target.value) })}
                  placeholder="State"
                />
              </div>
              <div>
                <label className="label">Zip Code</label>
                <input 
                  type="text" 
                  className="input" 
                  value={formData.zipCode}
                  onChange={e => setFormData({ ...formData, zipCode: e.target.value })}
                  placeholder="Zip Code"
                />
              </div>
              <div style={{ gridColumn: "1 / -1" }}>
                <label className="label">Country</label>
                <input 
                  type="text" 
                  className="input" 
                  value={formData.country}
                  onChange={e => setFormData({ ...formData, country: capitalize(e.target.value) })}
                  placeholder="Country"
                />
              </div>
            </div>
          </div>

          {/* Business Information Section - Conditional for Vendors */}
          {formData.role === "VENDOR" && (
            <div style={{ 
              padding: "1.5rem", 
              backgroundColor: "rgba(var(--primary-rgb), 0.05)", 
              borderRadius: "var(--radius)",
              border: "1px solid var(--border)",
              marginTop: "0.5rem"
            }}>
              <h3 style={{ fontSize: "1.1rem", marginBottom: "1rem" }}>🏢 Business Information</h3>
              <div>
                <label className="label">Business Name</label>
                <input 
                  type="text" 
                  className="input" 
                  value={formData.businessName}
                  onChange={e => setFormData({ ...formData, businessName: e.target.value })}
                  placeholder="Your Business Name"
                  required
                />
              </div>
            </div>
          )}

          <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: "250px" }}>
              <label className="label">Email Address (Read-Only)</label>
              <input 
                type="email" 
                className="input" 
                value={formData.email}
                disabled
                style={{ backgroundColor: "var(--secondary)", cursor: "not-allowed", opacity: 0.7 }}
              />
            </div>
            {!formData.isVerified && (
              <div style={{ flex: 1, minWidth: "250px" }}>
                <label className="label">Date of Birth</label>
                <input 
                  type="date" 
                  className="input" 
                  value={formData.dateOfBirth}
                  onChange={e => setFormData({ ...formData, dateOfBirth: e.target.value })}
                />
              </div>
            )}
            <div style={{ flex: 1, minWidth: "250px" }}>
              <label className="label">Account Type</label>
              <div style={{ 
                padding: "0.75rem 1rem", 
                backgroundColor: "var(--secondary)", 
                borderRadius: "var(--radius)",
                fontWeight: "bold",
                color: "var(--primary)",
                display: "inline-block"
              }}>
                {formData.role}
              </div>
            </div>
          </div>


          <div style={{ marginTop: "1rem", display: "flex", justifyContent: "flex-end", gap: "1rem" }}>
            <button 
              type="button" 
              className="btn btn-outline" 
              onClick={returnToDashboard}
              disabled={saving}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn btn-primary" 
              disabled={saving}
              style={{ padding: "0.75rem 3rem" }}
            >
              {saving ? "Saving Changes..." : "Save Profile"}
            </button>
          </div>
        </form>
      </div>

      <VerificationSection 
        isVerified={formData.isVerified} 
        documents={documents} 
        loading={loadingDocs} 
        onRefresh={fetchDocuments} 
      />

      {/* Change Password Section */}
      <div className="card" style={{ padding: "2.5rem", marginTop: "2rem" }}>
        <h2 style={{ marginTop: 0, marginBottom: "1.5rem" }}>Security & Password</h2>
        <ChangePasswordForm />
      </div>

      <div style={{ marginTop: "2rem", textAlign: "center", color: "var(--secondary-foreground)", fontSize: "0.875rem" }}>
        Need more help? Please contact support.
      </div>

      <StatusModal 
        isOpen={showStatusModal} 
        type={modalType} 
        message={modalMessage} 
        onClose={() => setShowStatusModal(false)} 
      />
    </div>
  );
}

function StatusModal({ isOpen, type, message, onClose }: { isOpen: boolean, type: "success" | "error", message: string, onClose: () => void }) {
  if (!isOpen || typeof document === "undefined") return null;
  return createPortal(
    <div 
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0,0,0,0.5)",
        backdropFilter: "blur(8px)",
        zIndex: 100000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
        boxSizing: "border-box",
      }}
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: "var(--background)",
          padding: "3rem 2rem",
          borderRadius: "2rem",
          boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5)",
          maxWidth: "420px",
          width: "100%",
          textAlign: "center",
          border: "1px solid var(--border)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "1rem",
          maxHeight: "calc(100vh - 2rem)",
          overflowY: "auto",
          boxSizing: "border-box",
        }}
      >
        <div style={{ 
          fontSize: "4rem", 
          width: "100px", 
          height: "100px", 
          display: "flex", 
          alignItems: "center", 
          justifyContent: "center",
          borderRadius: "50%",
          backgroundColor: type === "success" ? "rgba(var(--success-rgb), 0.1)" : "rgba(var(--destructive-rgb), 0.1)",
          marginBottom: "0.5rem"
        }}>
          {type === "success" ? "✅" : "❌"}
        </div>
        <h3 style={{ fontSize: "1.75rem", fontWeight: "800", margin: 0, color: "var(--foreground)" }}>
          {type === "success" ? "Success!" : "Oops!"}
        </h3>
        <p style={{ color: "var(--secondary-foreground)", fontSize: "1.05rem", lineHeight: 1.6, margin: "0 0 1rem 0" }}>
          {message}
        </p>
        <button 
          onClick={onClose}
          className={type === "success" ? "btn btn-primary" : "btn btn-outline"}
          style={{ width: "100%", padding: "1rem", borderRadius: "1rem", fontWeight: "700", fontSize: "1rem" }}
        >
          {type === "success" ? "Got it!" : "Try Again"}
        </button>
      </div>
    </div>,
    document.body
  );
}

function ChangePasswordForm() {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ oldPassword, newPassword }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to change password");

      setSuccess("Password updated successfully!");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleStyle: React.CSSProperties = {
    position: "absolute",
    right: "0.75rem",
    top: "50%",
    transform: "translateY(-50%)",
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: "1.1rem",
    color: "var(--secondary-foreground)",
    padding: "0.25rem",
    display: "flex",
    alignItems: "center"
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem", maxWidth: "500px" }}>
      <div>
        <label className="label">Current Password</label>
        <div style={{ position: "relative" }}>
          <input 
            type={showOld ? "text" : "password"} 
            className="input" 
            required 
            value={oldPassword}
            onChange={e => setOldPassword(e.target.value)}
            style={{ paddingRight: "2.75rem" }}
          />
          <button type="button" onClick={() => setShowOld(!showOld)} style={toggleStyle} tabIndex={-1}>
            {showOld ? "🙈" : "👁️"}
          </button>
        </div>
      </div>
      <div>
        <label className="label">New Password</label>
        <div style={{ position: "relative" }}>
          <input 
            type={showNew ? "text" : "password"} 
            className="input" 
            required 
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            style={{ paddingRight: "2.75rem" }}
          />
          <button type="button" onClick={() => setShowNew(!showNew)} style={toggleStyle} tabIndex={-1}>
            {showNew ? "🙈" : "👁️"}
          </button>
        </div>
      </div>
      <div>
        <label className="label">Confirm New Password</label>
        <div style={{ position: "relative" }}>
          <input 
            type={showConfirm ? "text" : "password"} 
            className="input" 
            required 
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            style={{ paddingRight: "2.75rem" }}
          />
          <button type="button" onClick={() => setShowConfirm(!showConfirm)} style={toggleStyle} tabIndex={-1}>
            {showConfirm ? "🙈" : "👁️"}
          </button>
        </div>
      </div>

      {error && <div style={{ color: "var(--destructive)", fontSize: "0.875rem" }}>⚠️ {error}</div>}
      {success && <div style={{ color: "var(--success)", fontSize: "0.875rem" }}>✅ {success}</div>}

      <button 
        type="submit" 
        className="btn btn-outline" 
        disabled={loading}
        style={{ alignSelf: "flex-start", marginTop: "0.5rem" }}
      >
        {loading ? "Updating..." : "Update Password"}
      </button>
    </form>
  );
}

function VerificationSection({ isVerified, documents, loading, onRefresh }: { isVerified: boolean, documents: any[], loading: boolean, onRefresh: () => void }) {
  const [uploading, setUploading] = useState(false);
  const [docType, setDocType] = useState("ID_CARD");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      // 1. Upload to Cloudinary
      const formData = new FormData();
      formData.append("file", file);
      const uploadRes = await fetch("/api/upload?type=verification", {
        method: "POST",
        body: formData
      });
      const uploadData = await uploadRes.json();
      if (!uploadRes.ok) throw new Error(uploadData.error);

      // 2. Create document record
      const verifyRes = await fetch("/api/user/verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentUrl: uploadData.url,
          documentType: docType
        })
      });
      if (!verifyRes.ok) throw new Error("Failed to save document record");

      onRefresh();
    } catch (err: any) {
      alert("Upload failed: " + err.message);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="card" style={{ padding: "2.5rem", marginTop: "2rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.5rem" }}>
        <div>
          <h2 style={{ margin: 0 }}>Identity Verification</h2>
          <p style={{ color: "var(--secondary-foreground)", fontSize: "0.95rem", marginTop: "0.5rem" }}>
            Upload your government-issued ID to unlock all features and gain trust with vendors.
          </p>
        </div>
        <div style={{ 
          padding: "0.5rem 1rem", 
          borderRadius: "50px", 
          fontSize: "0.75rem", 
          fontWeight: "bold",
          backgroundColor: isVerified ? "rgba(16, 185, 129, 0.1)" : "rgba(245, 158, 11, 0.1)",
          color: isVerified ? "var(--success)" : "#f59e0b"
        }}>
          {isVerified ? "Status: VERIFIED" : "Status: UNVERIFIED"}
        </div>
      </div>

      {!isVerified && documents.length === 0 && (
        <div style={{ 
          padding: "1.5rem", 
          backgroundColor: "rgba(var(--primary-rgb), 0.05)", 
          borderRadius: "var(--radius)", 
          border: "1px dashed var(--primary)",
          marginBottom: "1.5rem",
          textAlign: "center"
        }}>
          <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>🛡️</div>
          <p style={{ fontWeight: "600", color: "var(--primary)", margin: 0 }}>Action Required: Upload Verification Document</p>
        </div>
      )}

      <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem" }}>
        <div style={{ flex: 1, minWidth: "280px" }}>
          <label className="label">Select Document Type</label>
          <select 
            className="input" 
            value={docType} 
            onChange={(e) => setDocType(e.target.value)}
            disabled={uploading}
          >
            <option value="ID_CARD">National ID Card</option>
            <option value="PASSPORT">Passport</option>
            <option value="DRIVING_LICENSE">Driving License</option>
          </select>
          
          <button 
            type="button" 
            className="btn btn-primary" 
            style={{ width: "100%", marginTop: "1rem" }}
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? "⌛ Uploading..." : "📤 Upload Document"}
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleUpload} 
            accept=".jpg,.jpeg,.png,.pdf" 
            style={{ display: "none" }} 
          />
        </div>

        <div style={{ flex: 2, minWidth: "280px" }}>
          <label className="label">Your Documents</label>
          {loading ? (
            <p>Loading documents...</p>
          ) : documents.length === 0 ? (
            <div style={{ padding: "1rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", color: "var(--secondary-foreground)", fontStyle: "italic", textAlign: "center" }}>
              No documents uploaded yet.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {documents.map((doc: any) => (
                <div key={doc.id} style={{ 
                  display: "flex", 
                  justifyContent: "space-between", 
                  alignItems: "center", 
                  padding: "0.75rem 1rem", 
                  backgroundColor: "var(--secondary)", 
                  borderRadius: "var(--radius)",
                  border: "1px solid var(--border)"
                }}>
                  <div>
                    <div style={{ fontWeight: "bold", fontSize: "0.9rem" }}>{doc.documentType.replace('_', ' ')}</div>
                    <div style={{ fontSize: "0.75rem", color: "var(--secondary-foreground)" }}>Uploaded on {new Date(doc.uploadedAt).toLocaleDateString()}</div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    <span style={{ 
                      fontSize: "0.7rem", 
                      padding: "0.2rem 0.5rem", 
                      borderRadius: "50px", 
                      backgroundColor: doc.verificationStatus === "APPROVED" ? "var(--success)" : doc.verificationStatus === "REJECTED" ? "var(--destructive)" : "#f59e0b",
                      color: "white",
                      fontWeight: "bold"
                    }}>
                      {doc.verificationStatus}
                    </span>
                    <a href={doc.documentUrl} target="_blank" rel="noreferrer" className="btn btn-outline" style={{ padding: "0.4rem 0.75rem", fontSize: "0.75rem" }}>View</a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
