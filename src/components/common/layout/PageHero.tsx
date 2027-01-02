import clsx from "clsx";

import styles from "./PageHero.module.scss";

interface PageHeroImage {
  webp: string;
  /** A PNG or JPEG for browsers without WebP. */
  fallback: string;
  alt: string;
  width: number;
  height: number;
  /** A short label under the image. */
  caption?: string;
}

interface PageHeroProps {
  title: string;
  intro: string;
  image: PageHeroImage;
  /** The side the image takes next to the text. When they stack, it is always above. */
  imageSide?: "left" | "right";
}

/** The top of a landing page: an image beside its title and introduction, or above them on a phone.
 * Goes first in a `Container` with `page` spacing. */
export default function PageHero({ title, intro, image, imageSide = "left" }: PageHeroProps) {
  return (
    <header className={clsx(styles.hero, imageSide === "right" && styles.imageRight)}>
      <figure className={styles.figure}>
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
        {image.caption ? <figcaption className={styles.caption}>{image.caption}</figcaption> : null}
      </figure>
      <div className={styles.text}>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.intro}>{intro}</p>
      </div>
    </header>
  );
}
