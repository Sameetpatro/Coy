import { Briefcase, CheckCircle2, ExternalLink, MapPin, Sparkles } from 'lucide-react';
import type { Profile } from '../types';
import { getMapPinForLocation } from '../utils/mapLocations';

interface ExploreDetailsCardProps {
  profile: Profile;
}

export default function ExploreDetailsCard({ profile }: ExploreDetailsCardProps) {
  const mapPin = getMapPinForLocation(profile.location);

  return (
    <aside
      className="explore-side-card explore-side-card--right ios-glass-strong"
      aria-label={`${profile.name} full profile details`}
    >
      <div className="details-scroll-area">
        {/* Header */}
        <div className="details-header">
          <div>
            <h2 className="details-name">
              {profile.name}, <span>{profile.age}</span>
            </h2>
            {profile.workPosition && (
              <div className="details-work-pill">
                <Briefcase size={13} color="#5b21b6" />
                <span>{profile.workPosition}</span>
              </div>
            )}
          </div>
        </div>

        {/* Bio */}
        <div className="details-block">
          <div className="details-label">About</div>
          <p className="details-bio">{profile.bio}</p>
        </div>

        {/* Hobbies & Choices */}
        <div className="details-block">
          <div className="details-label">
            <Sparkles size={12} color="#ff3377" />
            <span>Hobbies &amp; Vibes</span>
          </div>
          <div className="details-chip-row">
            {(profile.hobbies?.length ? profile.hobbies : profile.interests).map((item) => (
              <span key={item} className="details-chip details-chip--pink">
                {item}
              </span>
            ))}
          </div>
        </div>

        {profile.choices && profile.choices.length > 0 && (
          <div className="details-block">
            <div className="details-label">
              <CheckCircle2 size={12} color="#111118" />
              <span>Choices</span>
            </div>
            <div className="details-chip-row">
              {profile.choices.map((c) => (
                <span key={c} className="details-chip details-chip--yellow">
                  {c}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Google Maps Pin Location Card */}
        <div className="details-block">
          <div className="details-label">
            <MapPin size={12} color="#ff3377" />
            <span>Pin Location</span>
          </div>

          <a
            href={mapPin.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="gmaps-card"
            aria-label={`Open ${profile.location} on Google Maps`}
          >
            {/* Stylized Vector Street Map Canvas */}
            <div className="gmaps-canvas" aria-hidden="true">
              <div className="gmaps-park" />
              <div className="gmaps-water" />
              <div className="gmaps-road gmaps-road--h1" />
              <div className="gmaps-road gmaps-road--h2" />
              <div className="gmaps-road gmaps-road--v1" />
              <div className="gmaps-road gmaps-road--v2" />

              {/* Google Maps Folded Pin Logo Badge */}
              <div className="gmaps-logo-badge">
                <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"
                    fill="#EA4335"
                  />
                  <path
                    d="M12 2C8.13 2 5 5.13 5 9c0 1.74.5 3.37 1.41 4.84L12 9V2z"
                    fill="#4285F4"
                  />
                  <path d="M12 9l-5.59 4.84C7.81 16.09 10.22 19.34 12 22V9z" fill="#34A853" />
                  <path
                    d="M12 9v13c1.78-2.66 4.19-5.91 5.59-8.16L12 9z"
                    fill="#FBBC04"
                  />
                  <circle cx="12" cy="9" r="2.8" fill="#ffffff" />
                </svg>
                <span>Maps</span>
              </div>

              {/* Pulsing Pin Target */}
              <div className="gmaps-pin-pulse" />
              <div className="gmaps-pin-marker">
                <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"
                    fill="#EA4335"
                    stroke="#111118"
                    strokeWidth="1.4"
                  />
                  <circle cx="12" cy="9" r="3" fill="#ffffff" />
                </svg>
              </div>
            </div>

            <div className="gmaps-footer">
              <div style={{ minWidth: 0 }}>
                <div className="gmaps-title">{profile.location}</div>
                <div className="gmaps-subtitle">
                  {mapPin.address} • {mapPin.lat.toFixed(4)}, {mapPin.lng.toFixed(4)}
                </div>
              </div>
              <span className="gmaps-open-pill">
                <span>map.google.com</span>
                <ExternalLink size={11} />
              </span>
            </div>
          </a>
        </div>
      </div>
    </aside>
  );
}
