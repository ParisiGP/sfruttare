import type { ReactNode } from "react";

import Link from "next/link";

import styles from "./LinkButton.module.css";

type LinkButtonProps = {
  children: ReactNode;
  href?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
  /** Link para outro site: abre em nova aba. */
  externo?: boolean;
};

export function LinkButton({
  children,
  href,
  type = "button",
  disabled,
  className,
  externo,
}: LinkButtonProps) {
  const classes =
    `${styles.button} ${className ?? ""}`;

  if (href && externo) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={classes}
      >
        {children}
      </a>
    );
  }

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      className={classes}
    >
      {children}
    </button>
  );
}
