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
  /** Without one, the text is centered on the page. */
  image?: PageHeroImage;
  /** The side the image takes next to the text. When they stack, it is always above. */
  imageSide?: "left" | "right";
}

/** The top of a landing page: an image beside its title and introduction, or above them on a phone.
 * Without an image, only the text. Goes first in a `Container` with `page` spacing. */
export default function PageHero({ title, intro, image, imageSide = "left" }: PageHeroProps) {
  return (
    <header
      className={clsx(
        styles.hero,
        image ? imageSide === "right" && styles.imageRight : styles.centered
      )}
    >
      {image ? (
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
          {image.caption ? (
            <figcaption className={styles.caption}>{image.caption}</figcaption>
          ) : null}
        </figure>
      ) : null}
      <div className={styles.text}>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.intro}>{intro}</p>
      </div>
    </header>
  );
}
