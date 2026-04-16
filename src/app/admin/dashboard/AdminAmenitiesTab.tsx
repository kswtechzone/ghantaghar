import React from "react";

export default function AdminAmenitiesTab({
  amenities,
  newHotelAmenity,
  setNewHotelAmenity,
  newRoomAmenity,
  setNewRoomAmenity,
  handleCreateAmenity,
  handleDeleteAmenity
}: {
  amenities: any;
  newHotelAmenity: string;
  setNewHotelAmenity: (name: string) => void;
  newRoomAmenity: string;
  setNewRoomAmenity: (name: string) => void;
  handleCreateAmenity: (type: string, name: string, resetCb: () => void) => void;
  handleDeleteAmenity: (type: string, id: string) => void;
}) {
  return (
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
  );
}
