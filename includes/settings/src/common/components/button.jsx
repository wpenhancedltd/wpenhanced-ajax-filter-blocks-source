import * as Headless from '@headlessui/react'
import clsx from 'clsx'
import React, { forwardRef } from 'react'
import { Link } from './link'

const styles = {
  base: [
    // Base
    'relative isolate inline-flex items-baseline justify-center gap-x-2 rounded-lg border text-base/6 font-semibold',
    // Sizing (Tailwind 3–compatible; v4 calc(--spacing(...)) does not apply here)
    'px-4 py-2.5 sm:px-3.5 sm:py-2 sm:text-sm/6',
    // Focus
    'focus:not-data-focus:outline-hidden data-focus:outline-2 data-focus:outline-offset-2 data-focus:outline-blue-500',
    // Disabled
    'data-disabled:opacity-50',
    // Icon
    '*:data-[slot=icon]:-mx-0.5 *:data-[slot=icon]:my-0.5 *:data-[slot=icon]:size-5 *:data-[slot=icon]:shrink-0 *:data-[slot=icon]:self-center *:data-[slot=icon]:text-(--btn-icon) sm:*:data-[slot=icon]:my-1 sm:*:data-[slot=icon]:size-4 forced-colors:[--btn-icon:ButtonText] forced-colors:data-hover:[--btn-icon:ButtonText]',
  ],
  solid: [
    // Tailwind 3–compatible solid buttons (v4 bg-(--btn-*) / var(--color-*) does not apply here)
    'border-transparent shadow-sm',
    'data-disabled:opacity-50 data-disabled:shadow-none',
  ],
  outline: [
    // Base
    'border-neutral-950/10 text-neutral-950 data-active:bg-neutral-950/2.5 data-hover:bg-neutral-950/2.5',
    // Dark mode
    'dark:border-white/15 dark:text-white dark:[--btn-bg:transparent] dark:data-active:bg-white/5 dark:data-hover:bg-white/5',
    // Icon
    '[--btn-icon:var(--color-neutral-500)] data-active:[--btn-icon:var(--color-neutral-700)] data-hover:[--btn-icon:var(--color-neutral-700)] dark:data-active:[--btn-icon:var(--color-neutral-400)] dark:data-hover:[--btn-icon:var(--color-neutral-400)]',
  ],
  plain: [
    // Base
    'border-transparent text-neutral-950 data-active:bg-neutral-950/5 data-hover:bg-neutral-950/5',
    // Dark mode
    'dark:text-white dark:data-active:bg-white/10 dark:data-hover:bg-white/10',
    // Icon
    '[--btn-icon:var(--color-neutral-500)] data-active:[--btn-icon:var(--color-neutral-700)] data-hover:[--btn-icon:var(--color-neutral-700)] dark:[--btn-icon:var(--color-neutral-500)] dark:data-active:[--btn-icon:var(--color-neutral-400)] dark:data-hover:[--btn-icon:var(--color-neutral-400)]',
  ],
  colors: {
    'dark/zinc': [
      'text-white bg-neutral-900 hover:bg-neutral-800 active:bg-neutral-900',
      'dark:bg-neutral-600 dark:hover:bg-neutral-500',
    ],
    light: [
      'text-neutral-950 bg-white border-neutral-950/10 hover:bg-neutral-50',
      'dark:text-white dark:bg-neutral-800 dark:hover:bg-neutral-700',
    ],
    'dark/white': [
      'text-white bg-neutral-900 hover:bg-neutral-800',
      'dark:text-neutral-950 dark:bg-white dark:hover:bg-neutral-100',
    ],
    dark: [
      'text-white bg-neutral-900 hover:bg-neutral-800',
      'dark:bg-neutral-800 dark:hover:bg-neutral-700',
    ],
    white: [
      'text-neutral-950 bg-white border-neutral-950/10 hover:bg-neutral-50',
    ],
    zinc: [
      'text-white bg-neutral-600 hover:bg-neutral-500',
    ],
    indigo: [
      'text-white bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700',
      'dark:bg-indigo-500 dark:hover:bg-indigo-400',
    ],
    cyan: [
      'text-cyan-950 bg-cyan-300 hover:bg-cyan-200',
    ],
    red: [
      'text-white bg-red-600 hover:bg-red-500 active:bg-red-700',
    ],
    orange: [
      'text-white bg-orange-500 hover:bg-orange-400',
    ],
    amber: [
      'text-amber-950 bg-amber-400 hover:bg-amber-300',
    ],
    yellow: [
      'text-yellow-950 bg-yellow-300 hover:bg-yellow-200',
    ],
    lime: [
      'text-lime-950 bg-lime-300 hover:bg-lime-200',
    ],
    green: [
      'text-white bg-green-600 hover:bg-green-500',
    ],
    emerald: [
      'text-white bg-emerald-600 hover:bg-emerald-500',
    ],
    teal: [
      'text-white bg-teal-600 hover:bg-teal-500',
    ],
    sky: [
      'text-white bg-sky-500 hover:bg-sky-400',
    ],
    blue: [
      'text-white bg-blue-600 hover:bg-blue-500',
    ],
    violet: [
      'text-white bg-violet-500 hover:bg-violet-400',
    ],
    purple: [
      'text-white bg-purple-500 hover:bg-purple-400',
    ],
    fuchsia: [
      'text-white bg-fuchsia-500 hover:bg-fuchsia-400',
    ],
    pink: [
      'text-white bg-pink-500 hover:bg-pink-400',
    ],
    rose: [
      'text-white bg-rose-500 hover:bg-rose-400',
    ],
  },
}

export const Button = forwardRef(function Button({ color, outline, plain, className, children, ...props }, ref) {
  let classes = clsx(
    className,
    styles.base,
    outline ? styles.outline : plain ? styles.plain : clsx(styles.solid, styles.colors[color ?? 'dark/zinc'])
  )

  return 'href' in props ? (
    <Link {...props} className={classes} ref={ref}>
      <TouchTarget>{children}</TouchTarget>
    </Link>
  ) : (
    <Headless.Button
      {...props}
      className={clsx(classes, 'cursor-pointer data-disabled:cursor-not-allowed')}
      ref={ref}
    >
      <TouchTarget>{children}</TouchTarget>
    </Headless.Button>
  )
})

/**
 * Expand the hit area to at least 44×44px on touch devices
 */
export function TouchTarget({ children }) {
  return (
    <>
      <span
        className="absolute top-1/2 left-1/2 size-[max(100%,2.75rem)] -translate-x-1/2 -translate-y-1/2 pointer-fine:hidden"
        aria-hidden="true"
      />
      {children}
    </>
  )
}
