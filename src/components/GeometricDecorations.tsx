import React from 'react';
import { IslamicRosetteIcon, MosqueWatermarkSvg } from './SadaqahIcons';

export const SectionHeadingWithRosette: React.FC<{
  title: string;
  trailing?: React.ReactNode;
}> = ({ title, trailing }) => (
  <div className="flex items-center justify-between gap-4">
    <div className="flex items-center gap-2">
      <IslamicRosetteIcon size={20} color="#C8A24B" />
      <h2 className="font-display-serif text-lg font-semibold text-[#1D261F] dark:text-[#F2EAD7]">
        {title}
      </h2>
    </div>
    {trailing}
  </div>
);

export const RosetteDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex items-center gap-3 ${className}`}>
    <div className="h-px flex-1 bg-[#D4B46A]/60 dark:bg-[#33493B]" />
    <IslamicRosetteIcon size={16} color="#C8A24B" />
    <div className="h-px flex-1 bg-[#D4B46A]/60 dark:bg-[#33493B]" />
  </div>
);

export const DuaFooterBanner: React.FC = () => (
  <div className="flex items-center gap-3 rounded-2xl border border-[#E6D9BE] dark:border-[#33493B] bg-[#FFF9EF] dark:bg-[#1F2E25] px-4 py-3.5 shadow-[0_2px_8px_rgba(28,36,29,0.05)]">
    <MosqueWatermarkSvg className="w-12 h-9 shrink-0 text-[#14422C]/75 dark:text-[#D9B45A]/75" />
    <p className="flex-1 font-display-serif italic text-[13px] leading-snug text-[#1D261F] dark:text-[#F2EAD7]">
      May Allah make this knowledge a means of guidance and reward for you.
    </p>
    <div className="shrink-0 pl-3 border-l border-[#E6D9BE] dark:border-[#33493B] text-center">
      <div className="font-arabic-naskh text-base font-semibold text-[#14422C] dark:text-[#D9B45A]">
        آمين
      </div>
      <div className="text-[10px] text-[#4D594E] dark:text-[#B7C2B6]">Ameen</div>
    </div>
  </div>
);
