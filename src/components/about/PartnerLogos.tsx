import Icon, { type IconVariant } from "@/components/common/ui/Icon";

import styles from "./PartnerLogos.module.scss";

const PARTNERS: readonly { logo: IconVariant; name: string }[] = [
  { logo: "logoERA", name: "Eagle Rock Analytics" },
  { logo: "logoLBNL", name: "Lawrence Berkeley National Laboratory" },
  { logo: "logoCEC", name: "California Energy Commission" },
  { logo: "logoSIG", name: "Spatial Informatics Group" },
];

export default function PartnerLogos() {
  return (
    <div className={styles.logos}>
      {PARTNERS.map(({ logo, name }) => (
        <Icon key={logo} variant={logo} role="img" aria-label={name} />
      ))}
    </div>
  );
}
