import Badge from "@/components/common/ui/Badge";
import Icon from "@/components/common/ui/Icon";
import Link from "@/components/common/ui/Link";
import {
  FOOTER_CONTACT_EMAIL,
  isBetaLink,
  navLinks,
  type SiteMapColumn,
  siteMapColumns,
} from "@/config/navigation";

import FooterLink from "./FooterLink";

import styles from "./Footer.module.scss";

function FooterColumn({ column }: { column: SiteMapColumn }) {
  return (
    <div className={styles.column}>
      <h2 className={styles.columnHeading}>{column.label}</h2>
      <ul className={styles.list}>
        {column.links.map((link) => (
          <li key={link.id}>
            <span>
              <FooterLink link={link} />
              {isBetaLink(link) ? <Badge className={styles.badge}>Beta</Badge> : null}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.top}>
          <div className={styles.brand}>
            <Link className={styles.logoLink} href={navLinks.home.href} aria-label="Cal-Adapt home">
              <Icon className={styles.logo} variant="logoCalAdapt" />
            </Link>
            <Link className={styles.email} href={`mailto:${FOOTER_CONTACT_EMAIL}`}>
              {FOOTER_CONTACT_EMAIL}
            </Link>
          </div>
          <nav className={styles.sitemap} aria-label="Footer navigation">
            {siteMapColumns.map((column) => (
              <FooterColumn key={column.id} column={column} />
            ))}
          </nav>
        </div>

        <div className={styles.credit}>
          <p className={styles.creditText}>
            Cal-Adapt was developed by Eagle Rock Analytics and the Geospatial Innovation Facility
            at the University of California, Berkeley, with support from the Lawrence Berkeley
            National Lab and the Spatial Informatics Group. The California Energy Commission
            provided funding and advisory oversight.
          </p>
          <div className={styles.logos}>
            <Icon variant="logoERA" aria-label="Eagle Rock Analytics" />
            <Icon variant="logoSIG" aria-label="Spatial Informatics Group" />
            <Icon variant="logoLBNL" aria-label="Lawrence Berkeley National Lab" />
            <Icon variant="logoCEC" aria-label="California Energy Commission" />
          </div>
        </div>
      </div>
    </footer>
  );
}
