import styles from "./metric-card.module.css";
import type { ReactNode } from "react";

export function MetricCard({
  label,
  value,
  hint
}: {
  label: string;
  value: string | number;
  hint?: ReactNode;
}) {
  return (
    <div className={styles.card}>
      <span>{label}</span>
      <strong>{value}</strong>
      {hint ? <small>{hint}</small> : null}
    </div>
  );
}
