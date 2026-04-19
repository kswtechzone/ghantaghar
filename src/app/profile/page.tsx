"use client";

import { useEffect, useState, useRef } from "react";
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
    role: "",
    image: "",
    businessName: "",
    isVerified: false
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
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
          role: data.role || "",
          image: data.image || "",
          businessName: data.vendorProfile?.businessName || "",
          isVerified: !!data.isVerified
        });
        if (data.image) setPreviewUrl(data.image);
        setLoading(false);
      })
      .catch(err => {
        console.error("Profile Fetch Error:", err);
        setError(err.message || "An unexpected error occurred");
        setLoading(false);
        if (err.status === 401) {
          router.push("/login?callback=/profile");
        }
      });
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
      if (formData.role === "VENDOR") {
        data.append("businessName", formData.businessName);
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
        throw new Error(errData.error || "Failed to update profile");
      }

      const updatedUser = await res.json();
      setFormData(prev => ({ 
        ...prev, 
        image: updatedUser.image,
        businessName: updatedUser.vendorProfile?.businessName || "" 
      }));
      setSuccess("Profile updated successfully! Returning to dashboard...");
      router.refresh(); // Update the layout avatar
      
      // Redirect to dashboard after a short delay
      setTimeout(() => {
        returnToDashboard();
      }, 1500);
    } catch (err: any) {
      setError(err.message);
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
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <select 
                  className="input" 
                  value={formData.phoneCode} 
                  onChange={(e) => setFormData({ ...formData, phoneCode: e.target.value })}
                  style={{ width: "110px", flexShrink: 0 }}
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

          {error && (
            <div style={{ padding: "1rem", backgroundColor: "rgba(var(--destructive-rgb), 0.1)", color: "var(--destructive)", borderRadius: "var(--radius)", fontSize: "0.875rem" }}>
              ⚠️ {error}
            </div>
          )}

          {success && (
            <div style={{ padding: "1rem", backgroundColor: "rgba(var(--success-rgb), 0.1)", color: "var(--success)", borderRadius: "var(--radius)", fontSize: "0.875rem" }}>
              ✅ {success}
            </div>
          )}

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

      <div style={{ marginTop: "2rem", textAlign: "center", color: "var(--secondary-foreground)", fontSize: "0.875rem" }}>
        Need to change your password or verify your identity? Please contact support.
      </div>
    </div>
  );
}
