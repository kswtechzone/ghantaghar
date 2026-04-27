import React from "react";
import Link from "next/link";
import PushNotificationToggle from "../../../components/PushNotificationToggle";

export default function UserProfileTab({
  profileData,
  docType,
  setDocType,
  uploading,
  handleIdUpload,
  userDocs
}: {
  profileData: any;
  docType: string;
  setDocType: (type: string) => void;
  uploading: boolean;
  handleIdUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  userDocs: any[];
}) {
  return (
    <div className="animate-fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2.5rem" }}>
        <h2 style={{ margin: 0 }}>Profile & Verification</h2>
        <Link href="/profile" className="btn btn-primary">⚙️ Update Profile</Link>
      </div>

      {profileData ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "3rem" }}>
          {/* Basic Profile Info */}
          <div style={{ display: "flex", gap: "2rem", flexWrap: "wrap", alignItems: "center", paddingBottom: "2rem", borderBottom: "1px solid var(--border-alpha)" }}>
            <div style={{ width: "100px", height: "100px", borderRadius: "50%", overflow: "hidden", border: "3px solid var(--primary)", flexShrink: 0 }}>
              {profileData.image ? (
                <img src={profileData.image} alt="Profile" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <div style={{ background: "var(--secondary)", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2.5rem" }}>
                  {profileData.name.charAt(0)}
                </div>
              )}
            </div>
            <div style={{ flex: 1, display: "grid", gap: "1.5rem", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
              <div>
                <label className="label">Full Name</label>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <p style={{ fontWeight: 600, margin: 0 }}>{profileData.name}</p>
                  {profileData.isVerified ? (
                    <span style={{
                      backgroundColor: "var(--success)",
                      color: "white",
                      fontSize: "0.65rem",
                      fontWeight: "bold",
                      padding: "0.15rem 0.6rem",
                      borderRadius: "100px",
                      textTransform: "uppercase"
                    }}>
                      Verified
                    </span>
                  ) : (
                    <span style={{ 
                      backgroundColor: "rgba(245, 158, 11, 0.1)", 
                      color: "#f59e0b", 
                      fontSize: "0.65rem", 
                      fontWeight: "bold", 
                      padding: "0.15rem 0.6rem", 
                      borderRadius: "100px",
                      border: "1px solid #f59e0b",
                      textTransform: "uppercase"
                    }}>
                      Not Verified
                    </span>
                  )}
                </div>
              </div>
              <div>
                <label className="label">Email Address</label>
                <p style={{ fontWeight: 600, margin: 0 }}>{profileData.email}</p>
              </div>
              <div>
                <label className="label">Role</label>
                <p style={{ margin: 0 }}><span className="badge">{profileData.role}</span></p>
              </div>
              {!profileData.isVerified && (
                <div>
                  <label className="label">Date of Birth</label>
                  <p style={{ fontWeight: 600, margin: 0 }}>
                    {profileData.dateOfBirth && !isNaN(new Date(profileData.dateOfBirth).getTime())
                      ? new Date(profileData.dateOfBirth).toLocaleDateString()
                      : "Not provided"}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* ID Verification Section integrated into Profile */}
          <div style={{ backgroundColor: "var(--secondary-alpha)", padding: "2rem", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
            <h3 style={{ marginTop: 0, marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              🛡️ Identity Verification
            </h3>
            
            <div style={{ display: "grid", gap: "2.5rem", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))" }}>
              {/* Upload Form */}
              <div>
                <p style={{ fontSize: "0.9rem", color: "var(--secondary-foreground)", marginBottom: "1.5rem" }}>
                  Upload an official ID (Passport, National ID, or License) to verify your identity and unlock premium booking features.
                </p>
                
                <label className="label">Select Document Type</label>
                <select className="input" value={docType} onChange={e => setDocType(e.target.value)} disabled={uploading} style={{ marginBottom: "1rem" }}>
                  <option value="PASSPORT">Passport</option>
                  <option value="CITIZENSHIP">Citizenship</option>
                  <option value="NATIONAL_ID">National ID</option>
                  <option value="DRIVING_LICENSE">Driving License</option>
                  <option value="OTHER">Other</option>
                </select>

                <div style={{ position: "relative" }}>
                  <input type="file" id="id-upload-profile" hidden onChange={handleIdUpload} accept="image/*,.pdf" disabled={uploading} />
                  <label htmlFor="id-upload-profile" className="btn btn-outline" style={{ cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", width: "100%", padding: "1rem" }}>
                    {uploading ? "⏳ Uploading..." : "📤 Click to Upload Document"}
                  </label>
                </div>
              </div>

              {/* Current Docs List */}
              <div>
                <h4 style={{ marginTop: 0, marginBottom: "1rem", fontSize: "1rem" }}>Your Verification Documents</h4>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  {userDocs.length === 0 ? (
                    <div style={{ padding: "1.5rem", textAlign: "center", backgroundColor: "var(--card)", border: "1px solid var(--border)", borderRadius: "var(--radius)", color: "var(--secondary-foreground)", fontSize: "0.875rem" }}>
                      No documents uploaded yet.
                    </div>
                  ) : (
                    userDocs.map((doc: any) => (
                      <div key={doc.id} style={{ padding: "1rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", display: "flex", justifyContent: "space-between", alignItems: "center", backgroundColor: "var(--card)" }}>
                        <div>
                          <strong style={{ display: "block", fontSize: "0.875rem" }}>{doc.documentType}</strong>
                          <div style={{ fontSize: "0.75rem", color: "var(--secondary-foreground)" }}>{new Date(doc.uploadedAt).toLocaleDateString()}</div>
                        </div>
                        <span style={{ 
                          padding: "0.2rem 0.6rem", borderRadius: "1rem", fontSize: "0.7rem", fontWeight: "bold",
                          backgroundColor: doc.verificationStatus === "APPROVED" ? "var(--success)" : 
                                         doc.verificationStatus === "REJECTED" ? "var(--destructive)" : "var(--secondary)",
                          color: doc.verificationStatus === "PENDING" ? "var(--foreground)" : "white"
                        }}>{doc.verificationStatus}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Notifications Section */}
          <div style={{ backgroundColor: "var(--card)", padding: "2rem", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
            <h3 style={{ marginTop: 0, marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              🔔 Notifications
            </h3>
            <PushNotificationToggle userId={profileData.id} />
          </div>
        </div>
      ) : (
        <div style={{ padding: "3rem", textAlign: "center" }}>
          <p>Loading profile securely...</p>
        </div>
      )}
    </div>
  );
}
