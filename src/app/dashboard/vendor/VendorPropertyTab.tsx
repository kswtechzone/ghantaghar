import React from "react";

export default function VendorPropertyTab(props: any) {
  const {
    hasMounted, isMobile,
    loading, activeHotels, hasSuspended,
    locations, amenities, allPurposes,
    
    // Hotel Create/Edit State
    newHotelName, setNewHotelName,
    newHotelCountry, setNewHotelCountry,
    newHotelDistrict, setNewHotelDistrict,
    newHotelCity, setNewHotelCity,
    newHotelStreet, setNewHotelStreet,
    newHotelZipCode, setNewHotelZipCode,
    newHotelMapLink, setNewHotelMapLink,
    newHotelDesc, setNewHotelDesc,
    setNewHotelCover, setNewHotelRegDoc,
    selectedPurposes, setSelectedPurposes,
    selectedHotelAmenities, setSelectedHotelAmenities,

    isEditingProperty, setIsEditingProperty,
    startEditProperty, handleUpdateProperty, handleCreateHotel,

    // Gallery State
    uploadingGallery, handleGalleryImageUpload, handleDeleteGalleryImage,

    // Room State
    handleToggleRoomVisibility, handleEditRoom, handleDeleteRoom,
    isEditingRoomId, setIsEditingRoomId, clearRoomForm,
    handleAddRoom, handleUpdateRoom,
    
    roomTitle, setRoomTitle,
    roomCategory, setRoomCategory,
    roomDesc, setRoomDesc,
    roomIsVisible, setRoomIsVisible,
    selectedRoomAmenities, setSelectedRoomAmenities,
    price3, setPrice3, price6, setPrice6, price12, setPrice12, price24, setPrice24,
    setRoomImageFile,
    dynamicPricing = [], setDynamicPricing,
    fetchHotels
  } = props;


  if (loading) return <p>Loading your hotel profile...</p>;

  if (activeHotels.length === 0 && !hasSuspended) {
    return (
      <div className="card">
        <h2>Set up Your Hotel</h2>
        <p style={{ color: "var(--secondary-foreground)", marginBottom: "1rem" }}>You need to configure your hotel property first before adding rooms.</p>
        <form onSubmit={handleCreateHotel} style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "1rem" }}>
          <input required type="text" placeholder="Hotel Name" className="input" value={newHotelName} onChange={e => setNewHotelName(e.target.value)} />

          <div style={{ display: "grid", gridTemplateColumns: (hasMounted && isMobile) ? "1fr" : "1fr 1fr", gap: "1rem" }}>
            <select required className="input" value={newHotelCountry} onChange={e => { setNewHotelCountry(e.target.value); setNewHotelDistrict(""); setNewHotelCity(""); }}>
              <option value="">Select Country</option>
              {locations.map((c: any) => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
            <select required className="input" value={newHotelDistrict} onChange={e => { setNewHotelDistrict(e.target.value); setNewHotelCity(""); }} disabled={!newHotelCountry}>
              <option value="">Select District / State</option>
              {locations.find((c: any) => c.name === newHotelCountry)?.districts?.map((d: any) => <option key={d.id} value={d.name}>{d.name}</option>)}
            </select>
            <select required className="input" value={newHotelCity} onChange={e => setNewHotelCity(e.target.value)} disabled={!newHotelDistrict}>
              <option value="">Select City</option>
              {locations.find((c: any) => c.name === newHotelCountry)?.districts?.find((d: any) => d.name === newHotelDistrict)?.cities?.map((city: any) => <option key={city.id} value={city.name}>{city.name}</option>)}
            </select>
            <input required type="text" placeholder="Street Address" className="input" value={newHotelStreet} onChange={e => setNewHotelStreet(e.target.value)} />
            <input type="text" placeholder="Zip Code (Optional)" className="input" value={newHotelZipCode} onChange={e => setNewHotelZipCode(e.target.value)} />
            <textarea
              placeholder="Google Maps Embed Code / Iframe (Optional)"
              className="input"
              rows={1}
              value={newHotelMapLink}
              onChange={e => setNewHotelMapLink(e.target.value)}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: (hasMounted && isMobile) ? "1fr" : "1fr 1fr", gap: "1rem" }}>
            <div>
              <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: "bold" }}>Upload Hotel Cover Photo</label>
              <input required type="file" accept="image/*" className="input" onChange={e => setNewHotelCover(e.target.files?.[0] || null)} />
            </div>
            <div>
              <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: "bold", color: "var(--primary)" }}>Business Registration Document *</label>
              <input required type="file" accept="application/pdf,image/*" className="input" onChange={e => setNewHotelRegDoc(e.target.files?.[0] || null)} />
            </div>
          </div>

          <textarea required placeholder="Description of your property" className="input" rows={3} value={newHotelDesc} onChange={e => setNewHotelDesc(e.target.value)} />

          {allPurposes.length > 0 && (
            <div>
              <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: "bold" }}>Stay Purposes (e.g., Couple Friendly)</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "0.5rem" }}>
                {allPurposes.map((p: any) => (
                  <label key={p.id} style={{ 
                    display: "inline-flex", 
                    alignItems: "center", 
                    gap: "0.5rem", 
                    padding: "0.5rem 1rem", 
                    borderRadius: "100px", 
                    fontSize: "0.85rem", 
                    fontWeight: 600,
                    cursor: "pointer", 
                    border: `2px solid ${selectedPurposes.includes(p.id) ? "var(--primary)" : "var(--border)"}`,
                    backgroundColor: selectedPurposes.includes(p.id) ? "rgba(var(--primary-rgb, 59, 130, 246), 0.1)" : "transparent",
                    color: selectedPurposes.includes(p.id) ? "var(--primary)" : "var(--secondary-foreground)",
                    transition: "all 0.2s ease"
                  }}>
                    <input
                      type="checkbox"
                      style={{ display: "none" }}
                      checked={selectedPurposes.includes(p.id)}
                      onChange={(e) => {
                        if (e.target.checked) setSelectedPurposes([...selectedPurposes, p.id]);
                        else setSelectedPurposes(selectedPurposes.filter((id: string) => id !== p.id));
                      }}
                    />
                    {selectedPurposes.includes(p.id) ? "✓" : "+"} {p.name}
                  </label>
                ))}
              </div>
            </div>
          )}

          {amenities.hotelAmenities && amenities.hotelAmenities.length > 0 && (
            <div>
              <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: "bold" }}>Hotel Amenities</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "0.5rem" }}>
                {amenities.hotelAmenities.map((a: any) => (
                  <label key={a.id} style={{ 
                    display: "inline-flex", 
                    alignItems: "center", 
                    gap: "0.5rem", 
                    padding: "0.5rem 1rem", 
                    borderRadius: "100px", 
                    fontSize: "0.85rem", 
                    fontWeight: 600,
                    cursor: "pointer", 
                    border: `2px solid ${selectedHotelAmenities.includes(a.id) ? "var(--primary)" : "var(--border)"}`,
                    backgroundColor: selectedHotelAmenities.includes(a.id) ? "rgba(var(--primary-rgb, 59, 130, 246), 0.1)" : "transparent",
                    color: selectedHotelAmenities.includes(a.id) ? "var(--primary)" : "var(--secondary-foreground)",
                    transition: "all 0.2s ease"
                  }}>
                    <input
                      type="checkbox"
                      style={{ display: "none" }}
                      checked={selectedHotelAmenities.includes(a.id)}
                      onChange={(e) => {
                        if (e.target.checked) setSelectedHotelAmenities([...selectedHotelAmenities, a.id]);
                        else setSelectedHotelAmenities(selectedHotelAmenities.filter((id: string) => id !== a.id));
                      }}
                    />
                    {selectedHotelAmenities.includes(a.id) ? "✓" : "+"} {a.name}
                  </label>
                ))}
              </div>
            </div>
          )}

          <button type="submit" className="btn btn-primary" style={{ alignSelf: "flex-start" }}>Create My Hotel</button>
        </form>
      </div>
    );
  }

  if (hasSuspended) {
    return (
      <div className="card animate-fade-in" style={{ 
        textAlign: "center", 
        padding: "4rem 2rem", 
        backgroundColor: "#fff7ed", 
        border: "1px solid #ffedd5", 
        borderRadius: "var(--radius)" 
      }}>
        <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>⚠️</div>
        <h2 style={{ color: "#9a3412" }}>New Listings Blocked</h2>
        <p style={{ color: "#c2410c", maxWidth: "450px", margin: "0 auto" }}>
          Your account has a suspended property. You cannot create new listings until your existing property is reviewed and the suspension is resolved.
        </p>
      </div>
    );
  }

  // VENDOR ALREADY HAS A HOTEL
  const activeHotel = activeHotels[0];
  return (
    <>
      <div className="card" style={{ borderLeft: "4px solid var(--primary)" }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: (hasMounted && isMobile) ? "stretch" : "flex-start",
          gap: "1.5rem",
          flexDirection: (hasMounted && isMobile) ? "column" : "row"
        }}>
          {isEditingProperty ? (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "1rem" }}>
              <input className="input" value={newHotelName} onChange={e => setNewHotelName(e.target.value)} placeholder="Property Name" />
              <div style={{ display: "grid", gridTemplateColumns: (hasMounted && isMobile) ? "1fr" : "1fr 1fr", gap: "1rem" }}>
                <input className="input" value={newHotelCountry || ""} disabled placeholder="Country" style={{ cursor: "not-allowed", opacity: 0.7 }} />
                <input className="input" value={newHotelDistrict || ""} disabled placeholder="District/State" style={{ cursor: "not-allowed", opacity: 0.7 }} />
                <input className="input" value={newHotelCity || ""} disabled placeholder="City" style={{ cursor: "not-allowed", opacity: 0.7 }} />
                <input className="input" value={newHotelStreet} onChange={e => setNewHotelStreet(e.target.value)} placeholder="Street Address" />
              </div>
              <textarea className="input" value={newHotelDesc} onChange={e => setNewHotelDesc(e.target.value)} placeholder="Description" rows={3}></textarea>
              <textarea
                className="input"
                value={newHotelMapLink}
                onChange={e => setNewHotelMapLink(e.target.value)}
                placeholder="Google Maps Embed Code / Iframe (Optional)"
                rows={1}
              ></textarea>

              {allPurposes.length > 0 && (
                <div style={{ marginTop: "1rem" }}>
                  <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: "bold" }}>Update Stay Purposes</label>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "0.5rem" }}>
                    {allPurposes.map((p: any) => (
                      <label key={p.id} style={{ 
                        display: "inline-flex", 
                        alignItems: "center", 
                        gap: "0.5rem", 
                        padding: "0.5rem 1rem", 
                        borderRadius: "100px", 
                        fontSize: "0.85rem", 
                        fontWeight: 600,
                        cursor: "pointer", 
                        border: `2px solid ${selectedPurposes.includes(p.id) ? "var(--primary)" : "var(--border)"}`,
                        backgroundColor: selectedPurposes.includes(p.id) ? "rgba(var(--primary-rgb, 59, 130, 246), 0.1)" : "transparent",
                        color: selectedPurposes.includes(p.id) ? "var(--primary)" : "var(--secondary-foreground)",
                        transition: "all 0.2s ease"
                      }}>
                        <input
                          type="checkbox"
                          style={{ display: "none" }}
                          checked={selectedPurposes.includes(p.id)}
                          onChange={(e) => {
                            if (e.target.checked) setSelectedPurposes([...selectedPurposes, p.id]);
                            else setSelectedPurposes(selectedPurposes.filter((id: string) => id !== p.id));
                          }}
                        />
                        {selectedPurposes.includes(p.id) ? "✓" : "+"} {p.name}
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {amenities.hotelAmenities && amenities.hotelAmenities.length > 0 && (
                <div style={{ marginTop: "1rem" }}>
                  <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: "bold" }}>Update Hotel Amenities</label>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "0.5rem" }}>
                    {amenities.hotelAmenities.map((a: any) => (
                      <label key={a.id} style={{ 
                        display: "inline-flex", 
                        alignItems: "center", 
                        gap: "0.5rem", 
                        padding: "0.5rem 1rem", 
                        borderRadius: "100px", 
                        fontSize: "0.85rem", 
                        fontWeight: 600,
                        cursor: "pointer", 
                        border: `2px solid ${selectedHotelAmenities.includes(a.id) ? "var(--primary)" : "var(--border)"}`,
                        backgroundColor: selectedHotelAmenities.includes(a.id) ? "rgba(var(--primary-rgb, 59, 130, 246), 0.1)" : "transparent",
                        color: selectedHotelAmenities.includes(a.id) ? "var(--primary)" : "var(--secondary-foreground)",
                        transition: "all 0.2s ease"
                      }}>
                        <input
                          type="checkbox"
                          style={{ display: "none" }}
                          checked={selectedHotelAmenities.includes(a.id)}
                          onChange={(e) => {
                            if (e.target.checked) setSelectedHotelAmenities([...selectedHotelAmenities, a.id]);
                            else setSelectedHotelAmenities(selectedHotelAmenities.filter((id: string) => id !== a.id));
                          }}
                        />
                        {selectedHotelAmenities.includes(a.id) ? "✓" : "+"} {a.name}
                      </label>
                    ))}
                  </div>
                </div>
              )}
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button className="btn btn-primary" onClick={handleUpdateProperty}>Save Changes</button>
                <button className="btn btn-outline" onClick={() => setIsEditingProperty(false)}>Cancel</button>
              </div>
            </div>
          ) : (
            <>
              <div>
                <h2 style={{ margin: "0 0 0.25rem 0" }}>{activeHotel.name}</h2>
                <p style={{ margin: 0, color: "var(--secondary-foreground)" }}>📍 {activeHotel.street ? `${activeHotel.street}, ` : ''}{activeHotel.city}, {activeHotel.district ? `${activeHotel.district}, ` : ''}{activeHotel.country}</p>
                <p style={{
                  marginTop: "1rem",
                  textAlign: (hasMounted && isMobile) ? "justify" : "left",
                  hyphens: (hasMounted && isMobile) ? "auto" : "none"
                }}>
                  {activeHotel.description}
                </p>
              </div>
              <div style={{
                display: "flex",
                gap: "0.75rem",
                flexDirection: (hasMounted && isMobile) ? "row" : "column",
                alignItems: (hasMounted && isMobile) ? "center" : "flex-end",
                width: (hasMounted && isMobile) ? "100%" : "auto",
                marginTop: (hasMounted && isMobile) ? "1rem" : "0"
              }}>
                <button onClick={startEditProperty} className="btn btn-outline" style={{ padding: "0.5rem 1rem", fontSize: "0.875rem", flex: (hasMounted && isMobile) ? 1 : "unset" }}>Edit Hotel</button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Hotel Gallery Section */}
      <div className="card" style={{ marginTop: "1rem", marginBottom: "1rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
          <h2 style={{ fontSize: "1.5rem", margin: 0 }}>Hotel Gallery</h2>
          <div>
            <input
              type="file"
              id="galleryUpload"
              accept="image/*"
              multiple
              style={{ display: "none" }}
              onChange={handleGalleryImageUpload}
              disabled={uploadingGallery}
            />
            <label htmlFor="galleryUpload" className="btn btn-outline" style={{ cursor: "pointer", margin: 0 }}>
              {uploadingGallery ? "..." : "+ Add Photo"}
            </label>
          </div>
        </div>

        {activeHotel.images && activeHotel.images.length > 0 ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: "1rem" }}>
            {activeHotel.images.map((img: any) => (
              <div key={img.id} style={{ position: "relative", height: "120px", borderRadius: "8px", overflow: "hidden", border: "1px solid var(--border)" }}>
                <img src={img.imageUrl} alt="Gallery" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                <button
                  onClick={() => handleDeleteGalleryImage(img.id)}
                  style={{
                    position: "absolute", top: "4px", right: "4px",
                    background: "rgba(0,0,0,0.6)", color: "white",
                    border: "none", borderRadius: "50%",
                    width: "24px", height: "24px",
                    cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: "0.75rem"
                  }}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: "1.5rem", color: "var(--secondary-foreground)", border: "1px dashed var(--border)", borderRadius: "var(--radius)" }}>
            No photos added yet. Enhance your listing by uploading gallery pictures!
          </div>
        )}
      </div>

      <div className="card">
        <h2>Rooms ({activeHotel.rooms?.length || 0})</h2>

        {activeHotel.rooms && activeHotel.rooms.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "1.5rem", marginBottom: "2rem" }}>
            {activeHotel.rooms.map((room: any) => (
              <div key={room.id} className="compact-list-item">
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                    <h4 style={{ margin: 0, fontSize: "1rem" }}>{room.title} <span style={{ fontSize: "0.7rem", fontWeight: "normal", padding: "0.1rem 0.35rem", background: "var(--secondary)", borderRadius: "var(--radius)" }}>{room.category}</span></h4>
                    <span
                      onClick={() => handleToggleRoomVisibility(room.id, room.isVisible !== false)}
                      style={{
                        fontSize: "0.6rem",
                        padding: "0.15rem 0.4rem",
                        borderRadius: "100px",
                        fontWeight: "bold",
                        backgroundColor: room.isVisible !== false ? "rgba(34, 197, 94, 0.1)" : "rgba(239, 68, 68, 0.1)",
                        color: room.isVisible !== false ? "var(--success)" : "var(--destructive)",
                        border: `1px solid ${room.isVisible !== false ? "var(--success)" : "var(--destructive)"}`,
                        cursor: "pointer",
                        whiteSpace: "nowrap"
                      }}
                      title="Toggle Visibility"
                    >
                      {room.isVisible !== false ? "👁️ Visible" : "🙈 Hidden"}
                    </span>
                  </div>
                  {room.pricing && (
                    <p style={{ margin: 0, fontSize: "0.875rem", color: "var(--secondary-foreground)" }}>
                      3h: ${room.pricing.price3hr} | 6h: ${room.pricing.price6hr} | 12h: ${room.pricing.price12hr} | 24h: ${room.pricing.price24hr}
                    </p>
                  )}
                  {room.images && room.images.length > 0 && (
                    <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem" }}>
                      {room.images.map((img: any) => (
                        <div key={img.id} style={{ width: "40px", height: "40px", borderRadius: "var(--radius)", background: `url(${img.imageUrl}) center/cover no-repeat` }} />
                      ))}
                    </div>
                  )}
                </div>
                <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                  <label className="btn btn-outline" style={{ padding: "0.25rem 0.75rem", fontSize: "0.875rem", cursor: "pointer", margin: 0 }}>
                    + Photo
                    <input
                      type="file"
                      style={{ display: "none" }}
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;

                        const formData = new FormData();
                        formData.append("file", file);
                        formData.append("roomId", room.id);

                        try {
                          const res = await fetch("/api/vendor/rooms/images", {
                            method: "POST",
                            body: formData
                          });
                          if (res.ok) {
                            fetchHotels(); // refresh to show image
                          } else {
                            alert("Upload failed");
                          }
                        } catch (err) { console.error(err) }
                      }}
                    />
                  </label>
                  <button onClick={() => handleEditRoom(room)} className="btn btn-outline" style={{ padding: "0.35rem 0.75rem", fontSize: "0.75rem" }}>Edit</button>
                  <button onClick={() => handleDeleteRoom(room.id)} className="btn btn-outline" style={{ padding: "0.35rem 0.75rem", fontSize: "0.75rem", color: "var(--destructive)", borderColor: "var(--destructive)" }}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="premium-form-card">
          <h2 style={{ marginBottom: "1.5rem", fontSize: "1.5rem" }}>{isEditingRoomId ? "Edit Room Details" : "Add a New Room"}</h2>

          <form onSubmit={isEditingRoomId ? handleUpdateRoom : (e) => handleAddRoom(e, activeHotel.id)} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>

            {/* Section: Basic Info */}
            <div className="form-section">
              <h3>Basics & Description</h3>
              <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                <div style={{ flex: "2 1 300px" }}>
                  <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: 600 }}>Room Title</label>
                  <input required type="text" placeholder="e.g. Deluxe Suite with City View" className="input" value={roomTitle} onChange={e => setRoomTitle(e.target.value)} />
                </div>
                <div style={{ flex: "1 1 150px" }}>
                  <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: 600 }}>Category</label>
                  <select className="input" value={roomCategory} onChange={e => setRoomCategory(e.target.value)}>
                    <option value="STANDARD">Standard Room</option>
                    <option value="ECONOMIC">Economic Room</option>
                    <option value="PREMIUM">Premium Suite</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: 600 }}>Room Description</label>
                <textarea required placeholder="Describe the room, beds, WiFi, AC..." className="input" rows={3} value={roomDesc} onChange={e => setRoomDesc(e.target.value)} />
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.5rem", backgroundColor: "var(--secondary)", borderRadius: "var(--radius)" }}>
                <input
                  type="checkbox"
                  id="roomVisibilityCheckbox"
                  checked={roomIsVisible}
                  onChange={e => setRoomIsVisible(e.target.checked)}
                  style={{ width: "20px", height: "20px", cursor: "pointer" }}
                />
                <label htmlFor="roomVisibilityCheckbox" style={{ fontSize: "0.9rem", fontWeight: "600", cursor: "pointer" }}>
                  Publish Room (Visible to guests)
                </label>
              </div>
            </div>

            {/* Section: Amenities */}
            {amenities.roomAmenities && amenities.roomAmenities.length > 0 && (
              <div className="form-section">
                <h3>Room Amenities</h3>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "0.5rem" }}>
                  {amenities.roomAmenities.map((a: any) => (
                    <label key={a.id} style={{ 
                      display: "inline-flex", 
                      alignItems: "center", 
                      gap: "0.5rem", 
                      padding: "0.5rem 1rem", 
                      borderRadius: "100px", 
                      fontSize: "0.85rem", 
                      fontWeight: 600,
                      cursor: "pointer", 
                      border: `2px solid ${selectedRoomAmenities.includes(a.id) ? "var(--primary)" : "var(--border)"}`,
                      backgroundColor: selectedRoomAmenities.includes(a.id) ? "rgba(var(--primary-rgb, 59, 130, 246), 0.1)" : "transparent",
                      color: selectedRoomAmenities.includes(a.id) ? "var(--primary)" : "var(--secondary-foreground)",
                      transition: "all 0.2s ease"
                    }}>
                      <input
                        type="checkbox"
                        style={{ display: "none" }}
                        checked={selectedRoomAmenities.includes(a.id)}
                        onChange={(e) => {
                          if (e.target.checked) setSelectedRoomAmenities([...selectedRoomAmenities, a.id]);
                          else setSelectedRoomAmenities(selectedRoomAmenities.filter((id: string) => id !== a.id));
                        }}
                      />
                      {selectedRoomAmenities.includes(a.id) ? "✓" : "+"} {a.name}
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Section: Pricing */}
            <div className="form-section">
              <h3>Hourly Pricing Details</h3>
              <div className="pricing-grid">
                <div>
                  <label style={{ display: "block", marginBottom: "0.4rem", fontSize: "0.75rem", textTransform: "uppercase", opacity: 0.8 }}>3 Hours</label>
                  <div style={{ position: "relative" }}>
                    <span style={{ position: "absolute", left: "0.75rem", top: "50%", transform: "translateY(-50%)", opacity: 0.5 }}>$</span>
                    <input type="number" step="0.01" className="input" style={{ paddingLeft: "1.75rem" }} value={price3} onChange={e => setPrice3(e.target.value)} />
                  </div>
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: "0.4rem", fontSize: "0.75rem", textTransform: "uppercase", opacity: 0.8 }}>6 Hours</label>
                  <div style={{ position: "relative" }}>
                    <span style={{ position: "absolute", left: "0.75rem", top: "50%", transform: "translateY(-50%)", opacity: 0.5 }}>$</span>
                    <input type="number" step="0.01" className="input" style={{ paddingLeft: "1.75rem" }} value={price6} onChange={e => setPrice6(e.target.value)} />
                  </div>
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: "0.4rem", fontSize: "0.75rem", textTransform: "uppercase", opacity: 0.8 }}>12 Hours</label>
                  <div style={{ position: "relative" }}>
                    <span style={{ position: "absolute", left: "0.75rem", top: "50%", transform: "translateY(-50%)", opacity: 0.5 }}>$</span>
                    <input type="number" step="0.01" className="input" style={{ paddingLeft: "1.75rem" }} value={price12} onChange={e => setPrice12(e.target.value)} />
                  </div>
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: "0.4rem", fontSize: "0.75rem", textTransform: "uppercase", opacity: 0.8 }}>Full Day (24h)</label>
                  <div style={{ position: "relative" }}>
                    <span style={{ position: "absolute", left: "0.75rem", top: "50%", transform: "translateY(-50%)", opacity: 0.5 }}>$</span>
                    <input type="number" step="0.01" className="input" style={{ paddingLeft: "1.75rem" }} value={price24} onChange={e => setPrice24(e.target.value)} />
                  </div>
                </div>
              </div>
              <p style={{ fontSize: "0.75rem", opacity: 0.7, marginTop: "0.5rem" }}>
                Leave a field empty if you do not offer that stay duration.
              </p>
            </div>

            {/* Section: Dynamic Pricing */}
            <div className="form-section">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                <h3>Dynamic Pricing & Special Rates</h3>
                <button 
                  type="button" 
                  className="btn btn-outline" 
                  style={{ fontSize: "0.75rem", padding: "0.25rem 0.75rem" }}
                  onClick={() => {
                    const newRule = { 
                      id: `temp-${Date.now()}`, 
                      type: "DATE", 
                      date: new Date().toISOString().split('T')[0], 
                      dayOfWeek: 0, 
                      price3hr: price3, 
                      price6hr: price6, 
                      price12hr: price12, 
                      price24hr: price24, 
                      description: "" 
                    };
                    setDynamicPricing([...dynamicPricing, newRule]);
                  }}
                >
                  + Add Special Rate
                </button>
              </div>

              {dynamicPricing.length > 0 ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  {dynamicPricing.map((rule: any, idx: number) => (
                    <div key={rule.id || idx} style={{ padding: "1rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", backgroundColor: "var(--card)" }}>
                      <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", marginBottom: "1rem" }}>
                        <div style={{ flex: "1 1 150px" }}>
                          <label style={{ display: "block", marginBottom: "0.25rem", fontSize: "0.7rem", fontWeight: "bold" }}>Apply By</label>
                          <select 
                            className="input" 
                            style={{ padding: "0.35rem" }}
                            value={rule.type} 
                            onChange={(e) => {
                              const updated = [...dynamicPricing];
                              updated[idx].type = e.target.value;
                              setDynamicPricing(updated);
                            }}
                          >
                            <option value="DATE">Specific Date</option>
                            <option value="DAY">Recurring Day</option>
                          </select>
                        </div>

                        {rule.type === "DATE" ? (
                          <div style={{ flex: "1 1 150px" }}>
                            <label style={{ display: "block", marginBottom: "0.25rem", fontSize: "0.7rem", fontWeight: "bold" }}>Date</label>
                            <input 
                              type="date" 
                              className="input" 
                              style={{ padding: "0.35rem" }}
                              value={rule.date || ""} 
                              onChange={(e) => {
                                const updated = [...dynamicPricing];
                                updated[idx].date = e.target.value;
                                setDynamicPricing(updated);
                              }}
                            />
                          </div>
                        ) : (
                          <div style={{ flex: "1 1 150px" }}>
                            <label style={{ display: "block", marginBottom: "0.25rem", fontSize: "0.7rem", fontWeight: "bold" }}>Day of Week</label>
                            <select 
                              className="input" 
                              style={{ padding: "0.35rem" }}
                              value={rule.dayOfWeek} 
                              onChange={(e) => {
                                const updated = [...dynamicPricing];
                                updated[idx].dayOfWeek = parseInt(e.target.value);
                                setDynamicPricing(updated);
                              }}
                            >
                              <option value={0}>Sunday</option>
                              <option value={1}>Monday</option>
                              <option value={2}>Tuesday</option>
                              <option value={3}>Wednesday</option>
                              <option value={4}>Thursday</option>
                              <option value={5}>Friday</option>
                              <option value={6}>Saturday</option>
                            </select>
                          </div>
                        )}

                        <div style={{ flex: "2 1 200px" }}>
                          <label style={{ display: "block", marginBottom: "0.25rem", fontSize: "0.7rem", fontWeight: "bold" }}>Label / Description</label>
                          <input 
                            type="text" 
                            placeholder="e.g. New Year Special, Weekend Rate" 
                            className="input" 
                            style={{ padding: "0.35rem" }}
                            value={rule.description || ""} 
                            onChange={(e) => {
                              const updated = [...dynamicPricing];
                              updated[idx].description = e.target.value;
                              setDynamicPricing(updated);
                            }}
                          />
                        </div>

                        <button 
                          type="button" 
                          onClick={() => setDynamicPricing(dynamicPricing.filter((_: any, i: number) => i !== idx))}
                          style={{ alignSelf: "flex-end", padding: "0.5rem", color: "var(--destructive)", cursor: "pointer", background: "none", border: "none", fontSize: "1.2rem" }}
                          title="Remove Rule"
                        >
                          🗑️
                        </button>
                      </div>

                      <div className="pricing-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(80px, 1fr))", gap: "0.5rem" }}>
                        {["3hr", "6hr", "12hr", "24hr"].map(dur => (
                          <div key={dur}>
                            <label style={{ display: "block", marginBottom: "0.2rem", fontSize: "0.6rem", textTransform: "uppercase" }}>{dur.replace('hr', ' Hrs')}</label>
                            <div style={{ position: "relative" }}>
                              <span style={{ position: "absolute", left: "0.4rem", top: "50%", transform: "translateY(-50%)", fontSize: "0.75rem", opacity: 0.5 }}>$</span>
                              <input 
                                type="number" 
                                step="0.01" 
                                className="input" 
                                style={{ padding: "0.25rem 0.25rem 0.25rem 1rem", fontSize: "0.85rem" }}
                                value={(rule as any)[`price${dur}`] || ""} 
                                onChange={(e) => {
                                  const updated = [...dynamicPricing];
                                  (updated[idx] as any)[`price${dur}`] = e.target.value;
                                  setDynamicPricing(updated);
                                }} 
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: "center", padding: "1.5rem", border: "1px dashed var(--border)", borderRadius: "var(--radius)", opacity: 0.6 }}>
                  No special rates configured for this room yet.
                </div>
              )}
            </div>


            {/* Section: Media */}
            {!isEditingRoomId && (
              <div className="form-section">
                <h3>Room Media</h3>
                <div>
                  <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: 600 }}>Featured Room Photo (Optional)</label>
                  <input
                    type="file"
                    id="roomImageUpload"
                    accept="image/*"
                    className="input"
                    onChange={(e) => setRoomImageFile(e.target.files?.[0] || null)}
                  />
                  <p style={{ margin: "0.5rem 0 0 0", fontSize: "0.75rem", opacity: 0.7 }}>You can add more gallery photos after creating the room.</p>
                </div>
              </div>
            )}

            {/* Form Actions */}
            <div style={{ display: "flex", gap: "0.75rem", paddingTop: "1rem" }}>
              <button type="submit" className="btn btn-primary" style={{ flex: 1, padding: "1rem" }}>
                {isEditingRoomId ? "✨ Update Room Details" : "➕ Create Room"}
              </button>
              {isEditingRoomId && (
                <button type="button" className="btn btn-outline" style={{ flex: 1, padding: "1rem" }} onClick={() => {
                  setIsEditingRoomId(null);
                  clearRoomForm();
                }}>
                  Cancel Editing
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
