import type { Genre } from "../model/catalog";
import styles from "./genre-badge.module.css";

export function GenreBadge({ genre, children }: { genre: Genre; children: string }) {
  return <span className={styles.badge} data-genre={genre}>{children}</span>;
}
