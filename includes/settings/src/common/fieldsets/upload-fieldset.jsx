// common/fieldsets/upload-fieldset.jsx
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Field, Label, Description } from '@/common/components/fieldset'
import { HelpModal } from '@/common/components/help-modal'
import { FileImage, FileText, UploadCloud } from 'lucide-react'
import { useSettingsForm } from '@/common/helpers/settings-form-context'
import { useShowIf } from '@/common/helpers/useShowIf'

/**
 * UploadFieldset (drop-in, context-aware)
 *
 * Props:
 * - id: string                                     // key in form context
 * - label?: string
 * - description?: string
 * - help?: string
 * - value?: File|null                              // controlled
 * - onChange?: (file: File|null) => void           // controlled
 * - allowed?: string                               // "img,pdf" or "png,jpeg,pdf,json" (default "img,pdf")
 * - maxSizeMB?: number                             // default 2
 * - showIf?: rule | (values)=>boolean
 * - resetOnHide?: true | null                      // true => undefined; otherwise set provided when hidden
 * - mountWhenHidden?: boolean                      // keep mounted but visually hidden/disabled
 * - ...props forwarded to <Field>
 */

// Mapping from friendly to accept/type
const FRIENDLY_TO_ACCEPT = {
  img: 'image/*',
  image: 'image/*',
  images: 'image/*',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
  webp: 'image/webp',
  pdf: 'application/pdf',
  json: 'application/json',
  csv: 'text/csv',
  txt: 'text/plain',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  zip: 'application/zip',
  mp4: 'video/mp4',
  mov: 'video/quicktime',
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
}

const FRIENDLY_LABELS = {
  img: 'Images',
  image: 'Images',
  images: 'Images',
  jpg: 'JPG',
  jpeg: 'JPEG',
  png: 'PNG',
  gif: 'GIF',
  webp: 'WEBP',
  pdf: 'PDF',
  json: 'JSON',
  csv: 'CSV',
  txt: 'Text',
  doc: 'Word',
  docx: 'Word',
  xls: 'Excel',
  xlsx: 'Excel',
  zip: 'ZIP',
  mp4: 'MP4',
  mov: 'MOV',
  mp3: 'MP3',
  wav: 'WAV',
}

function friendlyToAccept(allowed) {
  if (!allowed) return 'image/*,application/pdf'
  return allowed
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .map((f) => FRIENDLY_TO_ACCEPT[f] || f)
    .join(',')
}

function friendlyToLabel(allowed) {
  if (!allowed) return 'images, PDF'
  return allowed
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .map((f) => FRIENDLY_LABELS[f] || f.toUpperCase())
    .join(', ')
}

function isFileAllowed(file, allowed) {
  if (!file) return false
  const accept = friendlyToAccept(allowed)
  const allowedTypes = accept.split(',').map((s) => s.trim())
  return allowedTypes.some((type) => {
    if (type.endsWith('/*')) {
      return file.type.startsWith(type.slice(0, -1))
    }
    return file.type === type
  })
}

export function UploadFieldset({
  id,
  label,
  description,
  help,
  value,                 // controlled
  onChange,              // controlled
  allowed = 'img,pdf',
  maxSizeMB = 2,
  showIf,
  resetOnHide,
  mountWhenHidden = true,
  className,
  ...props
}) {
  const { values, setValue } = useSettingsForm()
  const visible = useShowIf(showIf)
  const wasVisible = useRef(visible)

  // Context / controlled / local fallback
  const ctxFile = id ? values?.[id] : undefined
  const isControlled = value !== undefined
  const [localFile, setLocalFile] = useState(null)
  const file = isControlled ? value : (id ? ctxFile : localFile)

  const [dragActive, setDragActive] = useState(false)
  const inputRef = useRef(null)
  const [previewUrl, setPreviewUrl] = useState(null)

  const accept = useMemo(() => friendlyToAccept(allowed), [allowed])
  const allowedLabel = useMemo(() => friendlyToLabel(allowed), [allowed])
  const maxBytes = useMemo(() => maxSizeMB * 1024 * 1024, [maxSizeMB])

  // Generate & cleanup preview URL
  useEffect(() => {
    if (file && typeof window !== 'undefined' && file instanceof File && file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
      return () => URL.revokeObjectURL(url)
    }
    setPreviewUrl(null)
  }, [file])

  // Reset when hiding (if requested)
  useEffect(() => {
    if (wasVisible.current && !visible && resetOnHide !== undefined) {
      const next = resetOnHide === true ? undefined : resetOnHide
      if (id) setValue(id, next)
      else if (!isControlled) {
        setLocalFile(next ?? null)
        onChange?.(next ?? null)
      }
    }
    wasVisible.current = visible
  }, [visible, resetOnHide, id, setValue, isControlled, onChange])

  const disabledAll = !visible && mountWhenHidden

  const write = (next) => {
    if (!isControlled && id) setValue(id, next)
    if (!id && !isControlled) setLocalFile(next)
    onChange?.(next)
  }

  const handleFile = (fileList) => {
    const picked = fileList && fileList[0]
    if (picked) {
      if (!isFileAllowed(picked, allowed)) {
        alert('File type not allowed. Allowed: ' + allowedLabel)
        return
      }
      if (picked.size > maxBytes) {
        const mb = (picked.size / (1024 * 1024)).toFixed(2)
        alert(`File is too large (${mb} MB). Max size: ${maxSizeMB} MB`)
        return
      }
      write(picked)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files)
    }
  }

  const handleChange = (e) => {
    handleFile(e.target.files)
  }

  const isImage = file && file.type?.startsWith?.('image/')
  const isPdf = file && file.type === 'application/pdf'

  return (
    <Field
      className={className}
      hidden={showIf && !visible}
      aria-hidden={showIf && !visible}
      {...props}
    >
      <div className="flex items-center gap-2">
        {label && (
          <Label htmlFor={id}>
            {label}
            <HelpModal label={label} help={help} />
          </Label>
        )}
      </div>

      {description && <Description>{description}</Description>}

      <div
        className={`max-w-lg mt-2 flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-6 transition-colors text-center ${
          dragActive
            ? 'border-indigo-600 bg-indigo-50 dark:border-indigo-500 dark:bg-neutral-900'
            : 'border-gray-300 bg-gray-50 hover:border-indigo-400 dark:border-neutral-700 dark:bg-neutral-900 dark:hover:border-indigo-400'
        } ${disabledAll ? 'opacity-60 pointer-events-none' : ''}`}
        tabIndex={0}
        onDragOver={(e) => {
          e.preventDefault()
          if (!disabledAll) setDragActive(true)
        }}
        onDragLeave={(e) => {
          e.preventDefault()
          if (!disabledAll) setDragActive(false)
        }}
        onDrop={handleDrop}
        aria-label="Upload file"
        style={{ minHeight: 180 }}
      >
        <input
          id={id}
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={handleChange}
          disabled={disabledAll}
        />

        {!file && (
          <label
            htmlFor={id}
            className="w-full flex flex-col items-center cursor-pointer"
          >
            <UploadCloud className="w-10 h-10 text-gray-400 mb-3 dark:text-neutral-500" />
            <div className="mb-1 text-base font-bold text-gray-700 dark:text-white">Upload file</div>
            <div className="text-xs text-gray-400 mb-1 dark:text-neutral-400">Click or drag file to upload</div>
            <div className="text-xs text-gray-400 dark:text-neutral-400">
              Allowed: <b className="text-gray-600 dark:text-white">{allowedLabel}</b>
            </div>
            <div className="text-xs text-gray-400 dark:text-neutral-400">
              Max size <b className="text-gray-600 dark:text-white">{maxSizeMB}MB</b>
            </div>
          </label>
        )}

        {file && (
          <div className="flex flex-col items-center w-full">
            {isImage && previewUrl && (
              <img
                src={previewUrl}
                alt={file.name}
                className="max-h-48 rounded-lg mx-auto mb-2"
                style={{ maxWidth: 200 }}
              />
            )}
            {isPdf && (
              <FileText className="w-10 h-10 text-indigo-600 mb-2 dark:text-indigo-400" />
            )}
            {!isImage && !isPdf && (
              <FileImage className="w-10 h-10 text-gray-400 mb-2 dark:text-neutral-500" />
            )}

            <div className="text-sm font-medium text-gray-900 dark:text-white">{file.name}</div>

            <div className="mt-2 flex items-center gap-3">
              <button
                type="button"
                className="text-xs text-red-500 underline dark:text-red-400"
                onClick={() => write(null)}
                disabled={disabledAll}
              >
                Remove
              </button>
              <button
                type="button"
                className="text-xs underline text-indigo-600 dark:text-indigo-400"
                onClick={() => inputRef.current?.click()}
                disabled={disabledAll}
              >
                Replace
              </button>
            </div>
          </div>
        )}
      </div>
    </Field>
  )
}