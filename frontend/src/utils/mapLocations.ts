export interface MapPinData {
  lat: number;
  lng: number;
  address: string;
  googleMapsUrl: string;
}

const LOCATION_COORDS: Record<string, { lat: number; lng: number; address: string }> = {
  'NYU Tisch': { lat: 40.7295, lng: -73.9965, address: '721 Broadway, New York, NY' },
  'SoHo, New York': { lat: 40.7233, lng: -74.003, address: 'Spring St & Mercer St, NYC' },
  'Austin, TX': { lat: 30.2672, lng: -97.7431, address: 'South Congress Ave, Austin, TX' },
  UCLA: { lat: 34.0689, lng: -118.4452, address: 'Westwood Plaza, Los Angeles, CA' },
  'San Francisco, CA': { lat: 37.7749, lng: -122.4194, address: 'Mission Dolores, San Francisco, CA' },
  'Columbia University': { lat: 40.8075, lng: -73.9626, address: 'Morningside Heights, New York, NY' },
  'San Diego, CA': { lat: 32.7157, lng: -117.1611, address: 'La Jolla Cove, San Diego, CA' },
  'UC Berkeley': { lat: 37.8719, lng: -122.2585, address: 'Telegraph Ave, Berkeley, CA' },
  'Brooklyn, NY': { lat: 40.7128, lng: -73.9571, address: 'Williamsburg, Brooklyn, NY' },
  USC: { lat: 34.0224, lng: -118.2851, address: 'University Park, Los Angeles, CA' },
  'Chicago, IL': { lat: 41.8947, lng: -87.6244, address: 'West Loop, Chicago, IL' },
  UCSB: { lat: 34.414, lng: -119.8489, address: 'Isla Vista, Santa Barbara, CA' },
  'Miami, FL': { lat: 25.7907, lng: -80.13, address: 'Wynwood Arts District, Miami, FL' },
  'Boston, MA': { lat: 42.3601, lng: -71.0589, address: 'Back Bay, Boston, MA' },
  'Seattle, WA': { lat: 47.6205, lng: -122.3493, address: 'Capitol Hill, Seattle, WA' },
  'Stanford University': { lat: 37.4275, lng: -122.1697, address: 'Palm Dr, Stanford, CA' },
  'Portland, OR': { lat: 45.5152, lng: -122.6784, address: 'Pearl District, Portland, OR' },
  'Georgetown University': { lat: 38.9076, lng: -77.0723, address: 'M St NW, Washington, DC' },
  'Atlanta, GA': { lat: 33.7756, lng: -84.3963, address: 'Inman Park, Atlanta, GA' },
  'Montreal, QC': { lat: 45.5017, lng: -73.5673, address: 'Mile End, Montreal, QC' },
  'Parsons School of Design': { lat: 40.7353, lng: -73.9946, address: '66 Fifth Ave, New York, NY' },
  'Boulder, CO': { lat: 40.015, lng: -105.2705, address: 'Pearl St Mall, Boulder, CO' },
  'Los Angeles, CA': { lat: 34.0522, lng: -118.2437, address: 'Silver Lake, Los Angeles, CA' },
  'RISD / Providence': { lat: 41.8262, lng: -71.4079, address: 'College Hill, Providence, RI' },
  'Washington, DC': { lat: 38.9072, lng: -77.0369, address: 'Dupont Circle, Washington, DC' },
  'MIT / Cambridge': { lat: 42.3601, lng: -71.0942, address: 'Kendall Square, Cambridge, MA' },
  'University of Washington': { lat: 47.6553, lng: -122.3035, address: 'U-District, Seattle, WA' },
  'UT Austin': { lat: 30.2849, lng: -97.7341, address: 'Guadalupe St, Austin, TX' },
};

export function getMapPinForLocation(location: string): MapPinData {
  const match = LOCATION_COORDS[location] ?? {
    lat: 40.7306,
    lng: -73.9866,
    address: `${location} Center`,
  };
  const q = encodeURIComponent(`${match.lat},${match.lng} (${location})`);
  return {
    lat: match.lat,
    lng: match.lng,
    address: match.address,
    googleMapsUrl: `https://maps.google.com/?q=${q}`,
  };
}
