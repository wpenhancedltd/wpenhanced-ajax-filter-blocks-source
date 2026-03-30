import React, { useEffect, useState } from 'react'
import DashboardAchievements from './dashboard-achievements'
import DashboardAchievementsCompleted from './dashboard-achievements-completed'
import HomeSupport from './home-support'
import HomePlugins from './home-plugins'

const REST_BASE =
  (typeof window !== 'undefined' && window.diviEngineApiSettings?.restUrl)
    ? window.diviEngineApiSettings.restUrl.replace(/\/?$/, '/')
    : '/wp-json/'
const REST_NONCE =
  (typeof window !== 'undefined' && window.diviEngineApiSettings?.nonce) || ''

export default function WPEnhancedHome() {

  return (
    <div className="space-y-6">
      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-2">
        <HomeSupport />
        <HomePlugins />
      </div>
    </div>
  )
}
