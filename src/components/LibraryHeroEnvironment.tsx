import React from 'react';
import { Search, Settings, SlidersHorizontal } from 'lucide-react';
import { SadaqahCrestLogo } from './SadaqahIcons';

interface LibraryHeroEnvironmentProps {
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  onSearchSubmit: () => void;
  onAdvancedFilterClick: () => void;
  onSettingsClick: () => void;
  children: React.ReactNode;
}

export const LibraryHeroEnvironment: React.FC<LibraryHeroEnvironmentProps> = ({
  searchQuery,
  onSearchQueryChange,
  onSearchSubmit,
  onAdvancedFilterClick,
  onSettingsClick,
  children,
}) => {
  return (
    <div className="relative w-full">
      {/* Upper Hyper-Realistic Andalusian Library & Mosque Window Backdrop */}
      <div className="relative w-full overflow-hidden min-h-[340px] sm:min-h-[400px] bg-[#241B14]">
        <img
          src="/src/assets/images/library_andalusian_backdrop_1798551412361.jpg"
          alt="Traditional Islamic library interior with carved Andalusian arch framing a sunlit mosque"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-[center_45%]"
        />

        {/* Neutral localized subtle shadow strictly behind top-left title text — zero green cast over photo */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 46% 52% at 16% 18%, rgba(20,15,10,0.46) 0%, rgba(20,15,10,0.14) 55%, rgba(0,0,0,0) 100%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-10 dark:hidden"
          style={{
            background:
              'linear-gradient(180deg, rgba(248,241,227,0) 0%, rgba(248,241,227,0.65) 75%, #F8F1E3 100%)',
          }}
        />

        {/* Brand Header & Search Pill */}
        <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 pt-5 pb-32">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <SadaqahCrestLogo size={48} className="shrink-0 drop-shadow-md" />
              <div className="drop-shadow-[0_1px_6px_rgba(0,0,0,0.6)]">
                <div className="font-display-serif text-sm font-medium text-[#E5C672] tracking-wide">
                  SadaqahApps
                </div>
                <h1 className="font-display-serif text-2xl sm:text-3xl font-bold text-[#FFF9EF] leading-tight">
                  Hadith Library
                </h1>
                <p className="font-display-serif italic text-xs sm:text-[13px] text-[#F8F1E3] mt-0.5">
                  Learn • Reflect • Live by the Sunnah
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onSettingsClick}
              aria-label="Reading and App Settings"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-[#14422C]/92 border border-[#FFF9EF]/80 text-[#FFF9EF] hover:bg-[#14422C] transition-colors shadow-md cursor-pointer"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>

          {/* Search Pill */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSearchSubmit();
            }}
            className="mt-5 flex items-center gap-2 rounded-full bg-[#FFF9EF] dark:bg-[#1F2E25] border border-[#D4B46A] dark:border-[#33493B] px-3.5 h-12 shadow-[0_6px_20px_rgba(20,30,22,0.16)]"
          >
            <button
              type="submit"
              aria-label="Run search"
              className="min-h-[40px] min-w-[36px] flex items-center justify-center text-[#14422C] dark:text-[#D9B45A] cursor-pointer"
            >
              <Search className="w-5 h-5" />
            </button>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              placeholder="Search hadith, phrase, narrator or reference..."
              className="flex-1 bg-transparent text-sm text-[#1D261F] dark:text-[#F2EAD7] placeholder-[#6E786F] dark:placeholder-[#93A396] focus:outline-none min-w-0"
            />
            <button
              type="button"
              onClick={onAdvancedFilterClick}
              aria-label="Advanced Search Filters"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-[#14422C] dark:text-[#D9B45A] hover:bg-[#14422C]/10 transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Overlapping Hadith of the Day Card */}
      <div className="relative z-20 mx-auto max-w-5xl px-4 sm:px-6 -mt-16 pb-2">
        {children}
      </div>
    </div>
  );
};
