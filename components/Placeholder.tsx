/** 写真・動画の差し替え枠。素材が用意できたら <img> や <video> に置き換える。 */
export default function Placeholder({
  label,
  ratio = "3 / 2",
  video = false,
  className = "",
}: {
  label: string;
  ratio?: string;
  video?: boolean;
  className?: string;
}) {
  return (
    <div className={`ph ${className}`} style={{ aspectRatio: ratio }} role="img" aria-label={label}>
      <span className="ph-label">{label}</span>
      {video && (
        <span className="ph-play" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z" />
          </svg>
        </span>
      )}
    </div>
  );
}
