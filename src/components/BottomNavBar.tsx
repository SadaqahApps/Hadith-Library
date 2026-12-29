import React from 'react';
import {
  FolderDuotoneIcon,
  HomeArchitectureIcon,
  MoreDotsIcon,
  ProgressDomeIcon,
  StackedBooksIcon,
} from './SadaqahIcons';

export type TopLevelTab = 'HOME' | 'COLLECTIONS' | 'FOLDERS' | 'PROGRESS' | 'MORE';

interface BottomNavBarProps {
  selectedTab: TopLevelTab;
  onTabSelected: (tab: TopLevelTab) => void;
}

const TABS: Array<{ id: TopLevelTab; label: string }> = [
  { id: 'HOME', label: 'Home' },
  { id: 'COLLECTIONS', label: 'Collections' },
  { id: 'FOLDERS', label: 'Folders' },
  { id: 'PROGRESS', label: 'Progress' },
  { id: 'MORE', label: 'More' },
];

export const BottomNavBar: React.FC<BottomNavBarProps> = ({ selectedTab, onTabSelected }) => {
  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#14422C] border-t border-[#C8A24B]/30 shadow-[0_-4px_16px_rgba(0,0,0,0.18)]"
    >
      <div className="mx-auto max-w-5xl grid grid-cols-5 h-16 items-center">
        {TABS.map((tab, index) => {
          const isSelected = tab.id === selectedTab;
          const tint = isSelected ? '#D9B45A' : '#FFF9EF';
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabSelected(tab.id)}
              className={`relative h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 px-1 transition-colors cursor-pointer ${
                index < TABS.length - 1 ? 'border-r border-[#FFF9EF]/20' : ''
              } ${isSelected ? 'opacity-100' : 'opacity-85 hover:opacity-100'}`}
            >
              {tab.id === 'HOME' && <HomeArchitectureIcon size={20} color={tint} />}
              {tab.id === 'COLLECTIONS' && <StackedBooksIcon size={20} color={tint} />}
              {tab.id === 'FOLDERS' && <FolderDuotoneIcon size={20} color={tint} />}
              {tab.id === 'PROGRESS' && <ProgressDomeIcon size={20} color={tint} />}
              {tab.id === 'MORE' && <MoreDotsIcon size={20} color={tint} />}
              <span
                className="text-[11px] leading-tight whitespace-nowrap"
                style={{ color: tint, fontWeight: isSelected ? 600 : 400 }}
              >
                {tab.label}
              </span>
              <span
                className={`mt-0.5 h-[2px] w-7 rounded-full transition-opacity ${
                  isSelected ? 'bg-[#D9B45A] opacity-100' : 'opacity-0'
                }`}
              />
            </button>
          );
        })}
      </div>
    </nav>
  );
};
