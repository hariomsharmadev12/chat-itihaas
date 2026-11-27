// Profile load hote waqt
export default function ProfileSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 pt-16 lg:px-10" aria-busy="true">
      <div className="flex items-center gap-6">
        <span className="h-[86px] w-[86px] animate-pulse rounded-full bg-white/10 lg:h-36 lg:w-36" />
        <span className="h-12 flex-1 animate-pulse rounded-xl bg-white/10" />
      </div>
      <div className="grid grid-cols-3 gap-0.5">
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i} className="aspect-[4/5] animate-pulse bg-white/5" />
        ))}
      </div>
    </div>
  );
}
