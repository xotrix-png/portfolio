import styles from "./Services.module.css";

/** Colour the parentheses oxblood and keep the spaces around them. */
export function OxText({ text }: { text: string }) {
  const match = text.match(/^(\(\s*)([\s\S]*?)(\s*\))([\s\S]*)$/);
  if (!match) return text;
  return (
    <>
      <span className={styles.ox}>{match[1]}</span>
      {match[2]}
      <span className={styles.ox}>{match[3]}</span>
      {match[4]}
    </>
  );
}