import React from 'react'
import DiviEngineHome from '@/common/organization/divi-engine/dashboard/home'
import WPEnhancedHome from '@/common/organization/wp-enhanced/dashboard/home'

import { SidebarSection, SidebarItem } from '@/common/components/sidebar'

function HomeSidebar() {
  return (
    <SidebarSection>
      <SidebarItem>Home Sidebar Content</SidebarItem>
    </SidebarSection>
  )
}

export default function HomeContent({ organization }) {
  return (
    <>
      {organization === 'divi-engine' && <DiviEngineHome />}
      {organization === 'wp-enhanced' && <WPEnhancedHome />}
    </>
  )
}

HomeContent.Sidebar = HomeSidebar
