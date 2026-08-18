export interface IndianAddressDetail {
  formattedAddress: string;
  landmark: string;
  subdivision: string;
  district: string;
  state: string;
  pincode: string;
  lat: number;
  lng: number;
  rawOsmName?: string;
}

export interface LocationSearchResult {
  id: string;
  title: string;
  district: string;
  state: string;
  pincode: string;
  formattedAddress: string;
  lat: number;
  lng: number;
  type?: string;
}

/**
 * Format Indian Address to standard specification:
 * [Landmark/Ward], [Taluk/Zone], [District], [State] - [PIN Code]
 */
export function formatIndianAddressString(addr: {
  landmark?: string;
  subdivision?: string;
  district: string;
  state: string;
  pincode: string;
}): string {
  const parts: string[] = [];
  if (addr.landmark) parts.push(addr.landmark);
  if (addr.subdivision && addr.subdivision !== addr.landmark) parts.push(addr.subdivision);
  if (addr.district) parts.push(`${addr.district} District`);
  if (addr.state) parts.push(addr.state);
  
  const addressBody = parts.join(', ');
  return addr.pincode ? `${addressBody} - ${addr.pincode}` : addressBody;
}

/**
 * Reverse Geocode GPS coordinates to human-readable Indian Address
 * Uses OpenStreetMap Nominatim reverse API with fallback to Indian district matcher
 */
export async function reverseGeocodeIndianAddress(
  lat: number,
  lng: number
): Promise<IndianAddressDetail> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`;
    const res = await fetch(url, {
      headers: {
        'Accept-Language': 'en-US,en;q=0.9',
        'User-Agent': 'DisasterDigitalTwin-India/1.0'
      }
    });

    if (res.ok) {
      const data = await res.json();
      const a = data.address || {};

      const landmark = a.suburb || a.neighbourhood || a.village || a.road || a.amenity || 'Local Sector';
      const subdivision = a.county || a.taluk || a.tehsil || a.subdistrict || a.state_district || 'Taluk Zone';
      const district = a.state_district || a.district || a.city || a.town || 'District';
      const state = a.state || 'India';
      const pincode = a.postcode || extractPincodeFromOsm(data.display_name) || '673577';

      const formatted = formatIndianAddressString({
        landmark,
        subdivision,
        district: district.replace(/District/i, '').trim(),
        state,
        pincode
      });

      return {
        formattedAddress: formatted,
        landmark,
        subdivision,
        district: district.replace(/District/i, '').trim(),
        state,
        pincode,
        lat: Number(lat.toFixed(4)),
        lng: Number(lng.toFixed(4)),
        rawOsmName: data.display_name
      };
    }
  } catch (err) {
    console.warn('Reverse geocoding network lookup failed, using fallback:', err);
  }

  // Graceful Fallback if offline or API blocked
  return getClosestFallbackIndianLocation(lat, lng);
}

function extractPincodeFromOsm(displayName?: string): string | null {
  if (!displayName) return null;
  const match = displayName.match(/\b\d{6}\b/);
  return match ? match[0] : null;
}

/**
 * Fallback static lookup for Indian Coordinates
 */
function getClosestFallbackIndianLocation(lat: number, lng: number): IndianAddressDetail {
  // Wayanad region
  if (lat >= 11.0 && lat <= 12.2 && lng >= 75.5 && lng <= 76.8) {
    return {
      formattedAddress: 'Chooralmala Riverbank, Meppadi Panchayat, Wayanad District, Kerala - 673577',
      landmark: 'Chooralmala Riverbank',
      subdivision: 'Meppadi Panchayat, Vythiri Taluk',
      district: 'Wayanad',
      state: 'Kerala',
      pincode: '673577',
      lat: Number(lat.toFixed(4)),
      lng: Number(lng.toFixed(4))
    };
  }
  // Chennai region
  if (lat >= 12.5 && lat <= 13.5 && lng >= 79.8 && lng <= 80.5) {
    return {
      formattedAddress: 'Adyar River Basin, Saidapet Zone, Chennai District, Tamil Nadu - 600020',
      landmark: 'Adyar River Basin',
      subdivision: 'Saidapet Zone',
      district: 'Chennai',
      state: 'Tamil Nadu',
      pincode: '600020',
      lat: Number(lat.toFixed(4)),
      lng: Number(lng.toFixed(4))
    };
  }
  // Mumbai region
  if (lat >= 18.5 && lat <= 19.5 && lng >= 72.5 && lng <= 73.2) {
    return {
      formattedAddress: 'Mithi River Causeway, Kurla West Ward, Mumbai District, Maharashtra - 400013',
      landmark: 'Mithi River Causeway',
      subdivision: 'Kurla West Ward',
      district: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400013',
      lat: Number(lat.toFixed(4)),
      lng: Number(lng.toFixed(4))
    };
  }

  // General Indian Default
  return {
    formattedAddress: `Sector Marker (${lat.toFixed(3)}°N, ${lng.toFixed(3)}°E), Local Taluk, Wayanad District, Kerala - 673577`,
    landmark: 'Disaster Risk Sector',
    subdivision: 'Local Taluk Zone',
    district: 'Wayanad',
    state: 'Kerala',
    pincode: '673577',
    lat: Number(lat.toFixed(4)),
    lng: Number(lng.toFixed(4))
  };
}

/**
 * Search Indian Locations using OpenStreetMap Nominatim with India countrycode filter
 */
export async function searchIndianLocations(query: string): Promise<LocationSearchResult[]> {
  if (!query || query.trim().length < 2) return [];

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
      query + ' India'
    )}&countrycodes=in&limit=6&addressdetails=1`;

    const res = await fetch(url, {
      headers: {
        'Accept-Language': 'en-US,en;q=0.9',
        'User-Agent': 'DisasterDigitalTwin-India/1.0'
      }
    });

    if (res.ok) {
      const items = await res.json();
      return items.map((item: any, idx: number) => {
        const a = item.address || {};
        const landmark = a.suburb || a.neighbourhood || a.village || a.town || a.road || item.name;
        const district = (a.state_district || a.district || a.city || 'District').replace(/District/i, '').trim();
        const state = a.state || 'India';
        const pincode = a.postcode || extractPincodeFromOsm(item.display_name) || '600001';

        const formatted = formatIndianAddressString({
          landmark,
          subdivision: a.county || a.taluk || district,
          district,
          state,
          pincode
        });

        return {
          id: `search-res-${idx}-${Date.now()}`,
          title: item.display_name.split(',')[0] || query,
          district,
          state,
          pincode,
          formattedAddress: formatted,
          lat: parseFloat(item.lat),
          lng: parseFloat(item.lon),
          type: item.type
        };
      });
    }
  } catch (err) {
    console.warn('Geocoding search failed:', err);
  }

  return [];
}

/**
 * Get current user GPS location via browser navigator.geolocation
 */
export function getCurrentBrowserLocation(): Promise<IndianAddressDetail> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(getClosestFallbackIndianLocation(11.6103, 76.0827));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const detail = await reverseGeocodeIndianAddress(pos.coords.latitude, pos.coords.longitude);
        resolve(detail);
      },
      (err) => {
        console.warn('Browser geolocation access denied or error:', err.message);
        // Fallback to default Wayanad Indian Disaster Sector
        resolve(getClosestFallbackIndianLocation(11.6103, 76.0827));
      },
      { timeout: 8000, enableHighAccuracy: true }
    );
  });
}
