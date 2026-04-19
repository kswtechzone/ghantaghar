import React from "react";

export default function AdminUsersDirectoryTab({
  users,
  userRoleFilter,
  setUserRoleFilter,
  userStatusFilter,
  setUserStatusFilter
}: {
  users: any[];
  userRoleFilter: string;
  setUserRoleFilter: (role: string) => void;
  userStatusFilter: string;
  setUserStatusFilter: (status: string) => void;
}) {
  return (
    <div className="animate-fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
        <div>
          <h2>User Management</h2>
          <p style={{ color: "var(--secondary-foreground)", margin: 0 }}>Directory of all registered accounts on the platform.</p>
        </div>
        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
           <div>
             <label style={{ fontSize: "0.75rem", fontWeight: "bold", display: "block", marginBottom: "0.25rem" }}>Role</label>
             <select className="input" style={{ width: "120px", height: "35px", padding: "0 0.5rem" }} value={userRoleFilter} onChange={e => setUserRoleFilter(e.target.value)}>
                <option value="ALL">All Roles</option>
                <option value="USER">User</option>
                <option value="VENDOR">Vendor</option>
                <option value="ADMIN">Admin</option>
             </select>
           </div>
           <div>
             <label style={{ fontSize: "0.75rem", fontWeight: "bold", display: "block", marginBottom: "0.25rem" }}>Verification</label>
             <select className="input" style={{ width: "120px", height: "35px", padding: "0 0.5rem" }} value={userStatusFilter} onChange={e => setUserStatusFilter(e.target.value)}>
                <option value="ALL">All Status</option>
                <option value="VERIFIED">Verified</option>
                <option value="UNVERIFIED">Unverified</option>
             </select>
           </div>
        </div>
      </div>
      
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "600px" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid var(--border)", textAlign: "left" }}>
              <th style={{ padding: "1rem" }}>User</th>
              <th style={{ padding: "1rem" }}>Contact</th>
              <th style={{ padding: "1rem" }}>Role</th>
              <th style={{ padding: "1rem" }}>Status</th>
              <th style={{ padding: "1rem" }}>Joined</th>
            </tr>
          </thead>
          <tbody>
            {users
              .filter(u => userRoleFilter === "ALL" || u.role === userRoleFilter)
              .filter(u => userStatusFilter === "ALL" || (userStatusFilter === "VERIFIED" ? u.isVerified : !u.isVerified))
              .map(u => (
              <tr key={u.id} style={{ borderBottom: "1px solid var(--border)" }}>
                <td style={{ padding: "1rem" }}>
                  <div style={{ fontWeight: 600 }}>{u.name}</div>
                  <div style={{ fontSize: "0.85rem", color: "var(--secondary-foreground)" }}>{u.email}</div>
                </td>
                <td style={{ padding: "1rem", fontSize: "0.875rem" }}>
                  {u.phone ? `${u.phoneCode || ""} ${u.phone}` : "N/A"}
                </td>
                <td style={{ padding: "1rem" }}>
                  <span style={{ 
                    padding: "0.25rem 0.5rem", borderRadius: "var(--radius)", fontSize: "0.75rem", fontWeight: "bold",
                    backgroundColor: u.role === "ADMIN" ? "var(--primary)" : u.role === "VENDOR" ? "var(--accent)" : "var(--secondary)",
                    color: "white"
                  }}>{u.role}</span>
                </td>
                <td style={{ padding: "1rem" }}>
                  {u.isVerified ? <span style={{ color: "var(--success)" }}>✅ Verified</span> : <span style={{ color: "var(--destructive)" }}>❌ Unverified</span>}
                </td>
                <td style={{ padding: "1rem", fontSize: "0.875rem", color: "var(--secondary-foreground)" }}>
                  {new Date(u.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
