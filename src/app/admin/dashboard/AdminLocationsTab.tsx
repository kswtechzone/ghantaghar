import React from "react";

export default function AdminLocationsTab({
  locations,
  selectedCountry,
  setSelectedCountry,
  selectedDistrict,
  setSelectedDistrict,
  newCountry,
  setNewCountry,
  newDistrict,
  setNewDistrict,
  newCity,
  setNewCity,
  handleCreateLocation,
  handleDeleteLocation
}: {
  locations: any[];
  selectedCountry: string;
  setSelectedCountry: (id: string) => void;
  selectedDistrict: string;
  setSelectedDistrict: (id: string) => void;
  newCountry: string;
  setNewCountry: (name: string) => void;
  newDistrict: string;
  setNewDistrict: (name: string) => void;
  newCity: string;
  setNewCity: (name: string) => void;
  handleCreateLocation: (type: string, payload: any, resetCb: () => void) => void;
  handleDeleteLocation: (type: string, id: string) => void;
}) {
  const currentCountryObj = locations.find(c => c.id === selectedCountry);
  const currentDistrictObj = currentCountryObj?.districts?.find((d: any) => d.id === selectedDistrict);

  return (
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
  );
}
