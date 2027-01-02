import clsx from "clsx";

import styles from "./PageHero.module.scss";

interface PageHeroPicture {
  webp: string;
  /** A PNG or JPEG for browsers without WebP. */
  fallback: string;
  width: number;
  height: number;
}

interface PageHeroImage extends PageHeroPicture {
  alt: string;
  /** A short label under the image. */
  caption?: string;
}

interface PageHeroProps {
  title: string;
  intro?: string;
  /** Without one, the text is centered on the page. */
  image?: PageHeroImage;
  /** The side the image takes next to the text. When they stack, it is always above. */
  imageSide?: "left" | "right";
  /** A decorative picture behind a centered title. */
  backdrop?: PageHeroPicture;
}

function HeroPicture({
  picture,
  alt,
  className,
}: {
  picture: PageHeroPicture;
  alt: string;
  className: string;
}) {
  return (
    <picture>
      <source srcSet={picture.webp} type="image/webp" />
      <img
        src={picture.fallback}
        alt={alt}
        width={picture.width}
        height={picture.height}
        fetchPriority="high"
        className={className}
      />
    </picture>
  );
}

/** The top of a landing page: an image beside its title and introduction, or above them on a phone.
 * Without an image, only the text. Goes first in a `Container` with `page` spacing. */
export default function PageHero({
  title,
  intro,
  image,
  imageSide = "left",
  backdrop,
}: PageHeroProps) {
  return (
    <header
      className={clsx(
        styles.hero,
        image ? imageSide === "right" && styles.imageRight : styles.centered,
        backdrop && styles.withBackdrop
      )}
    >
      {image ? (
        <figure className={styles.figure}>
          <HeroPicture picture={image} alt={image.alt} className={styles.image} />
          {image.caption ? (
            <figcaption className={styles.caption}>{image.caption}</figcaption>
          ) : null}
        </figure>
      ) : null}
      {backdrop ? <HeroPicture picture={backdrop} alt="" className={styles.backdrop} /> : null}
      <div className={styles.text}>
        <h1 className={styles.title}>{title}</h1>
        {intro ? <p className={styles.intro}>{intro}</p> : null}
      </div>
    </header>
  );
}
