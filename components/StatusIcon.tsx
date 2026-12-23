import type { Status } from "@/lib/schedule";

// An exclamation mark, a drop and a tick, so that the status never depends on colour alone.
export const STATUS_PATHS: Record<Status, string> = {
  late: "M12 4.5v9.5M12 18.5v.8",
  today: "M12 3.5c3.5 4 5.5 7 5.5 10a5.5 5.5 0 0 1-11 0c0-3 2-6 5.5-10z",
  later: "M5 12.5l4.5 4.5L19 7.5",
};

export default function StatusIcon({ status }: { status: Status }) {
  return (
    <svg className={`status-icon ${status}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d={STATUS_PATHS[status]} />
    </svg>
  );
}
