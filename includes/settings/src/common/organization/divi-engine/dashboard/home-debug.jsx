import React from 'react';

export default function HomeDebug() {
    const imageUrl = window.diviEngineApiSettings?.settingsUrl + 'includes/settings/organization/divi-engine/images/divi-engine-all-access-pass.webp';

  return (
    <a
      href="https://diviengine.com/product/all-access-pass/"
      target="_blank"
      rel="noopener noreferrer"
      className="relative overflow-hidden rounded-lg bg-white shadow dark:bg-neutral-800 flex items-center justify-center"
      style={{ display: 'block', textDecoration: 'none' }}
    >
      <div
        className="relative h-full w-full"
        style={{
          backgroundImage: `url(${imageUrl})`,
          backgroundSize: 'contain',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'center',
          backgroundColor: '#0d1627',
          cursor: 'pointer',
        }}
      >
        <p className="text-center text-gray-900 dark:text-gray-100">=</p>
      </div>
    </a>
  );
}