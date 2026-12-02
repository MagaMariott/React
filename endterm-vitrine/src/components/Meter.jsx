// A labelled bar: how much of a limit is used (display cases, insurance).
export default function Meter({ label, used, limit, format = (value) => value }) {
  const share = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  const tone = share >= 100 ? "full" : share >= 80 ? "high" : "ok";

  return (
    <div className="meter">
      <div className="meter-head">
        <span>{label}</span>
        <span>
          {format(used)} of {format(limit)}
        </span>
      </div>
      <div
        className={`meter-track meter-${tone}`}
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={share}
      >
        <span style={{ width: `${share}%` }} />
      </div>
    </div>
  );
}
