import styles from "./PageHero.module.scss";

interface PageHeroProps {
  title: string;
  intro: string;
  image: {
    webp: string;
    /** A PNG or JPEG for browsers without WebP. */
    fallback: string;
    alt: string;
    width: number;
    height: number;
  };
}

/** The top of a landing page: an image beside its title and introduction, or above them on a phone.
 * Goes first in a `Container` with `page` spacing. */
export default function PageHero({ title, intro, image }: PageHeroProps) {
  return (
    <header className={styles.hero}>
      <picture>
        <source srcSet={image.webp} type="image/webp" />
        <img
          src={image.fallback}
          alt={image.alt}
          width={image.width}
          height={image.height}
          fetchPriority="high"
          className={styles.image}
        />
      </picture>
      <div className={styles.text}>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.intro}>{intro}</p>
      </div>
    </header>
  );
}
