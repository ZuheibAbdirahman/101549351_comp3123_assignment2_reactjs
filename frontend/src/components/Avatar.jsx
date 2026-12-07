import { useState } from 'react';
import { pictureUrl } from '../utils/format';

// Shows the profile picture, or the employee's initials when there is no picture
export default function Avatar({ employee, src, size = 40 }) {
  const [broken, setBroken] = useState(false);
  const url = src || pictureUrl(employee?.profile_picture);
  const name = `${employee?.first_name || ''} ${employee?.last_name || ''}`.trim();

  if (url && !broken) {
    return (
      <img
        src={url}
        alt={name ? `${name} profile` : 'Profile'}
        className="avatar"
        width={size}
        height={size}
        style={{ width: size, height: size }}
        onError={() => setBroken(true)}
      />
    );
  }

  const initials = `${employee?.first_name?.[0] || ''}${employee?.last_name?.[0] || ''}` || '?';
  return (
    <span
      className="avatar-placeholder"
      style={{ width: size, height: size, fontSize: size / 2.6 }}
      role="img"
      aria-label={name ? `${name} has no profile picture` : 'No profile picture'}
    >
      {initials}
    </span>
  );
}
