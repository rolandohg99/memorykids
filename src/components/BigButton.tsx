"use client";

import Link from "next/link";
import { sfx } from "@/lib/audio";
import type { ReactNode } from "react";

interface Props {
  href?: string;
  onClick?: () => void;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  disabled?: boolean;
}

/** Botón grande estilo Duolingo, accesible y táctil, como enlace o botón. */
export default function BigButton({ href, onClick, children, className = "", ariaLabel, disabled }: Props) {
  const classes = `btn-3d flex min-h-[64px] items-center justify-center gap-3 px-6 py-4 text-xl md:text-2xl ${
    disabled ? "opacity-50 pointer-events-none" : ""
  } ${className}`;

  const handleClick = () => {
    sfx.click();
    onClick?.();
  };

  if (href && !disabled) {
    return (
      <Link href={href} className={classes} aria-label={ariaLabel} onClick={() => sfx.click()}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" className={classes} aria-label={ariaLabel} onClick={handleClick} disabled={disabled}>
      {children}
    </button>
  );
}
