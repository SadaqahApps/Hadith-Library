import React from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import {
  ArabicFontChoice,
  CollectionRecord,
  ReadingLayout,
  ThemePreference,
  UserPreferencesRecord,
} from '../types/hadith';
import { SadaqahCrestLogo } from '../components/SadaqahIcons';

const ARABIC_FONTS: Array<{ id: ArabicFontChoice; label: string }> = [
  { id: 'CLASSIC_NASKH', label: 'Classic Naskh' },
  { id: 'CLEAN_MODERN', label: 'Clean Modern' },
  { id: 'MANUSCRIPT', label: 'Scholarly Manuscript' },
];

const LAYOUTS: Array<{ id: ReadingLayout; label: string }> = [
  { id: 'STACKED', label: 'Scholarly Stacked' },
  { id: 'COMPACT', label: 'Compact Study' },
];

const THEMES: Array<{ id: ThemePreference; label: string }> = [
  { id: 'LIGHT', label: 'Warm Ivory (Light)' },
  { id: 'DARK', label: 'Night Study (Dark)' },
  { id: 'SYSTEM', label: 'Follow System' },
];

export const SettingsScreen: React.FC<{
  preferences: UserPreferencesRecord;
  onUpdatePreferences: (next: UserPreferencesRecord) => Promise<void>;
  onBackClick: () => void;
  onManageDatasetsClick: () => void;
  onAboutClick: () => void;
}> = ({
  preferences,
  onUpdatePreferences,
  onBackClick,
  onManageDatasetsClick,
  onAboutClick,
}) => {
  const update = (patch: Partial<UserPreferencesRecord>) => {
    void onUpdatePreferences({ ...preferences, ...patch });
  };

  return (
    <div className="min-h-screen bg-[#F8F1E3] dark:bg-[#111914] pb-12">
      <header className="sticky top-0 z-30 bg-[#14422C] text-[#FFF9EF] shadow-sm">
        <div className="mx-auto max-w-5xl px-4 h-14 flex items-center gap-3">
          <button
            type="button"
            onClick={onBackClick}
            aria-label="Back"
            className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full hover:bg-white/10 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display-serif text-lg font-semibold truncate">
            Reading & App Settings
          </h1>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-4 space-y-4">
        <div className="rounded-2xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-5 space-y-4">
          <h2 className="font-display-serif text-base font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
            Reading Preferences
          </h2>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm text-[#1D261F] dark:text-[#F2EAD7]">
              <span>Arabic Font Size</span>
              <span className="font-semibold tabular-nums">{Math.round(preferences.arabicFontSizeSp)} sp</span>
            </div>
            <input
              type="range"
              min={16}
              max={34}
              step={1}
              value={preferences.arabicFontSizeSp}
              onChange={(e) => update({ arabicFontSizeSp: Number(e.target.value) })}
              className="w-full accent-[#14422C]"
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm text-[#1D261F] dark:text-[#F2EAD7]">
              <span>Translation Font Size</span>
              <span className="font-semibold tabular-nums">{Math.round(preferences.englishFontSizeSp)} sp</span>
            </div>
            <input
              type="range"
              min={12}
              max={24}
              step={0.5}
              value={preferences.englishFontSizeSp}
              onChange={(e) => update({ englishFontSizeSp: Number(e.target.value) })}
              className="w-full accent-[#14422C]"
            />
          </div>

          <div className="space-y-1.5">
            <div className="text-sm text-[#1D261F] dark:text-[#F2EAD7]">Arabic Font Style</div>
            <div className="flex flex-wrap gap-2">
              {ARABIC_FONTS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => update({ arabicFontChoice: f.id })}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium border cursor-pointer ${
                    preferences.arabicFontChoice === f.id
                      ? 'bg-[#14422C] text-[#FFF9EF] border-[#14422C]'
                      : 'bg-[#F8F1E3] dark:bg-[#18241D] text-[#1D261F] dark:text-[#F2EAD7] border-[#E6D9BE] dark:border-[#33493B]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center justify-between gap-4 cursor-pointer pt-1">
            <div>
              <div className="text-sm text-[#1D261F] dark:text-[#F2EAD7]">
                Show Arabic Diacritics (Tashkeel)
              </div>
              <div className="text-xs text-[#4B554C] dark:text-[#B7C2B6]">
                When available in the source text
              </div>
            </div>
            <input
              type="checkbox"
              checked={preferences.showArabicDiacritics}
              onChange={(e) => update({ showArabicDiacritics: e.target.checked })}
              className="h-4 w-4 accent-[#14422C]"
            />
          </label>

          <div className="space-y-1.5">
            <div className="text-sm text-[#1D261F] dark:text-[#F2EAD7]">Reading Layout</div>
            <div className="flex flex-wrap gap-2">
              {LAYOUTS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => update({ readingLayout: l.id })}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium border cursor-pointer ${
                    preferences.readingLayout === l.id
                      ? 'bg-[#14422C] text-[#FFF9EF] border-[#14422C]'
                      : 'bg-[#F8F1E3] dark:bg-[#18241D] text-[#1D261F] dark:text-[#F2EAD7] border-[#E6D9BE] dark:border-[#33493B]'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-5 space-y-3">
          <h2 className="font-display-serif text-base font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
            Appearance Theme
          </h2>
          <div className="flex flex-wrap gap-2">
            {THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => update({ themePreference: t.id })}
                className={`rounded-md px-3 py-1.5 text-xs font-medium border cursor-pointer ${
                  preferences.themePreference === t.id
                    ? 'bg-[#14422C] text-[#FFF9EF] border-[#14422C]'
                    : 'bg-[#F8F1E3] dark:bg-[#18241D] text-[#1D261F] dark:text-[#F2EAD7] border-[#E6D9BE] dark:border-[#33493B]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] divide-y divide-[#E6D9BE] dark:divide-[#33493B] overflow-hidden">
          <button
            type="button"
            onClick={onManageDatasetsClick}
            className="w-full flex items-center justify-between gap-3 p-4 text-left hover:bg-[#F8F1E3]/60 dark:hover:bg-[#18241D]/60 cursor-pointer"
          >
            <div>
              <div className="text-sm font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
                Offline Datasets & Imports
              </div>
              <div className="text-xs text-[#4B554C] dark:text-[#B7C2B6]">
                Install or inspect verified collection datasets
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-[#4B554C] dark:text-[#B7C2B6] shrink-0" />
          </button>

          <button
            type="button"
            onClick={onAboutClick}
            className="w-full flex items-center justify-between gap-3 p-4 text-left hover:bg-[#F8F1E3]/60 dark:hover:bg-[#18241D]/60 cursor-pointer"
          >
            <div>
              <div className="text-sm font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
                About SadaqahApps
              </div>
              <div className="text-xs text-[#4B554C] dark:text-[#B7C2B6]">
                Authenticity policy, offline design & provenance
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-[#4B554C] dark:text-[#B7C2B6] shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
};

export const AboutScreen: React.FC<{
  collections: CollectionRecord[];
  onBackClick: () => void;
}> = ({ collections, onBackClick }) => (
  <div className="min-h-screen bg-[#F8F1E3] dark:bg-[#111914] pb-12">
    <header className="sticky top-0 z-30 bg-[#14422C] text-[#FFF9EF] shadow-sm">
      <div className="mx-auto max-w-5xl px-4 h-14 flex items-center gap-3">
        <button
          type="button"
          onClick={onBackClick}
          aria-label="Back"
          className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full hover:bg-white/10 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-display-serif text-lg font-semibold truncate">About SadaqahApps</h1>
      </div>
    </header>

    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-5 space-y-4">
      <div className="flex items-center gap-3.5">
        <SadaqahCrestLogo size={54} />
        <div>
          <h2 className="font-display-serif text-lg font-bold text-[#1D261F] dark:text-[#F2EAD7]">
            SadaqahApps – Hadith Library
          </h2>
          <p className="text-xs text-[#4B554C] dark:text-[#B7C2B6]">
            Native Android Target: com.sadaqahapps.hadithlibrary · Web Visual Preview
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-5 space-y-2">
        <h3 className="text-sm font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
          Scholarly Integrity & Offline Design
        </h3>
        <ul className="space-y-1.5 text-sm leading-relaxed text-[#4B554C] dark:text-[#B7C2B6] list-disc pl-4">
          <li>
            This web preview mirrors the Jetpack Compose screens, workflows, and schema of the preserved native Android project using local browser IndexedDB storage.
          </li>
          <li>
            Requires no user account or network login to study, search, bookmark, organise nested folders, or memorise.
          </li>
          <li>
            Never fabricates Arabic wording, translations, narrators, references, or scholar gradings.
          </li>
          <li>
            Preserves collection-specific numbering and dataset provenance.
          </li>
        </ul>
      </div>

      <div className="rounded-2xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] p-5 space-y-2">
        <h3 className="text-sm font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
          Installed Dataset Provenance
        </h3>
        {collections.length === 0 ? (
          <p className="text-sm text-[#6F786E] dark:text-[#93A396]">
            No external collection datasets currently installed.
          </p>
        ) : (
          <ul className="space-y-1.5 text-xs text-[#4B554C] dark:text-[#B7C2B6]">
            {collections.map((col) => (
              <li key={col.id}>
                <strong className="text-[#1D261F] dark:text-[#F2EAD7]">{col.nameEnglish}</strong>:{' '}
                {col.sourceAttribution} ({col.licenseInfo})
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  </div>
);
