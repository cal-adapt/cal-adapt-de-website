interface ResultCountProps {
  count: number;
  total: number;
  /** What is being counted, in the plural. */
  noun: string;
}

/** Tells screen readers how many entries a list shows each time its filters change. */
export default function ResultCount({ count, total, noun }: ResultCountProps) {
  return (
    <p className="sr-only" aria-live="polite">
      {count === total ? `${total} ${noun}` : `${count} of ${total} ${noun}`}
    </p>
  );
}
