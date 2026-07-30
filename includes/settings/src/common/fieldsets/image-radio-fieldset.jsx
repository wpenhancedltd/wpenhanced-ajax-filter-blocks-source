import React, { useMemo } from 'react'
import { HelpModal } from '@/common/components/help-modal'
import { Field, Label } from '@/common/components/fieldset'
import { useSettingsForm } from '@/common/helpers/settings-form-context'

/** Classic ePanel purple — matches #epanel p.inputs.image-radio.checked */
const IMAGE_RADIO_BORDER_SELECTED = '#7e3bd0'

/**
 * Classic BodyCommerce image_radio — radio input + selectable image preview.
 */
export function getPluginAssetUrl(path) {
  const fromInline =
    typeof window !== 'undefined' && window.diviEngineApiSettings?.pluginAssetUrl
      ? String(window.diviEngineApiSettings.pluginAssetUrl)
      : ''
  const fromSettings =
    typeof window !== 'undefined' && window.diviEngineApiSettings?.settingsUrl
      ? String(window.diviEngineApiSettings.settingsUrl)
      : ''
  const base = (fromInline || fromSettings).replace(/\/?$/, '/')
  const rel = String(path ?? '').trim()
  if (!rel) return ''
  if (/^https?:\/\//i.test(rel)) return rel
  return `${base}${rel.replace(/^\//, '')}`
}

/** @param {string} slug */
function labelFromSlug(slug) {
  if (!slug) return ''
  return slug
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

/**
 * @param {string} fieldKey
 * @param {Record<string, unknown>} meta
 * @param {number} count
 */
export function imageRadioColsForField(fieldKey, meta, count) {
  if (fieldKey === 'cart_custom_icon_number_style') {
    return Math.min(2, count || 2)
  }
  if (fieldKey === 'sharing_icon_style') {
    return Math.min(3, count || 3)
  }
  if (meta?.tab === 'carticon') {
    return Math.min(7, count || 7)
  }
  if (meta?.tab === 'badges') {
    return Math.min(6, count || 6)
  }
  return Math.min(4, count || 4)
}

/**
 * Classic image_radio preview sizing (e.g. sharing icons use height 40px, full width).
 * @param {Record<string, unknown>} meta
 * @param {string} [fieldKey]
 * @returns {React.CSSProperties}
 */
export function imageRadioStyleFromMeta(meta, fieldKey = '') {
  if (fieldKey === 'sharing_icon_style') {
    return {
      width: 'auto',
      height: '40px',
      maxWidth: '100%',
      objectFit: 'contain',
    }
  }

  const previewHeight =
    typeof meta?.preview_height === 'string' && meta.preview_height.trim()
      ? meta.preview_height.trim()
      : ''

  if (previewHeight) {
    return {
      width: 'auto',
      height: previewHeight,
      maxWidth: '100%',
      objectFit: 'contain',
    }
  }

  const carticonOrBadge = meta?.tab === 'carticon' || meta?.tab === 'badges'
  if (carticonOrBadge || fieldKey === 'cart_custom_icon_number_style') {
    return { width: 'auto', height: 25, maxWidth: 96, objectFit: 'contain' }
  }

  return { width: 'auto', height: 'auto', maxWidth: 140, maxHeight: 96, objectFit: 'contain' }
}

/** @param {Record<string, unknown>} meta */
export function imageRadioUsesFullPreview(meta) {
  return typeof meta?.preview_height === 'string' && meta.preview_height.trim() !== ''
}

/**
 * @param {Record<string, unknown>} meta
 * @returns {Array<{ value: string, image: string, label: string }> | null}
 */
export function imageRadioOptionsFromMeta(meta) {
  const raw = meta?.select_options
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null
  }

  const entries = Object.entries(raw).filter(([, imagePath]) => imagePath != null && String(imagePath).trim() !== '')
  if (!entries.length) {
    return null
  }

  return entries.map(([value, imagePath]) => ({
    value: String(value),
    image: getPluginAssetUrl(String(imagePath)),
    label: labelFromSlug(String(value)),
  }))
}

/**
 * @param {{
 *   id: string,
 *   label?: string,
 *   description?: string,
 *   help?: string,
 *   options: Array<{ value: string, image?: string, label?: string }>,
 *   defaultValue?: string,
 *   imageStyle?: React.CSSProperties,
 *   fullPreview?: boolean,
 *   sharingStylePreview?: boolean,
 * }} props
 */
export function ImageRadioFieldset({
  id,
  label,
  description,
  help,
  options = [],
  defaultValue,
  imageStyle,
  fullPreview = false,
  sharingStylePreview = false,
  ...props
}) {
  const { values, setValue } = useSettingsForm()
  const groupName = id

  const resolvedValue = useMemo(() => {
    const raw = values?.[id]
    if (raw != null && String(raw).trim() !== '') {
      return String(raw)
    }
    if (defaultValue != null && String(defaultValue).trim() !== '') {
      return String(defaultValue)
    }
    return options[0]?.value != null ? String(options[0].value) : ''
  }, [values, id, defaultValue, options])

  const select = (next) => setValue(id, next)

  return (
    <Field {...props}>
      {label && (
        <div className="mb-2 flex items-center gap-2">
          <Label>
            {label}
            <HelpModal label={label} help={help} description={description} />
          </Label>
        </div>
      )}

      <div
        className={[
          'de-image-radio-group',
          fullPreview ? 'de-image-radio-group--full-preview' : '',
          sharingStylePreview ? 'de-image-radio-group--sharing-style' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        role="radiogroup"
        aria-label={label || id}
      >
        {options.map((opt) => {
          const optVal = opt.value
          const inputId = `${groupName}-${optVal}`
          const checked = resolvedValue === optVal
          return (
            <label
              key={inputId}
              htmlFor={inputId}
              title={opt.label || optVal}
              className={[
                'de-image-radio-item',
                fullPreview ? 'de-image-radio-item--full-preview' : '',
                sharingStylePreview ? 'de-image-radio-item--sharing-style' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              data-checked={checked ? 'true' : 'false'}
              style={
                checked
                  ? { borderColor: IMAGE_RADIO_BORDER_SELECTED }
                  : { borderColor: 'transparent' }
              }
            >
              <input
                id={inputId}
                type="radio"
                className="de-image-radio-input"
                name={groupName}
                value={optVal}
                checked={checked}
                onChange={() => select(optVal)}
              />
              {opt.image ? (
                <img src={opt.image} alt={opt.label || optVal} style={imageStyle} />
              ) : (
                <span className="pointer-events-none text-sm font-medium text-neutral-800 dark:text-neutral-200">
                  {opt.label || optVal}
                </span>
              )}
            </label>
          )
        })}
      </div>
    </Field>
  )
}
