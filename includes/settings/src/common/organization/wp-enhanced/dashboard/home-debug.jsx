import React from 'react'

export default function HomeDebug() {
  return (
    <div className="overflow-hidden rounded-lg bg-white shadow">
      <div className="p-6">
        <h2 className="text-base font-semibold text-gray-900">Debug Information</h2>
        <div className="mt-6">
          <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-medium text-gray-500">WordPress Version</dt>
              <dd className="mt-1 text-sm text-gray-900">{window.wp?.data ? 'Available' : 'Not Available'}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">REST API</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {window.diviEngineApiSettings?.restUrl ? 'Connected' : 'Not Connected'}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Organization</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {window.diviEngineSettingsObject?.organization || 'Not Set'}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Nonce</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {window.diviEngineApiSettings?.nonce ? 'Valid' : 'Invalid'}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  )
}
