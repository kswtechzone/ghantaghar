import React from "react";

export default function VendorProfileTab({
  userProfile,
  vendorProfile,
  docType,
  setDocType,
  uploadingId,
  handleIdUpload,
  userDocs,
  handleCancelDeletionRequest,
  handleDeleteProfile
}: {
  userProfile: any;
  vendorProfile: any;
  docType: string;
  setDocType: (t: string) => void;
  uploadingId: boolean;
  handleIdUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  userDocs: any[];
  handleCancelDeletionRequest: () => void;
  handleDeleteProfile: () => void;
}) {
  return (
    <div className="card animate-fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <h1 style={{ margin: 0, fontSize: "1.75rem", fontWeight: "bold" }}>{userProfile?.name ? `${userProfile.name.split(" ")[0]}'s Dashboard` : "Vendor Dashboard"}</h1>
        </div>
        {!vendorProfile?.isArchived && (
          <a href="/profile" className="btn btn-primary" style={{ textDecoration: "none" }}>
            ⚙️ Manage Profile
          </a>
        )}
      </div>
      {!userProfile?.isVerified && (
        <div style={{ 
          marginBottom: "2rem", 
          padding: "1.5rem", 
          backgroundColor: "rgba(245, 158, 11, 0.1)", 
          border: "1px solid #f59e0b", 
          borderRadius: "var(--radius)",
          display: "flex",
          alignItems: "center",
          gap: "1.25rem"
        }}>
          <div style={{ fontSize: "2rem" }}>🛡️</div>
          <div style={{ flex: 1 }}>
            <h4 style={{ margin: "0 0 0.25rem 0", color: "#b45309" }}>Identity Verification Required</h4>
            <p style={{ margin: 0, fontSize: "0.9rem", color: "#92400e" }}>
              To ensure platform safety and build trust with your guests, please upload a government-issued ID. 
              Verified vendors receive a trust badge on their property listings.
            </p>
          </div>
          <button 
            onClick={() => document.getElementById('id-upload-vendor')?.scrollIntoView({ behavior: 'smooth' })}
            className="btn btn-primary" 
            style={{ backgroundColor: "#f59e0b", border: "none", whiteSpace: "nowrap" }}
          >
            Verify Now
          </button>
        </div>
      )}

      {userProfile ? (
        <div style={{ display: "flex", gap: "3rem", flexWrap: "wrap", alignItems: "flex-start" }}>
          <div style={{
            width: "150px",
            height: "150px",
            borderRadius: "50%",
            backgroundColor: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            border: "4px solid var(--primary)",
            boxShadow: "var(--shadow-md)"
          }}>
            {userProfile.image ? (
              <img src={userProfile.image} alt="Profile" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <span style={{ fontSize: "4rem", color: "var(--primary)" }}>
                {userProfile.name?.charAt(0).toUpperCase()}
              </span>
            )}
          </div>

          <div style={{ flex: 1, display: "grid", gap: "1.5rem", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))" }}>
            <div>
              <h4 style={{ margin: "0 0 1rem 0", color: "var(--primary)", borderBottom: "1px solid var(--border)", paddingBottom: "0.5rem" }}>Personal Information</h4>
              <div style={{ display: "grid", gap: "1rem" }}>
                <div>
                  <label style={{ fontSize: "0.875rem", color: "var(--secondary-foreground)", display: "block" }}>Full Name</label>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <p style={{ fontWeight: "600", margin: 0 }}>{userProfile.name}</p>
                    {userProfile.isVerified ? (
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
                  <label style={{ fontSize: "0.875rem", color: "var(--secondary-foreground)", display: "block" }}>Email</label>
                  <p style={{ fontWeight: "600", margin: 0 }}>{userProfile.email}</p>
                </div>
                <div>
                  <label style={{ fontSize: "0.875rem", color: "var(--secondary-foreground)", display: "block" }}>Phone</label>
                  <p style={{ fontWeight: "600", margin: 0 }}>{userProfile.phone || "Not provided"}</p>
                </div>
                {!userProfile.isVerified && (
                  <div>
                    <label style={{ fontSize: "0.875rem", color: "var(--secondary-foreground)", display: "block" }}>Date of Birth</label>
                    <p style={{ fontWeight: "600", margin: 0 }}>
                      {userProfile.dateOfBirth && !isNaN(new Date(userProfile.dateOfBirth).getTime())
                        ? new Date(userProfile.dateOfBirth).toLocaleDateString()
                        : "Not provided"}
                    </p>
                  </div>
                )}
                {userProfile.address && (
                  <div style={{ gridColumn: "1 / -1" }}>
                    <label style={{ fontSize: "0.875rem", color: "var(--secondary-foreground)", display: "block" }}>Detailed Address</label>
                    <p style={{ fontWeight: "600", margin: "0.25rem 0 0 0", lineHeight: "1.5" }}>
                      {userProfile.address}<br/>
                      {userProfile.city}, {userProfile.district}, {userProfile.state} {userProfile.zipCode}<br/>
                      {userProfile.country}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div>
              <h4 style={{ margin: "0 0 1rem 0", color: "var(--primary)", borderBottom: "1px solid var(--border)", paddingBottom: "0.5rem" }}>Business Information</h4>
              <div style={{ display: "grid", gap: "1rem" }}>
                <div>
                  <label style={{ fontSize: "0.875rem", color: "var(--secondary-foreground)", display: "block" }}>Business Name</label>
                  <p style={{ fontWeight: "600", margin: 0 }}>{vendorProfile?.businessName || "Not set"}</p>
                </div>
                <div>
                  <label style={{ fontSize: "0.875rem", color: "var(--secondary-foreground)", display: "block" }}>Approval Status</label>
                  <span style={{
                    padding: "0.25rem 0.75rem",
                    backgroundColor: vendorProfile?.approvalStatus === "APPROVED" ? "var(--success)" : "var(--secondary)",
                    borderRadius: "1rem",
                    fontSize: "0.75rem",
                    fontWeight: "bold",
                    color: vendorProfile?.approvalStatus === "APPROVED" ? "white" : "var(--foreground)"
                  }}>{vendorProfile?.approvalStatus || "PENDING"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* ID Verification Section integrated into Vendor Profile */}
          <div style={{ backgroundColor: "var(--secondary-alpha)", padding: "2rem", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
            <h3 style={{ marginTop: 0, marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              🛡️ Identity Verification
            </h3>

            <div style={{ display: "grid", gap: "2.5rem", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))" }}>
              {/* Upload Form */}
              <div>
                <p style={{ fontSize: "0.9rem", color: "var(--secondary-foreground)", marginBottom: "1.5rem" }}>
                  Upload an official ID (Passport, National ID, or License) to verify your identity.
                </p>

                <label className="label">Select Document Type</label>
                <select className="input" value={docType} onChange={e => setDocType(e.target.value)} disabled={uploadingId} style={{ marginBottom: "1rem" }}>
                  <option value="PASSPORT">Passport</option>
                  <option value="CITIZENSHIP">Citizenship</option>
                  <option value="NATIONAL_ID">National ID</option>
                  <option value="DRIVING_LICENSE">Driving License</option>
                  <option value="OTHER">Other</option>
                </select>

                <div style={{ position: "relative" }}>
                  <input type="file" id="id-upload-vendor" hidden onChange={handleIdUpload} accept="image/*,.pdf" disabled={uploadingId} />
                  <label htmlFor="id-upload-vendor" className="btn btn-outline" style={{ cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", width: "100%", padding: "1rem" }}>
                    {uploadingId ? "⏳ Uploading..." : "📤 Click to Upload Document"}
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

          {/* Danger Zone */}
          <div style={{
            marginTop: "3rem",
            padding: "2rem",
            borderRadius: "var(--radius)",
            border: "1px solid #fee2e2",
            backgroundColor: "#fef2f2",
            width: "100%"
          }}>
            <h3 style={{ marginTop: 0, marginBottom: "1rem", color: "#991b1b", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              ⚠️ Danger Zone
            </h3>
            <p style={{ fontSize: "0.9rem", color: "#b91c1c", marginBottom: "1.5rem" }}>
              Once you delete your profile, all your listings will be suspended. Verified vendors must request deletion which requires administrative approval.
            </p>

            {!vendorProfile?.isArchived && (
              vendorProfile?.deletionRequest ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  <div style={{ padding: "1rem", backgroundColor: "white", borderRadius: "var(--radius)", border: "1px solid #fca5a5", color: "#991b1b", fontWeight: "600" }}>
                    📨 Deletion Request Pending Admin Approval
                  </div>
                  <button onClick={handleCancelDeletionRequest} className="btn" style={{ backgroundColor: "var(--secondary)", color: "var(--foreground)", alignSelf: "flex-start" }}>
                    Cancel Deletion Request
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleDeleteProfile}
                  className="btn"
                  style={{ backgroundColor: "#dc2626", color: "white", padding: "0.75rem 1.5rem" }}
                >
                  {vendorProfile?.approvalStatus === "APPROVED" ? "Request Profile Deletion" : "Delete My Profile"}
                </button>
              )
            )}
          </div>
        </div>
      ) : (
        <p>Loading profile details...</p>
      )}
    </div>
  );
}
