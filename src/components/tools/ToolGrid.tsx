import { useId } from "react";

import { ArrowRight } from "lucide-react";

import Badge from "@/components/common/ui/Badge";
import Link from "@/components/common/ui/Link";
import ToolIcon from "@/components/common/ui/ToolIcon";
import { isBetaLink } from "@/config/navigation";
import { TOOL_PLACEHOLDER, type ToolGroup, type ToolPage } from "@/config/tools";

import styles from "./ToolGrid.module.scss";

interface TitleCardProps {
  id?: string;
  heading: string;
  text?: string;
}

/** A shaded cell that is not a link. */
function TitleCard({ id, heading, text }: TitleCardProps) {
  return (
    <div className={styles.titleCard}>
      <h3 id={id} className={styles.heading}>
        {heading}
      </h3>
      {text ? <p className={styles.text}>{text}</p> : null}
    </div>
  );
}

/** Keeps the badge on the same line as the label's last word. */
function BetaLabel({ label }: { label: string }) {
  const lastWord = label.lastIndexOf(" ") + 1;
  return (
    <>
      {label.slice(0, lastWord)}
      <span className={styles.noWrap}>
        {label.slice(lastWord)} <Badge>Beta</Badge>
      </span>
    </>
  );
}

function ToolCell({ tool }: { tool: ToolPage }) {
  return (
    <li className={styles.cell}>
      <div className={styles.top}>
        <span className={styles.icon}>
          <ToolIcon id={tool.id} size={18} />
        </span>
        <ArrowRight className={styles.arrow} size={20} strokeWidth={1.5} aria-hidden />
      </div>
      <h4 className={styles.title}>
        <Link href={tool.href} className={styles.link}>
          {isBetaLink(tool) ? <BetaLabel label={tool.label} /> : tool.label}
        </Link>
      </h4>
      <p className={styles.text}>{tool.description ?? TOOL_PLACEHOLDER}</p>
      {tool.shortcuts ? (
        <ul className={styles.packages} aria-label="Data packages">
          {tool.shortcuts.map((shortcut) => (
            <li key={shortcut.id}>
              <Link href={shortcut.href} className={styles.package}>
                {shortcut.label}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}

interface ToolGridProps {
  group: ToolGroup;
  note?: { heading: string; text: string };
}

/** A group's title card, its tools, and a card to end on if there is a note. */
export default function ToolGrid({ group, note }: ToolGridProps) {
  const headingId = useId();
  return (
    <div className={styles.grid}>
      <TitleCard id={headingId} heading={group.heading} text={group.text} />
      {/* Safari needs the role, because the list has no bullets. */}
      <ul role="list" className={styles.tools} aria-labelledby={headingId}>
        {group.tools.map((tool) => (
          <ToolCell key={tool.id} tool={tool} />
        ))}
      </ul>
      {note ? <TitleCard heading={note.heading} text={note.text} /> : null}
    </div>
  );
}
