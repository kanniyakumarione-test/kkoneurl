import BrandMark from './BrandMark';

export const AuthLoader = ({ label = 'Securing workspace' }) => (
  <div className="h-screen w-full bg-bg-primary flex flex-col items-center justify-center gap-5 px-6">
    <div className="relative flex items-center justify-center">
      <div className="w-20 h-20 rounded-full border-2 border-purple/15 border-t-purple-light animate-spin" />
      <div className="absolute">
        <BrandMark size={38} />
      </div>
    </div>
    <div className="text-center space-y-1">
      <p className="text-xs font-bold uppercase tracking-[0.22em] text-white/70">{label}</p>
      <div className="w-36 h-1 bg-white/[0.06] rounded-full overflow-hidden mx-auto">
        <div className="h-full w-1/2 bg-gradient-to-r from-purple to-cyan rounded-full animate-pulse" />
      </div>
    </div>
  </div>
);

export const RedirectLoader = () => (
  <div className="min-h-screen bg-bg-primary flex flex-col items-center justify-center gap-5 px-6">
    <div className="relative w-20 h-20 flex items-center justify-center">
      <div className="absolute inset-0 rounded-full border-2 border-purple/20 border-t-purple-light animate-spin" />
      <div className="absolute inset-2 rounded-full border-2 border-cyan/15 border-b-cyan animate-spin [animation-direction:reverse] [animation-duration:1.4s]" />
      <BrandMark size={32} />
    </div>
    <div className="text-center space-y-1">
      <p className="text-xs font-bold uppercase tracking-[0.22em] text-purple-light">Routing Link</p>
      <p className="text-[11px] text-white/35">Verifying destination & telemetry...</p>
    </div>
  </div>
);

export const BioProfileSkeleton = () => (
  <div className="min-h-screen w-full bg-bg-primary flex justify-center py-20 px-6">
    <div className="w-full max-w-xl flex flex-col items-center animate-pulse">
      <div className="w-28 h-28 rounded-full bg-white/[0.06] border border-white/[0.08] mb-6" />
      <div className="h-7 w-48 rounded-lg bg-white/[0.07] mb-3" />
      <div className="h-4 w-72 rounded-md bg-white/[0.04] mb-7" />
      <div className="flex gap-3 mb-10">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="w-11 h-11 rounded-full bg-white/[0.05] border border-white/[0.07]" />
        ))}
      </div>
      <div className="w-full space-y-3.5">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-16 w-full rounded-2xl bg-white/[0.04] border border-white/[0.06]" />
        ))}
      </div>
    </div>
  </div>
);

export const SettingsSkeleton = () => (
  <div className="max-w-4xl space-y-6 animate-pulse">
    <div className="space-y-2">
      <div className="h-7 w-44 rounded-lg bg-white/[0.07]" />
      <div className="h-4 w-64 rounded-md bg-white/[0.04]" />
    </div>
    {[1, 2, 3].map((i) => (
      <div key={i} className="rounded-2xl bg-bg-card border border-white/[0.06] p-6 space-y-4">
        <div className="h-4 w-32 rounded bg-white/[0.07]" />
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="h-11 rounded-xl bg-white/[0.04]" />
          <div className="h-11 rounded-xl bg-white/[0.04]" />
        </div>
      </div>
    ))}
  </div>
);

export const AdminDashboardSkeleton = () => (
  <div className="space-y-8 max-w-7xl animate-pulse">
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="rounded-2xl bg-bg-card border border-white/[0.06] p-5 space-y-3">
          <div className="w-9 h-9 rounded-xl bg-white/[0.06]" />
          <div className="h-7 w-20 rounded bg-white/[0.08]" />
          <div className="h-3 w-28 rounded bg-white/[0.04]" />
        </div>
      ))}
    </div>
    <div className="rounded-2xl bg-bg-card border border-white/[0.06] p-6 space-y-4">
      <div className="h-5 w-40 rounded bg-white/[0.07]" />
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="h-14 rounded-xl bg-white/[0.03] border border-white/[0.04]" />
      ))}
    </div>
  </div>
);

export const UserDetailSkeleton = () => (
  <div className="space-y-6 max-w-6xl animate-pulse">
    <div className="rounded-2xl bg-bg-card border border-white/[0.06] p-6 flex items-center gap-4">
      <div className="w-16 h-16 rounded-2xl bg-white/[0.07]" />
      <div className="space-y-2 flex-1">
        <div className="h-6 w-48 rounded bg-white/[0.08]" />
        <div className="h-3.5 w-64 rounded bg-white/[0.04]" />
      </div>
    </div>
    <div className="grid sm:grid-cols-3 gap-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-24 rounded-2xl bg-bg-card border border-white/[0.06]" />
      ))}
    </div>
    <div className="rounded-2xl bg-bg-card border border-white/[0.06] p-6 space-y-3">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="h-12 rounded-xl bg-white/[0.03]" />
      ))}
    </div>
  </div>
);

