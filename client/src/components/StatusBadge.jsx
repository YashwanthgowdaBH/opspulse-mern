export function StatusBadge({ value }) {
  return <span className={`badge badge-${value}`}>{value}</span>;
}
