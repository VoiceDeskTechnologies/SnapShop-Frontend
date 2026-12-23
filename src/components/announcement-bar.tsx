import styles from './announcement-bar.module.css';

export function AnnouncementBar({ text, motion }: { text: string; motion: 'still' | 'scroll' }) {
  if (!text) return null;
  return <section className={styles.bar} aria-label="Store announcement">
    {motion === 'still' ? <p className={styles.still}>{text}</p> : <>
      <span className="sr-only">{text}</span>
      <div className={styles.viewport} aria-hidden="true">
        <div className={styles.track}>
          {[0, 1].map((group) => <div className={styles.group} key={group}>
            {[0, 1, 2].map((item) => <span key={item}>{text} <b aria-hidden="true">/</b></span>)}
          </div>)}
        </div>
      </div>
    </>}
  </section>;
}
