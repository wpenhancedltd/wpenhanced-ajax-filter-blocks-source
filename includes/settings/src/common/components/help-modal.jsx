import React, { useMemo, useState } from 'react'
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import { CircleHelp } from 'lucide-react'

export function HelpModal({
  label,
  help,
  iconClassName = "size-4",
  buttonClassName = "",
  buttonTop = 5,
  ...props
}) {
  const [open, setOpen] = useState(false)
  const buttonTopValue = useMemo(() => (typeof buttonTop === 'number' ? `${buttonTop}px` : String(buttonTop)), [buttonTop])
  if (!help) return null

  return (
    <>
      <button
        type="button"
        aria-label="Show help"
        onClick={() => setOpen(true)}
        style={{ top: buttonTopValue }}
        className={`absolute right-[-25px] inline-flex items-center justify-center rounded-full p-1 text-gray-400 hover:text-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${buttonClassName}`}
        tabIndex={0}
      >
        <CircleHelp className={iconClassName} />
      </button>
      <Dialog open={open} onClose={setOpen} className="relative z-999">
        <DialogBackdrop
          transition
          className="fixed inset-0 bg-gray-500/75 transition-opacity data-[closed]:opacity-0 data-[enter]:duration-300 data-[leave]:duration-200 data-[enter]:ease-out data-[leave]:ease-in"
        />
        <div className="fixed inset-0 z-999 w-screen overflow-y-auto">
          <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
            <DialogPanel
              transition
              className="relative transform overflow-hidden rounded-lg bg-white px-4 pb-4 pt-5 text-left shadow-xl transition-all data-[closed]:translate-y-4 data-[closed]:opacity-0 data-[enter]:duration-300 data-[leave]:duration-200 data-[enter]:ease-out data-[leave]:ease-in sm:my-8 sm:w-full sm:max-w-lg sm:p-6 data-[closed]:sm:translate-y-0 data-[closed]:sm:scale-95"
            >
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 flex items-center justify-center rounded-full bg-indigo-100 size-10">
                  <CircleHelp className="size-6 text-indigo-600" />
                </div>
                <div>
                  <DialogTitle as="h3" className="text-base font-semibold text-gray-900">
                    {label}
                  </DialogTitle>
                  <div className="mt-2">
                    <div className="text-sm text-gray-500" dangerouslySetInnerHTML={{ __html: help }} />
                  </div>
                </div>
              </div>
              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="inline-flex justify-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
                >
                  Close
                </button>
              </div>
            </DialogPanel>
          </div>
        </div>
      </Dialog>
    </>
  )
}
