import ArrowLink from "@/components/common/ui/ArrowLink";
import TileGrid, { Tile, TileText, TileTitle } from "@/components/common/ui/TileGrid";
import { ABOUT_ECOSYSTEM } from "@/config/about";

import styles from "./EcosystemSites.module.scss";

/** The two Cal-Adapt sites side by side, each with a link to it. */
export default function EcosystemSites() {
  return (
    <TileGrid columns={2}>
      {ABOUT_ECOSYSTEM.sites.map(({ name, text, href, linkLabel }) => (
        <Tile key={name} className={styles.site}>
          <TileTitle level={3}>{name}</TileTitle>
          <TileText>{text}</TileText>
          <div className={styles.link}>
            <ArrowLink href={href}>{linkLabel}</ArrowLink>
          </div>
        </Tile>
      ))}
    </TileGrid>
  );
}
