import type { ReactNode, Ref } from 'react';
import { cx } from '@app/lib/cx';
import styles from './Layout.module.css';

/** The screen title block: one h1 and an optional line under it. */
export function PageIntro({
  title,
  children,
  titleRef,
  large,
  action,
}: {
  title: string;
  children?: ReactNode;
  /**
   * The page's main action (Book Now). Right under the title and line on a phone, full width;
   * beside the title from sm up. Never floating alone above the page.
   */
  action?: ReactNode;
  /** Booking steps move focus to the new heading. */
  titleRef?: Ref<HTMLHeadingElement>;
  /** Bigger title and line, for the stylist pages. */
  large?: boolean;
}) {
  return (
    <section
      className={cx(styles.intro, large && styles.introLarge, action != null && styles.withAction)}
    >
      <div className={styles.text}>
        <h1 ref={titleRef} tabIndex={titleRef ? -1 : undefined}>
          {title}
        </h1>
        {children ? <p>{children}</p> : null}
      </div>
      {action != null ? <div className={styles.action}>{action}</div> : null}
    </section>
  );
}

/**
 * The page-width column: centered, at most `--container-max` wide, with side gutters that only
 * exist on desktop. Components keep their own side padding, so on a phone this adds nothing.
 */
export function Container({
  children,
  className,
  as: Tag = 'div',
}: {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'main';
}) {
  return <Tag className={cx(styles.container, className)}>{children}</Tag>;
}

/** A readable single column (`--container-narrow`) for forms, recaps, confirmations and help. */
export function Narrow({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx(styles.narrow, className)}>{children}</div>;
}

/**
 * Choices on the left, and on desktop a sticky panel (summary and action) on the right. On a phone
 * and in a narrow window it is one column with the panel last, so the order never changes: the
 * panel comes after the choices in the DOM too, which keeps keyboard order the same as reading order.
 */
export function SplitLayout({ aside, children }: { aside: ReactNode; children: ReactNode }) {
  return (
    <div className={styles.split}>
      <div className={styles.splitMain}>{children}</div>
      <div className={styles.splitAside}>{aside}</div>
    </div>
  );
}

/**
 * A titled block of a screen, e.g. "Choose a day". `step` numbers it (the happy path reads 1, 2),
 * and `optional` marks a block she can skip, which also sits back visually. `large` is the
 * Book page's bigger heading.
 */
export function Section({
  title,
  step,
  optional,
  large,
  children,
  className,
}: {
  title: string;
  step?: number;
  optional?: boolean;
  large?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cx(styles.section, optional && styles.optional, large && styles.large, className)}
    >
      <h2>
        {step !== undefined ? (
          <span className={styles.step} aria-hidden="true">
            {step}
          </span>
        ) : null}
        {title}
        {optional ? (
          <>
            {' '}
            <span className={styles.optionalTag}>optional</span>
          </>
        ) : null}
      </h2>
      {children}
    </section>
  );
}

/** Quiet explanatory text for an empty list or panel. */
export function EmptyNote({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cx(styles.empty, className)}>{children}</p>;
}
