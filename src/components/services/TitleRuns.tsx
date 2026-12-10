import type { TextRun } from "@/content/services";
import { Em } from "@/components/ui/Em";

export function TitleRuns({ runs }: { runs: TextRun[] }) {
  return runs.map((run, i) =>
    run.em ? <Em key={i}>{run.text}</Em> : <span key={i}>{run.text}</span>
  );
}