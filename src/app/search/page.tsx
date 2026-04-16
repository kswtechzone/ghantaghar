"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function SidebarContent({ 
  sort, setSort, 
  purposeId, setPurposeId, 
  availablePurposes,
  selectedCountry, setSelectedCountry,
  availableCountries,
  selectedDistrict, setSelectedDistrict,
  availableDistricts,
  minRating, setMinRating,
  availableAmenities,
  selectedAmenities,
  toggleAmenity,
  isMobile = false,
  onClearAll
}: any) {
  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <h3 style={{ margin: 0 }}>Filters & Sort</h3>
        <button 
          onClick={onClearAll} 
          className="btn btn-outline" 
          style={{ padding: "0.25rem 0.5rem", fontSize: "0.75rem", color: "var(--primary)", borderColor: "var(--primary)" }}
        >
          Clear All
        </button>
      </div>
      
      <div style={{ marginBottom: "2rem" }}>
        <label className="label">Sort By</label>
        <select className="input" value={sort} onChange={e => setSort(e.target.value)}>
          <option value="recent">Trending / Recent</option>
          <option value="rating">Top Rated</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
      </div>

      <div style={{ marginBottom: "2rem" }}>
        <label className="label">Stay Purpose</label>
        <select className="input" value={purposeId} onChange={e => setPurposeId(e.target.value)}>
          <option value="">Any Purpose</option>
          {availablePurposes.map((p: any) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      <div style={{ marginBottom: "2rem" }}>
        <label className="label">Country</label>
        <select className="input" value={selectedCountry} onChange={e => { setSelectedCountry(e.target.value); setSelectedDistrict(""); }}>
          <option value="">Any Country</option>
          {availableCountries.map((c: any) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {selectedCountry && availableDistricts.length > 0 && (
        <div style={{ marginBottom: "2rem" }}>
          <label className="label">District / State</label>
          <select className="input" value={selectedDistrict} onChange={e => setSelectedDistrict(e.target.value)}>
            <option value="">Any District</option>
            {availableDistricts.map((d: any) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
      )}

      <div style={{ marginBottom: "2rem" }}>
        <label className="label">Minimum Rating</label>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          {[4.5, 4, 3, 0].map(rating => (
            <button 
              key={rating}
              onClick={() => setMinRating(rating)}
              className={minRating === rating ? "btn btn-primary" : "btn btn-outline"}
              style={{ justifyContent: "flex-start", padding: "0.5rem 1rem", fontSize: "0.875rem" }}
            >
              {rating === 0 ? "Any Rating" : `⭐ ${rating}+ Stars`}
            </button>
          ))}
        </div>
      </div>

      {!isMobile && (
        <div>
          <label className="label">Amenities</label>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", maxHeight: "300px", overflowY: "auto", paddingRight: "0.5rem" }}>
            {availableAmenities.map((am: any) => (
              <label key={am.id} style={{ display: "flex", alignItems: "center", gap: "0.75rem", cursor: "pointer", fontSize: "0.9rem" }}>
                <input 
                  type="checkbox" 
                  checked={selectedAmenities.includes(am.id)}
                  onChange={() => toggleAmenity(am.id)}
                  style={{ width: "18px", height: "18px", accentColor: "var(--primary)" }}
                />
                {am.name}
              </label>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function SearchContent() {
  const searchParams = useSearchParams();
  const initialLocation = searchParams.get("location") || "";
  const initialCountry = searchParams.get("country") || "";
  const initialDistrict = searchParams.get("district") || "";
  
  const checkInDate = searchParams.get("checkin") || "";
  const checkInTime = searchParams.get("checkinTime") || "";
  const initialCheckout = searchParams.get("checkout") || "";
  const initialDuration = searchParams.get("duration") || "3hr";
  const initialPurposeId = searchParams.get("purposeId") || "";
  
  const [hotels, setHotels] = useState<any[]>([]);
  const [availableAmenities, setAvailableAmenities] = useState<any[]>([]);
  const [availablePurposes, setAvailablePurposes] = useState<any[]>([]);
  const [availableCountries, setAvailableCountries] = useState<string[]>([]);
  const [availableDistricts, setAvailableDistricts] = useState<string[]>([]);
  
  const [location, setLocation] = useState(initialLocation);
  const [selectedCountry, setSelectedCountry] = useState(initialCountry);
  const [selectedDistrict, setSelectedDistrict] = useState(initialDistrict);
  const [purposeId, setPurposeId] = useState(initialPurposeId);
  const [sort, setSort] = useState("recent");
  const [minRating, setMinRating] = useState(0);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const handleClearFilters = () => {
    setSort("recent");
    setPurposeId("");
    setSelectedCountry("");
    setSelectedDistrict("");
    setMinRating(0);
    setSelectedAmenities([]);
  };

  const fetchHotels = async (searchLoc?: string) => {
    setLoading(true);
    let url = "/api/hotels";
    const params = new URLSearchParams();
    if (searchLoc) params.set("location", searchLoc);
    if (selectedCountry) params.set("country", selectedCountry);
    if (selectedDistrict) params.set("district", selectedDistrict);
    if (checkInDate) params.set("checkin", checkInDate);
    if (initialDuration) params.set("duration", initialDuration);
    if (purposeId) params.set("purposeId", purposeId);
    
    // Sort & New Filters
    if (sort) params.set("sort", sort);
    if (minRating > 0) params.set("minRating", minRating.toString());
    if (selectedAmenities.length > 0) params.set("amenities", selectedAmenities.join(","));
    
    if (params.toString()) {
      url += `?${params.toString()}`;
    }
    
    try {
      const res = await fetch(url);
      const data = await res.json();
      if(Array.isArray(data)) setHotels(data);
    } catch(e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchHotels(initialLocation);
    // Fetch user favorites
    fetch("/api/user/favorites")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setFavorites(data);
      }).catch(err => console.error(err));
    
    // Fetch available amenities
    fetch("/api/amenities")
      .then(res => res.json())
      .then(data => {
        if (data.hotelAmenities) setAvailableAmenities(data.hotelAmenities);
      }).catch(err => console.error(err));

    // Fetch stay purposes
    fetch("/api/stay-purposes")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setAvailablePurposes(data);
      }).catch(err => console.error(err));

    // Fetch countries
    fetch("/api/countries")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setAvailableCountries(data);
      }).catch(err => console.error(err));

    // Auto-apply detected country if none selected
    if (!initialCountry) {
      fetch("/api/geo")
        .then(res => res.json())
        .then(data => {
          if (data.country_code) {
            // We need the country NAME for the filter, not the code
            // But for now our LocationCountry typically uses names like "Nepal" or "USA"
            // If the code is 'NP', we ideally map it.
            const codeToName: Record<string, string> = {
              "NP": "Nepal",
              "US": "USA",
              "IN": "India",
              "AE": "UAE"
            };
            const detectedName = codeToName[data.country_code.toUpperCase()];
            if (detectedName) {
              setSelectedCountry(detectedName);
            }
          }
        }).catch(err => console.error(err));
    }
  }, [initialLocation, checkInDate, initialPurposeId, initialDuration, initialCountry]);

  // Fetch districts when country changes
  useEffect(() => {
    if (selectedCountry) {
      fetch(`/api/districts?country=${selectedCountry}`)
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) setAvailableDistricts(data);
        }).catch(err => console.error(err));
    } else {
      setAvailableDistricts([]);
      setSelectedDistrict("");
    }
  }, [selectedCountry]);

  // Refetch when filters/sort change
  useEffect(() => {
    fetchHotels(location);
  }, [sort, minRating, selectedAmenities, purposeId, selectedCountry, selectedDistrict]);

  const toggleAmenity = (id: string) => {
    setSelectedAmenities(prev => 
      prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]
    );
  };

  // Sync with localStorage so that HeroSearch on Home also has the latest search info
  useEffect(() => {
    const saved = localStorage.getItem("last_search_params");
    let currentParams: any = {};
    if (saved) {
      try { currentParams = JSON.parse(saved); } catch(e) {}
    }
    localStorage.setItem("last_search_params", JSON.stringify({
      ...currentParams,
      location,
      checkin: checkInDate,
      checkinTime: checkInTime,
      checkout: initialCheckout,
      duration: initialDuration,
      purposeId
    }));
  }, [location, checkInDate, checkInTime, initialCheckout, purposeId, initialDuration]);

  const toggleFavorite = async (e: React.MouseEvent, hotelId: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    const isFav = favorites.includes(hotelId);
    setFavorites(prev => isFav ? prev.filter(id => id !== hotelId) : [...prev, hotelId]);

    try {
      if (isFav) {
        await fetch(`/api/user/favorites?hotelId=${hotelId}`, { method: "DELETE" });
      } else {
        await fetch("/api/user/favorites", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ hotelId })
        });
      }
    } catch(err) {
      console.error("Failed to toggle favorite", err);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchHotels(location);
  }

  return (
    <div className="container animate-fade-in" style={{ padding: "3rem 1rem" }}>
      <div style={{ padding: "2rem", backgroundColor: "var(--card)", borderRadius: "var(--radius)", marginBottom: "3rem", border: "1px solid var(--border)"}}>
        <form onSubmit={handleSearch} style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
          <input 
            type="text" 
            className="input" 
            placeholder="Where do you want to go?" 
            value={location}
            onChange={e => setLocation(e.target.value)}
            style={{ flex: 1, minWidth: "250px" }}
          />
          <button type="submit" className="btn btn-primary">Search Rooms</button>
        </form>
      </div>

      <div className="search-page-layout">
        
        {/* Sidebar Filters */}
        <aside className={`card desktop-only-sidebar`} style={{ position: "sticky", top: "2rem" }}>
          <SidebarContent 
            sort={sort} setSort={setSort}
            purposeId={purposeId} setPurposeId={setPurposeId}
            availablePurposes={availablePurposes}
            selectedCountry={selectedCountry} setSelectedCountry={setSelectedCountry}
            availableCountries={availableCountries}
            selectedDistrict={selectedDistrict} setSelectedDistrict={setSelectedDistrict}
            availableDistricts={availableDistricts}
            minRating={minRating} setMinRating={setMinRating}
            availableAmenities={availableAmenities}
            selectedAmenities={selectedAmenities}
            toggleAmenity={toggleAmenity}
            isMobile={false}
            onClearAll={handleClearFilters}
          />
        </aside>

        {/* Mobile Filter Drawer */}
        <div className={`mobile-filter-drawer ${showMobileFilters ? "active" : ""}`}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
            <h2 style={{ margin: 0 }}>Filter Results</h2>
            <button onClick={() => setShowMobileFilters(false)} className="btn btn-outline" style={{ padding: "0.5rem" }}>✕ Close</button>
          </div>
          <SidebarContent 
            sort={sort} setSort={setSort}
            purposeId={purposeId} setPurposeId={setPurposeId}
            availablePurposes={availablePurposes}
            selectedCountry={selectedCountry} setSelectedCountry={setSelectedCountry}
            availableCountries={availableCountries}
            selectedDistrict={selectedDistrict} setSelectedDistrict={setSelectedDistrict}
            availableDistricts={availableDistricts}
            minRating={minRating} setMinRating={setMinRating}
            availableAmenities={availableAmenities}
            selectedAmenities={selectedAmenities}
            toggleAmenity={toggleAmenity}
            isMobile={true}
            onClearAll={handleClearFilters}
          />
          <button onClick={() => setShowMobileFilters(false)} className="btn btn-primary" style={{ marginTop: "2rem", width: "100%", padding: "1rem" }}>Apply Filters</button>
        </div>

        {/* Results Area */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", flexWrap: "wrap", gap: "1rem" }}>
            <h2 style={{ margin: 0 }}>Available Hotels</h2>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <button onClick={() => setShowMobileFilters(true)} className="filter-pill-btn">
                    <span>🔍</span> Filter
                </button>
                <span style={{ color: "var(--secondary-foreground)", fontSize: "0.875rem" }}>
                {hotels.length} {hotels.length === 1 ? 'property' : 'properties'} found
                </span>
            </div>
          </div>

          {loading ? (
            <div style={{ padding: "4rem", textAlign: "center" }}>
              <p>Loading the best stays for you...</p>
            </div>
          ) : (
            <div className="search-results-grid">
              {hotels.length === 0 ? (
                <div style={{ gridColumn: "1/-1", padding: "4rem", textAlign: "center", backgroundColor: "var(--secondary-alpha)", borderRadius: "var(--radius)" }}>
                  <h3 style={{ margin: "0 0 1rem 0" }}>No properties match your criteria</h3>
                  <p style={{ color: "var(--secondary-foreground)" }}>Try adjusting your filters or searching in a different area.</p>
                  <button onClick={() => { setMinRating(0); setSelectedAmenities([]); setSort("recent"); }} className="btn btn-primary" style={{ marginTop: "1rem" }}>
                    Clear All Filters
                  </button>
                </div>
              ) : (
                hotels.map(hotel => {
                  const coverImg = hotel.coverImage || hotel.images?.[0]?.imageUrl || hotel.rooms?.[0]?.images?.[0]?.imageUrl || null;
                  const isFavorite = favorites.includes(hotel.id);
                  
                  let avgRating = 0;
                  let reviewCount = 0;
                  if (hotel.reviews && hotel.reviews.length > 0) {
                    const sum = hotel.reviews.reduce((acc: number, cur: any) => acc + cur.rating, 0);
                    avgRating = Number((sum / hotel.reviews.length).toFixed(1));
                    reviewCount = hotel.reviews.length;
                  }

                  const detailUrl = `/hotel/${hotel.id}?${new URLSearchParams({
                    ...(checkInDate && { checkin: checkInDate }),
                    ...(checkInTime && { checkinTime: checkInTime }),
                    ...(initialCheckout && { checkout: initialCheckout }),
                    ...(initialDuration && { duration: initialDuration }),
                    ...(purposeId && { purposeId: purposeId })
                  }).toString()}`;

                  return (
                    <Link 
                      key={hotel.id} 
                      href={detailUrl} 
                      className="hotel-card"
                      style={{ 
                        textDecoration: "none",
                        height: "100%",
                        display: "flex",
                        flexDirection: "column"
                      }}
                    >
                        <div className="hotel-card-img-container">
                          {coverImg ? (
                            <img 
                              src={coverImg} 
                              alt={hotel.name}
                              className="hotel-card-img"
                              style={{ width: "100%", height: "100%", objectFit: "cover" }}
                            />
                          ) : (
                            <div style={{ height: "100%", background: "var(--secondary)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                              <span style={{ fontSize: "3rem", opacity: 0.5 }}>🏨</span>
                            </div>
                          )}
                          
                          <button 
                            onClick={(e) => toggleFavorite(e, hotel.id)}
                            style={{
                              position: "absolute",
                              top: "12px",
                              right: "12px",
                              background: "rgba(255,255,255,0.9)",
                              border: "none",
                              borderRadius: "50%",
                              width: "32px",
                              height: "32px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              cursor: "pointer",
                              fontSize: "1rem",
                              color: isFavorite ? "#ef4444" : "#9ca3af",
                              transition: "all 0.2s",
                              zIndex: 10,
                              boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
                            }}
                          >
                            {isFavorite ? "❤️" : "🤍"}
                          </button>
                        </div>
                        <div className="hotel-card-body">
                          <h4 style={{ margin: "0 0 0.25rem 0", fontSize: "1rem", lineHeight: "1.3" }}>{hotel.name}</h4>
                          <p style={{ margin: "0 0 0.5rem 0", color: "var(--secondary-foreground)", fontSize: "0.75rem", display: "flex", alignItems: "center", gap: "0.25rem" }}>
                            📍 {hotel.location || (hotel.city ? `${hotel.city}, ${hotel.district ? `${hotel.district}, ` : ''}${hotel.country}` : '')}
                          </p>
                          
                          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
                            {reviewCount > 0 ? (
                              <div style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                                <span style={{ backgroundColor: "var(--success)", color: "white", padding: "0.1rem 0.4rem", borderRadius: "4px", fontSize: "0.7rem", fontWeight: "bold" }}>{avgRating}</span>
                                <span style={{ color: "var(--secondary-foreground)", fontSize: "0.75rem" }}>({reviewCount} reviews)</span>
                              </div>
                            ) : (
                              <span style={{ color: "var(--secondary-foreground)", fontSize: "0.7rem" }}>New property</span>
                            )}
                          </div>
                          
                          <div style={{ marginTop: "auto", borderTop: "1px solid var(--border-alpha)", paddingTop: "0.75rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <span style={{ fontSize: "0.75rem", fontWeight: 500, color: "var(--primary)" }}>
                              {hotel.rooms?.length || 0} Room types
                            </span>
                            <div style={{ display: "flex", alignItems: "baseline", gap: "0.2rem" }}>
                              {(() => {
                                  const requestedDur = initialDuration || '3hr';
                                  const durationField = `price${requestedDur}`;
                                  const durationPrices = hotel.rooms?.map((r: any) => r.pricing?.[durationField]).filter((p: number) => p > 0) || [];
                                  
                                  if (durationPrices.length > 0) {
                                    return (
                                      <>
                                        <span style={{ fontSize: "0.75rem", color: "var(--secondary-foreground)", fontWeight: "normal" }}>From</span>
                                        <span style={{ fontSize: "1rem", fontWeight: "bold", color: "var(--foreground)" }}>${Math.min(...durationPrices)}</span>
                                        <span style={{ fontSize: "0.75rem", color: "var(--secondary-foreground)", fontWeight: "normal" }}>/ {requestedDur.replace('hr', ' hrs')}</span>
                                      </>
                                    );
                                  }

                                  // Fallback to absolute cheapest
                                  const allOffers = hotel.rooms?.flatMap((r: any) => {
                                    const p = r.pricing;
                                    return p ? [
                                      { price: p.price3hr, label: "3 hrs" },
                                      { price: p.price6hr, label: "6 hrs" },
                                      { price: p.price12hr, label: "12 hrs" },
                                      { price: p.price24hr, label: "24 hrs" }
                                    ] : [];
                                  }).filter((offer: any) => offer.price && offer.price > 0) || [];

                                  if (allOffers.length > 0) {
                                    allOffers.sort((a: any, b: any) => a.price - b.price);
                                    const best = allOffers[0];
                                    return (
                                      <>
                                        <span style={{ fontSize: "0.75rem", color: "var(--secondary-foreground)", fontWeight: "normal" }}>From</span>
                                        <span style={{ fontSize: "1rem", fontWeight: "bold", color: "var(--foreground)" }}>${best.price}</span>
                                        <span style={{ fontSize: "0.75rem", color: "var(--secondary-foreground)", fontWeight: "normal" }}>/ {best.label}</span>
                                      </>
                                    );
                                  }

                                  return <span style={{ fontSize: "0.75rem", color: "var(--secondary-foreground)" }}>Price on request</span>;
                                })()}
                            </div>
                          </div>
                        </div>
                    </Link>
                  )
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Search() {
  return (
    <Suspense fallback={<div>Loading Search...</div>}>
      <SearchContent />
    </Suspense>
  )
}
