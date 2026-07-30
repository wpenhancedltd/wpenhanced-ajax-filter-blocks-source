import * as Headless from '@headlessui/react'
import clsx from 'clsx'

export function Fieldset({ className, ...props }) {
  return (
    <Headless.Fieldset
      {...props}
      className={clsx(className, '*:data-[slot=text]:mt-1 [&>*+[data-slot=control]]:mt-6')}
    />
  )
}

export function Legend({ className, ...props }) {
  return (
    <Headless.Legend
      data-slot="legend"
      {...props}
      className={clsx(
        className,
        'text-base/6 font-semibold text-neutral-950 data-disabled:opacity-50 sm:text-sm/6 dark:text-white'
      )}
    />
  )
}

export function FieldGroup({ className, ...props }) {
  return <div data-slot="control" {...props} className={clsx(className, 'space-y-8')} />
}

export function Field({ className, ...props }) {
  return (
    <Headless.Field
      {...props}
      className={clsx(
        className,
        '[&>[data-slot=label]+[data-slot=control]]:mt-3',
        '[&>[data-slot=label]+[data-slot=description]]:mt-1',
        '[&>[data-slot=description]+[data-slot=control]]:mt-3',
        '[&>[data-slot=control]+[data-slot=description]]:mt-3',
        '[&>[data-slot=control]+[data-slot=error]]:mt-3',
        '*:data-[slot=label]:font-medium'
      )}
    />
  )
}

export function Label({ className, ...props }) {
  return (
    <Headless.Label
      data-slot="label"
      {...props}
      className={clsx(
        className,
        'relative text-base/10 font-bold text-neutral-950 select-none data-disabled:opacity-50 sm:text-sm/8 dark:text-white'
      )}
    />
  )
}

function descriptionLooksLikeHtml(value) {
  return typeof value === 'string' && /<[a-z][\s\S]*>/i.test(value)
}

const descriptionClassName =
  'pb-2 text-base/6 text-neutral-500 data-disabled:opacity-50 sm:text-sm/6 dark:text-neutral-400'

export function Description({ className, children, ...props }) {
  const classNames = clsx(className, descriptionClassName)

  // Headless.Description does not render HTML passed via dangerouslySetInnerHTML.
  // Use a native <p> with the same data-slot/classes as Headless so layout matches plain descriptions.
  if (typeof children === 'string' && descriptionLooksLikeHtml(children)) {
    return (
      <p
        data-slot="description"
        {...props}
        className={classNames}
        dangerouslySetInnerHTML={{ __html: children }}
      />
    )
  }

  return (
    <Headless.Description data-slot="description" {...props} className={classNames}>
      {children}
    </Headless.Description>
  )
}

export function ErrorMessage({ className, ...props }) {
  return (
    <Headless.Description
      data-slot="error"
      {...props}
      className={clsx(className, 'text-base/6 text-red-600 data-disabled:opacity-50 sm:text-sm/6 dark:text-red-500')}
    />
  )
}
