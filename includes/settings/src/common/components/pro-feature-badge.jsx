import React, { useState } from 'react'

import { Button } from '@/common/components/button'
import {
  Dialog,
  DialogActions,
  DialogDescription,
  DialogTitle,
} from '@/common/components/dialog'

/**
 * Compact PRO badge; full details and upgrade link open in a modal.
 * Hide or replace via filter from plugin-specific pages when the user has Pro.
 *
 * @param {string} [upgradeUrl] - If omitted, the Upgrade button is not shown (Close only).
 */
export function ProFeatureBadge({ title, description, upgradeUrl }) {
  const [open, setOpen] = useState(false)
  const url = (upgradeUrl ?? '').trim()

  const modalTitle = title?.trim() || 'Pro feature'
  const modalDescription =
    description?.trim() || 'This setting is available in the Pro edition.'

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${modalTitle} — Pro feature, open details`}
        className="inline-flex shrink-0 items-center rounded-md bg-indigo-600 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm outline-none hover:bg-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:bg-indigo-500 dark:hover:bg-indigo-400 dark:focus-visible:ring-offset-neutral-900"
      >
        PRO
      </button>

      <Dialog open={open} onClose={() => setOpen(false)} size="md">
        <DialogTitle>{modalTitle}</DialogTitle>
        <DialogDescription>{modalDescription}</DialogDescription>
        <DialogActions>
          <Button type="button" plain onClick={() => setOpen(false)}>
            Close
          </Button>
          {url ? (
            <Button
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              color="indigo"
              className="!no-underline !bg-blue-600 !text-white hover:!bg-blue-700 dark:!bg-blue-600 dark:hover:!bg-blue-500"
            >
              Upgrade
            </Button>
          ) : null}
        </DialogActions>
      </Dialog>
    </>
  )
}
