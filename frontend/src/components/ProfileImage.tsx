import { useState } from 'react';

interface ProfileImageProps {
  src: string;
  alt: string;
  name: string;
  className?: string;
}

export default function ProfileImage({ src, alt, name, className = '' }: ProfileImageProps) {
  const [failed, setFailed] = useState(false);
  const initial = name.trim().charAt(0).toUpperCase() || '?';

  if (failed || !src) {
    return (
      <div
        className={className}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background:
            'linear-gradient(145deg, #eae2ff 0%, #ffd6e6 48%, #f7dc5c 100%)',
          color: '#111118',
          fontWeight: 800,
          fontSize: '4rem',
        }}
        role="img"
        aria-label={alt}
      >
        {initial}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="eager"
      draggable={false}
      onError={() => setFailed(true)}
    />
  );
}
