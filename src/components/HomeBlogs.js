import Link from 'next/link';
import { HiOutlineArrowUpRight, HiOutlineClock } from 'react-icons/hi2';
import { PiBookmarkSimpleDuotone, PiQuotesDuotone } from 'react-icons/pi';
import { getHighlight, getHighlightCards } from '../data/highlights';
import styles from './HomeBlogs.module.css';

const FEATURED = getHighlightCards({ limit: 8 }).map((card, index) => {
  const article = getHighlight(card.slug);
  return {
    ...card,
    author: article?.author || 'Box Studio Editorial',
    excerpt:
      article?.subtitle ||
      article?.intro?.[0] ||
      'Practical packaging notes for brands planning custom printed boxes.',
    readMins: 4 + (index % 4),
  };
});

const LAYOUT = [
  { item: FEATURED[0], variant: 'image', slot: 'a' },
  { item: FEATURED[1], variant: 'imageTall', slot: 'b' },
  { item: FEATURED[2], variant: 'quote', slot: 'c' },
  { item: FEATURED[3], variant: 'soft', slot: 'd' },
  { item: FEATURED[4], variant: 'note', slot: 'e' },
  { item: FEATURED[5], variant: 'overlay', slot: 'f' },
  { item: FEATURED[6], variant: 'imageCta', slot: 'g' },
  { item: FEATURED[7], variant: 'spotlight', slot: 'h' },
].filter((entry) => entry.item);

function ImageCard({ item, tall = false, withCta = false }) {
  return (
    <Link
      href={item.href}
      className={`${styles.card} ${styles.imageCard} ${tall ? styles.imageTall : ''}`.trim()}
    >
      <div className={styles.media}>
        <img src={item.image} alt={item.alt} loading="lazy" decoding="async" />
      </div>
      <div className={styles.body}>
        {!withCta ? <span className={styles.tag}>Packaging</span> : null}
        <h3>{item.title}</h3>
        <p>{item.excerpt}</p>
        {withCta ? (
          <span className={styles.primaryCta}>View article</span>
        ) : (
          <div className={styles.meta}>
            <span className={styles.authorAvatar} aria-hidden="true">
              BS
            </span>
            <span className={styles.author}>{item.author}</span>
            <span className={styles.read}>
              <HiOutlineClock />
              {item.readMins} min
            </span>
          </div>
        )}
      </div>
    </Link>
  );
}

function QuoteCard({ item }) {
  return (
    <Link href={item.href} className={`${styles.card} ${styles.quoteCard}`}>
      <div className={styles.quoteTop}>
        <span className={styles.quoteAuthor}>
          <span className={styles.authorAvatar} aria-hidden="true">
            BS
          </span>
          {item.author}
        </span>
        <PiQuotesDuotone aria-hidden="true" />
      </div>
      <p className={styles.quoteText}>{item.excerpt}</p>
      <span className={styles.quoteLink}>
        Read note
        <HiOutlineArrowUpRight />
      </span>
    </Link>
  );
}

function SoftCard({ item }) {
  return (
    <Link href={item.href} className={`${styles.card} ${styles.softCard}`}>
      <p className={styles.kicker}>Box Studio</p>
      <h3>{item.title}</h3>
      <p>{item.excerpt}</p>
      <div className={styles.softBar}>
        <span className={styles.bookmark} aria-hidden="true">
          <PiBookmarkSimpleDuotone />
        </span>
        <span className={styles.softCta}>
          Read
          <HiOutlineArrowUpRight />
        </span>
      </div>
    </Link>
  );
}

function NoteCard({ item }) {
  return (
    <Link href={item.href} className={`${styles.card} ${styles.noteCard}`}>
      <div className={styles.noteTop}>
        <span>{item.author.toUpperCase()}</span>
        <HiOutlineArrowUpRight aria-hidden="true" />
      </div>
      <p>{item.excerpt}</p>
      <span className={styles.noteLink}>Open update</span>
    </Link>
  );
}

function OverlayCard({ item }) {
  return (
    <Link href={item.href} className={`${styles.card} ${styles.overlayCard}`}>
      <img src={item.image} alt={item.alt} loading="lazy" decoding="async" />
      <div className={styles.overlay}>
        <h3>{item.title}</h3>
        <p>{item.excerpt}</p>
        <span className={styles.overlayCta}>View article</span>
      </div>
    </Link>
  );
}

function SpotlightCard({ item }) {
  return (
    <Link href={item.href} className={`${styles.card} ${styles.spotlightCard}`}>
      <div className={styles.spotlightAvatar} aria-hidden="true">
        BS
      </div>
      <h3>{item.author}</h3>
      <p className={styles.handle}>@boxstudio</p>
      <p className={styles.spotlightQuote}>{item.excerpt}</p>
      <span className={styles.noteLink}>Read the full note</span>
    </Link>
  );
}

function BlogCard({ item, variant }) {
  if (variant === 'quote') return <QuoteCard item={item} />;
  if (variant === 'soft') return <SoftCard item={item} />;
  if (variant === 'note') return <NoteCard item={item} />;
  if (variant === 'overlay') return <OverlayCard item={item} />;
  if (variant === 'spotlight') return <SpotlightCard item={item} />;
  if (variant === 'imageTall') return <ImageCard item={item} tall />;
  if (variant === 'imageCta') return <ImageCard item={item} withCta />;
  return <ImageCard item={item} />;
}

function MobileSimpleCard({ item }) {
  return (
    <Link href={item.href} className={styles.mobileCard}>
      <div className={styles.mobileMedia}>
        <img src={item.image} alt="" loading="lazy" decoding="async" />
      </div>
      <div className={styles.mobileBody}>
        <h3>{item.title}</h3>
        <p>{item.excerpt}</p>
      </div>
    </Link>
  );
}

export default function HomeBlogs() {
  const mobileItems = FEATURED.slice(0, 4);

  return (
    <section className={styles.section} aria-labelledby="home-blogs-heading">
      <div className={styles.inner}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>From the journal</p>
          <h2 id="home-blogs-heading">Packaging notes worth reading</h2>
          <p className={styles.lead}>
            Structure, print, finishing, and shelf presence — short updates for brands planning
            custom packaging boxes.
          </p>
        </header>

        <div className={styles.collage}>
          {LAYOUT.filter((entry) => entry.item).map(({ item, variant, slot }) => (
            <article key={item.slug} className={`${styles.cell} ${styles[`slot${slot.toUpperCase()}`]}`}>
              <BlogCard item={item} variant={variant} />
            </article>
          ))}
        </div>

        <ul className={styles.mobileList}>
          {mobileItems.map((item) => (
            <li key={item.slug}>
              <MobileSimpleCard item={item} />
            </li>
          ))}
        </ul>

        <div className={styles.footer}>
          <Link href="/updates" className={styles.allLink}>
            Browse all updates
            <HiOutlineArrowUpRight />
          </Link>
        </div>
      </div>
    </section>
  );
}
