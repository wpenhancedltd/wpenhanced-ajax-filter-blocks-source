import React, { useEffect, useState } from 'react'
import DashboardAchivements from './dashboard-achievements';
import DashboardAchivementsCompleted from './dashboard-achievements-completed';
import HomeSupport from './home-support';
import HomeDebug from './home-debug';

const REST_BASE =
  (typeof window !== 'undefined' && window.diviEngineApiSettings?.restUrl)
    ? window.diviEngineApiSettings.restUrl.replace(/\/?$/, '/')
    : '/wp-json/';
const REST_NONCE =
  (typeof window !== 'undefined' && window.diviEngineApiSettings?.nonce) || ''

export default function DiviEngineHome() {
  // const [incompleteAchievements, setIncompleteAchievements] = useState([]);
  // const [completedAchievements, setCompletedAchievements] = useState([]);
  // const [loading, setLoading] = useState(true);

  // useEffect(() => {
  //   async function fetchAchievements() {
  //     try {
  //       const incompleteResponse = await fetch(`${REST_BASE}de/v1/incomplete-achievements`, {
  //         headers: {
  //           'X-WP-Nonce': REST_NONCE,
  //         },
  //       });
  //       const incompleteData = await incompleteResponse.json();

  //       const completeResponse = await fetch(`${REST_BASE}de/v1/completed-achievements`, {
  //         headers: {
  //           'X-WP-Nonce': REST_NONCE,
  //         },
  //       });
  //       const completeData = await completeResponse.json();

  //       setIncompleteAchievements(incompleteData);
  //       setCompletedAchievements(completeData);
  //     } catch (error) {
  //       console.error('Error fetching achievements:', error);
  //     } finally {
  //       setLoading(false);
  //     }
  //   }

  //   fetchAchievements();
  // }, []);

  return (
    <div className="space-y-6">
      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-2">
        <HomeSupport />
        <HomeDebug />
      </div>
    </div>
  );
}