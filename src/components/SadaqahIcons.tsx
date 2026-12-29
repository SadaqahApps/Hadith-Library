import React from 'react';

interface IconProps {
  className?: string;
  size?: number;
}

export const SadaqahCrestLogo: React.FC<IconProps> = ({ size = 46, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 108 108"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M54 10C73 19 88 32 88 51V88C88 94 83 98 76 98H32C25 98 20 94 20 88V51C20 32 35 19 54 10Z"
      fill="#0E3120"
      fillOpacity="0.88"
      stroke="#D9B45A"
      strokeWidth="5"
      strokeLinejoin="round"
    />
    <path
      d="M54 25C62 31 67 39 67 49V62H41V49C41 39 46 31 54 25Z"
      fill="#D9B45A"
    />
    <rect x="72" y="38" width="6" height="24" fill="#D9B45A" />
    <path d="M75 29L79 38H71L75 29Z" fill="#D9B45A" />
    <path
      d="M24 68C35 63 45 64 54 71V89C45 83 35 82 24 86V68Z"
      fill="#FFF9EF"
    />
    <path
      d="M84 68C73 63 63 64 54 71V89C63 83 73 82 84 86V68Z"
      fill="#FFF9EF"
      fillOpacity="0.9"
    />
    <line x1="54" y1="71" x2="54" y2="90" stroke="#C8A24B" strokeWidth="3" />
  </svg>
);

export const IslamicRosetteIcon: React.FC<IconProps & { color?: string }> = ({
  size = 20,
  color = '#C8A24B',
  className = '',
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 2L14.3 6.5L19.1 4.9L17.5 9.7L22 12L17.5 14.3L19.1 19.1L14.3 17.5L12 22L9.7 17.5L4.9 19.1L6.5 14.3L2 12L6.5 9.7L4.9 4.9L9.7 6.5L12 2Z"
      fill={color}
    />
    <circle cx="12" cy="12" r="3" fill="#FFF9EF" />
    <circle cx="12" cy="12" r="1.4" fill={color} />
  </svg>
);

export const OpenBookDuotoneIcon: React.FC<IconProps & { primaryColor?: string; accentColor?: string }> = ({
  size = 26,
  primaryColor = '#D9B45A',
  accentColor = '#FFF9EF',
  className = '',
}) => (
  <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
    <path d="M3 7C8 5 11.5 5.6 13.5 7.5V22.5C11.5 20.6 8 20 3 21.8V7Z" fill={primaryColor} />
    <path
      d="M25 7C20 5 16.5 5.6 14.5 7.5V22.5C16.5 20.6 20 20 25 21.8V7Z"
      fill={primaryColor}
      fillOpacity="0.82"
    />
    <line x1="5.5" y1="11.2" x2="11" y2="12" stroke={accentColor} strokeWidth="1.4" strokeLinecap="round" />
    <line x1="5.5" y1="15.2" x2="11" y2="16" stroke={accentColor} strokeWidth="1.4" strokeLinecap="round" />
    <line x1="17" y1="12" x2="22.5" y2="11.2" stroke={accentColor} strokeWidth="1.4" strokeLinecap="round" />
    <line x1="17" y1="16" x2="22.5" y2="15.2" stroke={accentColor} strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

export const StackedBooksIcon: React.FC<IconProps & { color?: string }> = ({
  size = 28,
  color = '#14422C',
  className = '',
}) => (
  <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
    <rect x="4" y="5" width="19" height="5" rx="1.6" fill={color} />
    <line x1="6.5" y1="7.5" x2="20.5" y2="7.5" stroke="#FFF9EF" strokeWidth="1" strokeLinecap="round" />
    <rect x="5" y="11.5" width="19" height="5" rx="1.6" fill={color} fillOpacity="0.85" />
    <line x1="7.5" y1="14" x2="21.5" y2="14" stroke="#FFF9EF" strokeWidth="1" strokeLinecap="round" />
    <rect x="6" y="18" width="19" height="5" rx="1.6" fill={color} fillOpacity="0.72" />
    <line x1="8.5" y1="20.5" x2="22.5" y2="20.5" stroke="#FFF9EF" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

export const BookmarkDuotoneIcon: React.FC<IconProps & { color?: string }> = ({
  size = 24,
  color = '#14422C',
  className = '',
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M6 3.5H18C18.8 3.5 19.5 4.2 19.5 5V21L12 16.5L4.5 21V5C4.5 4.2 5.2 3.5 6 3.5Z" fill={color} />
    <line x1="8" y1="7.5" x2="16" y2="7.5" stroke="#D9B45A" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const FolderDuotoneIcon: React.FC<IconProps & { color?: string }> = ({
  size = 24,
  color = '#14422C',
  className = '',
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M3 6C3 4.9 3.9 4 5 4H10L12 6.5H19.5C20.6 6.5 21.5 7.4 21.5 8.5V18.5C21.5 19.6 20.6 20.5 19.5 20.5H5C3.9 20.5 3 19.6 3 18.5V6Z"
      fill={color}
    />
    <rect x="4.5" y="9" width="15.5" height="1.5" rx="0.75" fill="#D9B45A" fillOpacity="0.9" />
  </svg>
);

export const MemoriseMindIcon: React.FC<IconProps & { color?: string }> = ({
  size = 24,
  color = '#14422C',
  className = '',
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="11.5" cy="10.5" r="7" fill={color} />
    <path d="M8 15.5H15L16 21H7L8 15.5Z" fill={color} />
    <circle cx="10.5" cy="9" r="1.8" fill="#FFF9EF" />
    <circle cx="13.5" cy="11.5" r="1.4" fill="#D9B45A" />
  </svg>
);

export const QuizRosetteIcon: React.FC<IconProps & { color?: string }> = ({
  size = 24,
  color = '#14422C',
  className = '',
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 2L14.5 4.2L17.8 3.8L18.4 7L21.2 8.8L19.8 12L21.2 15.2L18.4 17L17.8 20.2L14.5 19.8L12 22L9.5 19.8L6.2 20.2L5.6 17L2.8 15.2L4.2 12L2.8 8.8L5.6 7L6.2 3.8L9.5 4.2L12 2Z"
      fill={color}
    />
    <path
      d="M9.6 9.2C9.6 7.9 10.7 7 12.1 7C13.4 7 14.4 7.8 14.4 9C14.4 10.2 13.1 10.7 12.3 11.4C12 11.7 12 12.1 12 12.8"
      stroke="#FFF9EF"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <circle cx="12" cy="15.8" r="1.1" fill="#D9B45A" />
  </svg>
);

export const HomeArchitectureIcon: React.FC<IconProps & { color?: string }> = ({
  size = 22,
  color = '#D9B45A',
  className = '',
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M12 3L21 11H18V20H14V14.5H10V20H6V11H3L12 3Z" fill={color} />
  </svg>
);

export const ProgressDomeIcon: React.FC<IconProps & { color?: string }> = ({
  size = 22,
  color = '#FFF9EF',
  className = '',
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="4" y="13" width="3.8" height="7" rx="1" fill={color} />
    <rect x="10.1" y="8.5" width="3.8" height="11.5" rx="1" fill={color} />
    <rect x="16.2" y="4.5" width="3.8" height="15.5" rx="1" fill={color} />
  </svg>
);

export const MoreDotsIcon: React.FC<IconProps & { color?: string }> = ({
  size = 22,
  color = '#FFF9EF',
  className = '',
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="6" cy="8" r="2" fill={color} />
    <circle cx="12" cy="8" r="2" fill={color} />
    <circle cx="18" cy="8" r="2" fill={color} />
    <circle cx="6" cy="16" r="2" fill={color} />
    <circle cx="12" cy="16" r="2" fill={color} />
    <circle cx="18" cy="16" r="2" fill={color} />
  </svg>
);

export const MosqueWatermarkSvg: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 120 90" fill="currentColor" className={className} aria-hidden="true">
    <path d="M52 22C68 35 74 52 74 86H30C30 52 36 35 52 22Z" />
    <rect x="84" y="14" width="8" height="72" />
    <path d="M88 4L95 14H81L88 4Z" />
    <path d="M16 42C22 48 25 56 25 86H7C7 56 10 48 16 42Z" />
  </svg>
);
