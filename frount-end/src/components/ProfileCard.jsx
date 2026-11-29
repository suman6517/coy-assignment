import { GraduationCap, MapPin } from 'lucide-react';
import ProfileImage from './ProfileImage';

/**
 * The main swipeable card. `preview` renders a dimmed card behind it so the
 * deck feels like a real stack without adding a second interactive card.
 */
export default function ProfileCard({
  profile,
  dragX = 0,
  dragY = 0,
  isDragging = false,
  exiting = null,
  preview = false,
  handlers = {},
}) {
  const likeOpacity = Math.min(Math.max(dragX / 80, 0), 1);
  const passOpacity = Math.min(Math.max(-dragX / 80, 0), 1);
  const rotation = Math.max(-20, Math.min(20, dragX / 20));

  const style = preview
    ? { transform: 'translateY(14px) scale(0.95)' }
    : {
        transform: `translate3d(${dragX}px, ${dragY}px, 0) rotate(${rotation}deg)`,
        transition: isDragging
          ? 'none'
          : 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 280ms ease',
        opacity: exiting ? 0 : 1,
        touchAction: 'none',
      };

  return (
    <article
      {...(preview ? {} : handlers)}
      style={style}
      className={`absolute inset-0 select-none overflow-hidden rounded-[2rem] bg-white shadow-[0_18px_50px_-18px_rgba(76,5,25,0.45)] ring-1 ring-black/5 ${
        preview ? 'pointer-events-none' : 'cursor-grab active:cursor-grabbing'
      }`}
      aria-hidden={preview ? 'true' : undefined}
    >
      <ProfileImage
        src={profile.image}
        name={profile.name}
        loading={preview ? 'lazy' : 'eager'}
        className="h-full w-full"
      />

      {!preview && (
        <>
          <div
            className="absolute left-5 top-5 z-10 -rotate-12 rounded-lg border-4 border-emerald-400 px-3 py-1 text-2xl font-extrabold tracking-widest text-emerald-500"
            style={{ opacity: likeOpacity }}
          >
            LIKE
          </div>
          <div
            className="absolute right-5 top-5 z-10 rotate-12 rounded-lg border-4 border-rose-400 px-3 py-1 text-2xl font-extrabold tracking-widest text-rose-500"
            style={{ opacity: passOpacity }}
          >
            PASS
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-transparent px-6 pb-6 pt-24 text-white">
            <div className="flex items-end gap-2">
              <h2 className="text-3xl font-bold leading-tight tracking-tight">
                {profile.name}
              </h2>
              <span className="pb-0.5 text-2xl font-medium text-white/80">
                {profile.age}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/85">
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={15} strokeWidth={2.2} />
                {profile.city}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <GraduationCap size={15} strokeWidth={2.2} />
                {profile.college}
              </span>
            </div>

            <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-white/90">
              {profile.bio}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {profile.interests.slice(0, 4).map((interest) => (
                <span
                  key={interest}
                  className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white ring-1 ring-inset ring-white/25 backdrop-blur-sm"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>
        </>
      )}
    </article>
  );
}
