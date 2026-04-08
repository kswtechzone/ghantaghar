"use client";

import { useEffect, useState } from "react";
import ManageBlogsTab from "@/components/ManageBlogsTab";

function VendorRow({ vendor, onUpdate }: { vendor: any, onUpdate: () => void }) {
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);
  
  const hotel = vendor.hotels && vendor.hotels[0];

  const submitStatus = async (status: string) => {
    if (status === "REJECTED" && !feedback.trim()) {
      alert("Please provide feedback when rejecting a vendor application.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/admin/vendors", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vendorId: vendor.id, approvalStatus: status, adminFeedback: feedback })
      });
      if(res.ok) {
        // If approving vendor, auto-approve hotel for convenience
        if (status === "APPROVED" && hotel) {
           await fetch(`/api/admin/hotels/${hotel.id}`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ status: "APPROVED" })
           });
        }
        onUpdate();
      }
    } catch(err) {
      console.error(err);
    }
    setLoading(false);
  };

  const handleHotelUpdate = async (payload: any) => {
    if (!hotel) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/hotels/${hotel.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if(res.ok) onUpdate();
    } catch(err) { console.error(err); }
    setLoading(false);
  };

  const handleApproveDeletion = async () => {
    if (!hotel) return;
    if (!confirm("Are you sure you want to permanently delete this hotel?")) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/hotels/${hotel.id}`, { method: "DELETE" });
      if(res.ok) onUpdate();
    } catch(err) { console.error(err); }
    setLoading(false);
  };

  return (
    <div style={{ padding: "1rem", border: "1px solid var(--border)", borderRadius: "var(--radius)"}}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem" }}>
        <div style={{ flex: "1 1 300px" }}>
          <h4 style={{ margin: "0 0 0.25rem 0", fontSize: "1.25rem" }}>{vendor.businessName}</h4>
          <p style={{ margin: 0, fontSize: "0.875rem", color: "var(--secondary-foreground)" }}>
            Owner: {vendor.user?.name} ({vendor.user?.email})
          </p>
          <span style={{ 
            display: "inline-block", 
            marginTop: "0.5rem",
            padding: "0.15rem 0.5rem", 
            fontSize: "0.75rem", 
            fontWeight: "bold",
            borderRadius: "var(--radius)",
            backgroundColor: vendor.approvalStatus === "PENDING" ? "var(--accent)" : 
                             vendor.approvalStatus === "APPROVED" ? "var(--success)" : "var(--destructive)",
            color: "white"
          }}>
            {vendor.approvalStatus}
          </span>
          
          {hotel && (
            <div style={{ marginTop: "1rem", padding: "1rem", background: "var(--secondary)", borderRadius: "10px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <h5 style={{ margin: "0 0 0.5rem 0", fontSize: "1rem" }}>Property: {hotel.name}</h5>
                  <p style={{ fontSize: "0.85rem", margin: "0 0 0.5rem 0", color: "var(--foreground)"}}>
                    📍 {hotel.street ? `${hotel.street}, ` : ''}{hotel.city}, {hotel.country}
                  </p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                   <span style={{ fontSize: "0.75rem", fontWeight: "bold" }}>Status:</span>
                   <select 
                     className="input" 
                     style={{ padding: "0.25rem 0.5rem", fontSize: "0.75rem", height: "auto" }}
                     value={hotel.status || "PENDING"}
                     onChange={(e) => handleHotelUpdate({ status: e.target.value })}
                   >
                     <option value="PENDING">Pending</option>
                     <option value="APPROVED">Approved</option>
                     <option value="SUSPENDED">Suspended</option>
                   </select>
                </div>
              </div>

              {hotel.deletionRequest ? (
                <div style={{ margin: "1rem 0", padding: "0.75rem", backgroundColor: "var(--destructive)", color: "white", borderRadius: "var(--radius)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                   <span><strong>Deletion Requested</strong> by Vendor</span>
                   <div style={{ display: "flex", gap: "0.5rem" }}>
                     <button onClick={handleApproveDeletion} className="btn" style={{ backgroundColor: "white", color: "var(--destructive)", padding: "0.25rem 0.5rem", fontSize: "0.75rem" }}>Confirm Delete</button>
                     <button onClick={() => handleHotelUpdate({ rejectDeletionRequest: true })} className="btn btn-outline" style={{ color: "white", borderColor: "white", padding: "0.25rem 0.5rem", fontSize: "0.75rem" }}>Reject Request</button>
                   </div>
                </div>
              ) : (
                <div style={{ margin: "1rem 0", display: "flex", justifyContent: "flex-end" }}>
                  <button onClick={handleApproveDeletion} className="btn btn-outline" style={{ color: "var(--destructive)", borderColor: "var(--destructive)", padding: "0.25rem 0.5rem", fontSize: "0.75rem" }}>Force Remove Hotel</button>
                </div>
              )}

              <div style={{ display: "flex", gap: "1rem", fontSize: "0.85rem", marginTop: "0.5rem" }}>
                {hotel.registrationDoc ? (
                  <a href={hotel.registrationDoc} target="_blank" rel="noreferrer" style={{ color: "var(--primary)", fontWeight: "bold" }}>📄 View Registration Doc</a>
                ) : <span style={{ color: "var(--destructive)" }}>Missing Registration</span>}
                
                {hotel.coverImage ? (
                  <a href={hotel.coverImage} target="_blank" rel="noreferrer" style={{ color: "var(--primary)", fontWeight: "bold" }}>🖼️ View Cover Photo</a>
                ) : <span style={{ color: "var(--destructive)" }}>Missing Photo</span>}
                
                {hotel.googleMapsLink && (
                  <a href={hotel.googleMapsLink} target="_blank" rel="noreferrer" style={{ color: "var(--primary)", fontWeight: "bold" }}>🗺️ Google Maps</a>
                )}
              </div>
            </div>
          )}
        </div>
        
        <div style={{ flex: "1 1 300px", display: "flex", flexDirection: "column", gap: "0.5rem", alignItems: "flex-end" }}>
          {vendor.approvalStatus === "PENDING" && (
            <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <textarea 
                placeholder="Review comments / rejection reason (visible to vendor)" 
                className="input" 
                rows={2} 
                value={feedback} 
                onChange={(e) => setFeedback(e.target.value)} 
              />
              <div style={{ display: "flex", gap: "0.5rem", alignSelf: "flex-end" }}>
                <button disabled={loading} onClick={() => submitStatus("APPROVED")} className="btn" style={{ backgroundColor: "var(--success)", color: "white" }}>Approve Setup</button>
                <button disabled={loading} onClick={() => submitStatus("REJECTED")} className="btn btn-outline" style={{ color: "var(--destructive)", borderColor: "var(--destructive)" }}>Reject</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("VENDORS"); // VENDORS, LOCATIONS, AMENITIES
  const [vendors, setVendors] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [amenities, setAmenities] = useState<any>({ hotelAmenities: [], roomAmenities: [] });
  const [loading, setLoading] = useState(true);

  // Forms states
  const [newCountry, setNewCountry] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("");
  const [newDistrict, setNewDistrict] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [newCity, setNewCity] = useState("");
  const [newHotelAmenity, setNewHotelAmenity] = useState("");
  const [newRoomAmenity, setNewRoomAmenity] = useState("");

  const fetchVendors = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/vendors");
    const data = await res.json();
    if(Array.isArray(data)) setVendors(data);
    setLoading(false);
  };

  const fetchLocations = async () => {
    const res = await fetch("/api/locations");
    const data = await res.json();
    if (Array.isArray(data)) setLocations(data);
  };

  const fetchAmenities = async () => {
    const res = await fetch("/api/amenities");
    const data = await res.json();
    if (data && data.hotelAmenities) setAmenities(data);
  };

  useEffect(() => {
    if (activeTab === "VENDORS") fetchVendors();
    if (activeTab === "LOCATIONS") fetchLocations();
    if (activeTab === "AMENITIES") fetchAmenities();
  }, [activeTab]);

  const handleCreateLocation = async (type: string, payload: any, resetCb: () => void) => {
    try {
      const res = await fetch("/api/admin/locations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, ...payload })
      });
      if (res.ok) {
        fetchLocations();
        resetCb();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to create location");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteLocation = async (type: string, id: string) => {
    if(!confirm("Delete this location? This might cause issues if vendors are using it.")) return;
    try {
      await fetch(`/api/admin/locations?type=${type}&id=${id}`, { method: "DELETE" });
      fetchLocations();
    } catch(err) {
      console.error(err);
    }
  };

  const handleCreateAmenity = async (type: string, name: string, resetCb: () => void) => {
    try {
      const res = await fetch("/api/admin/amenities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, name })
      });
      if (res.ok) {
        fetchAmenities();
        resetCb();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to create amenity");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAmenity = async (type: string, id: string) => {
    if(!confirm("Delete this amenity?")) return;
    try {
      await fetch(`/api/admin/amenities?type=${type}&id=${id}`, { method: "DELETE" });
      fetchAmenities();
    } catch(err) {
      console.error(err);
    }
  };

  const currentCountryObj = locations.find(c => c.id === selectedCountry);
  const currentDistrictObj = currentCountryObj?.districts?.find((d: any) => d.id === selectedDistrict);

  return (
    <div className="container animate-fade-in" style={{ padding: "3rem 1rem" }}>
      <h1 style={{ marginBottom: "2rem" }}>Admin Dashboard</h1>

      <div style={{ display: "grid", gap: "2rem", gridTemplateColumns: "1fr 3fr" }}>
        <div className="card">
          <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "1rem", padding: 0 }}>
            <li>
              <button 
                onClick={() => setActiveTab("VENDORS")}
                className={activeTab === "VENDORS" ? "btn" : "btn btn-outline"} 
                style={{ width: "100%", justifyContent: "flex-start", border: activeTab === "VENDORS" ? "" : "none" }}>
                Manage Vendors
              </button>
            </li>
            <li>
              <button 
                onClick={() => setActiveTab("LOCATIONS")}
                className={activeTab === "LOCATIONS" ? "btn" : "btn btn-outline"} 
                style={{ width: "100%", justifyContent: "flex-start", border: activeTab === "LOCATIONS" ? "" : "none" }}>
                Manage Locations
              </button>
            </li>
            <li>
              <button 
                onClick={() => setActiveTab("AMENITIES")}
                className={activeTab === "AMENITIES" ? "btn" : "btn btn-outline"} 
                style={{ width: "100%", justifyContent: "flex-start", border: activeTab === "AMENITIES" ? "" : "none" }}>
                Platform Amenities
              </button>
            </li>
            <li style={{ marginTop: "1rem" }}>
              <button 
                onClick={() => setActiveTab("BLOGS")}
                className={activeTab === "BLOGS" ? "btn" : "btn btn-outline"} 
                style={{ width: "100%", justifyContent: "flex-start", border: activeTab === "BLOGS" ? "" : "none" }}>
                Manage Blogs
              </button>
            </li>
          </ul>
        </div>

        <div className="card">
          {activeTab === "VENDORS" && (
            <>
              <h2>Vendor Registrations</h2>
              {loading ? <p>Loading...</p> : (
                <div style={{ marginTop: "1.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                  {vendors.length === 0 ? <p style={{ color: "var(--secondary-foreground)" }}>No vendors found.</p> : (
                    vendors.map(vendor => (
                      <VendorRow key={vendor.id} vendor={vendor} onUpdate={fetchVendors} />
                    ))
                  )}
                </div>
              )}
            </>
          )}

          {activeTab === "LOCATIONS" && (
            <>
              <h2>Predefined Locations</h2>
              <p style={{ color: "var(--secondary-foreground)", marginBottom: "2rem" }}>
                Vendors can only choose from these locations when adding properties.
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
                {/* Countries List */}
                <div>
                  <h3>Countries ({locations.length})</h3>
                  <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem", flexWrap: "wrap", marginTop: "0.5rem" }}>
                    {locations.map(c => (
                      <div key={c.id} style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.25rem 0.75rem", backgroundColor: "var(--secondary)", borderRadius: "var(--radius)"}}>
                        <button onClick={() => { setSelectedCountry(c.id); setSelectedDistrict(""); }} style={{ border: "none", background: "none", cursor: "pointer", fontWeight: selectedCountry === c.id ? "bold" : "normal" }}>
                          {c.name}
                        </button>
                        <button onClick={() => handleDeleteLocation("COUNTRY", c.id)} style={{ color: "var(--destructive)", border: "none", background: "none", cursor: "pointer", padding: "0 0.25rem" }}>&times;</button>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <input className="input" placeholder="New Country" value={newCountry} onChange={e => setNewCountry(e.target.value)} />
                    <button className="btn btn-primary" onClick={() => handleCreateLocation("COUNTRY", { name: newCountry }, () => setNewCountry(""))}>Add</button>
                  </div>
                </div>

                {/* Districts List */}
                {selectedCountry && (
                  <div style={{ paddingLeft: "1rem", borderLeft: "2px solid var(--border)"}}>
                    <h3>Districts in {currentCountryObj?.name}</h3>
                    <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem", flexWrap: "wrap", marginTop: "0.5rem" }}>
                      {currentCountryObj?.districts?.map((d: any) => (
                        <div key={d.id} style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.25rem 0.75rem", backgroundColor: "rgba(166, 118, 83, 0.1)", borderRadius: "var(--radius)"}}>
                          <button onClick={() => setSelectedDistrict(d.id)} style={{ border: "none", background: "none", cursor: "pointer", fontWeight: selectedDistrict === d.id ? "bold" : "normal" }}>
                            {d.name}
                          </button>
                          <button onClick={() => handleDeleteLocation("DISTRICT", d.id)} style={{ color: "var(--destructive)", border: "none", background: "none", cursor: "pointer", padding: "0 0.25rem" }}>&times;</button>
                        </div>
                      ))}
                    </div>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <input className="input" placeholder="New District" value={newDistrict} onChange={e => setNewDistrict(e.target.value)} />
                      <button className="btn btn-primary" onClick={() => handleCreateLocation("DISTRICT", { name: newDistrict, countryId: selectedCountry }, () => setNewDistrict(""))}>Add</button>
                    </div>
                  </div>
                )}

                {/* Cities List */}
                {selectedCountry && selectedDistrict && (
                  <div style={{ paddingLeft: "2rem", borderLeft: "2px solid var(--border)"}}>
                    <h3>Cities in {currentDistrictObj?.name}</h3>
                    <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem", flexWrap: "wrap", marginTop: "0.5rem" }}>
                      {currentDistrictObj?.cities?.map((city: any) => (
                        <div key={city.id} style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.25rem 0.75rem", backgroundColor: "var(--secondary)", borderRadius: "var(--radius)"}}>
                          <span>{city.name}</span>
                          <button onClick={() => handleDeleteLocation("CITY", city.id)} style={{ color: "var(--destructive)", border: "none", background: "none", cursor: "pointer", padding: "0 0.25rem" }}>&times;</button>
                        </div>
                      ))}
                    </div>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <input className="input" placeholder="New City" value={newCity} onChange={e => setNewCity(e.target.value)} />
                      <button className="btn btn-primary" onClick={() => handleCreateLocation("CITY", { name: newCity, districtId: selectedDistrict }, () => setNewCity(""))}>Add</button>
                    </div>
                  </div>
                )}

              </div>
            </>
          )}

          {activeTab === "AMENITIES" && (
            <>
              <h2>Predefined Amenities</h2>
              <p style={{ color: "var(--secondary-foreground)", marginBottom: "2rem" }}>
                Define standard amenities for Vendors to assign to their Hotels and Rooms.
              </p>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem" }}>
                {/* Hotel Amenities */}
                <div>
                  <h3>Hotel Amenities</h3>
                  <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem", flexWrap: "wrap", marginTop: "0.5rem" }}>
                    {amenities.hotelAmenities?.map((a: any) => (
                      <div key={a.id} style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.25rem 0.75rem", backgroundColor: "var(--secondary)", borderRadius: "var(--radius)"}}>
                        <span>{a.name}</span>
                        <button onClick={() => handleDeleteAmenity("HOTEL", a.id)} style={{ color: "var(--destructive)", border: "none", background: "none", cursor: "pointer", padding: "0 0.25rem" }}>&times;</button>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <input className="input" placeholder="e.g., Free Parking, Bar" value={newHotelAmenity} onChange={e => setNewHotelAmenity(e.target.value)} />
                    <button className="btn btn-primary" onClick={() => handleCreateAmenity("HOTEL", newHotelAmenity, () => setNewHotelAmenity(""))}>Add</button>
                  </div>
                </div>

                {/* Room Amenities */}
                <div>
                  <h3>Room Amenities</h3>
                  <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem", flexWrap: "wrap", marginTop: "0.5rem" }}>
                    {amenities.roomAmenities?.map((a: any) => (
                      <div key={a.id} style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.25rem 0.75rem", backgroundColor: "var(--secondary)", borderRadius: "var(--radius)"}}>
                        <span>{a.name}</span>
                        <button onClick={() => handleDeleteAmenity("ROOM", a.id)} style={{ color: "var(--destructive)", border: "none", background: "none", cursor: "pointer", padding: "0 0.25rem" }}>&times;</button>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <input className="input" placeholder="e.g., AC, Balcony" value={newRoomAmenity} onChange={e => setNewRoomAmenity(e.target.value)} />
                    <button className="btn btn-primary" onClick={() => handleCreateAmenity("ROOM", newRoomAmenity, () => setNewRoomAmenity(""))}>Add</button>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === "BLOGS" && <ManageBlogsTab />}

        </div>
      </div>
    </div>
  );
}
