import React from 'react';
import { StarOff } from 'lucide-react';

const statuses = {
	Incomplete: 'text-red-700 bg-red-50 ring-red-600/20',
	'In progress': 'text-orange-600 bg-orange-50 ring-orange-500/10',
	Complete: 'text-green-700 bg-green-50 ring-green-600/20',
};

function classNames(...classes) {
	return classes.filter(Boolean).join(' ');
}

export default function DashboardAchivements({ achievements, loading }) {
	const bgColor = achievements.length > 5 ? 'bg-red-50' : 'bg-orange-50';

	return (
		<div className="relative overflow-hidden rounded-lg bg-white shadow dark:bg-neutral-800">
			<div className="relative overflow-hidden bg-white dark:bg-neutral-800 px-4 py-4 sm:px-6">
				<div className="flex items-center">
					<div className="rounded-md bg-indigo-500 p-3">
						<StarOff aria-hidden="true" className="size-6 text-white" />
					</div>
					<p className="text-xl font-semibold text-gray-900 dark:text-gray-100 ml-2">Achievements</p>
				</div>
			</div>
			<div className={`relative inset-x-0 bottom-0 ${bgColor} dark:bg-neutral-700 px-4 py-4 sm:px-6 h-full`}>
				<div className="text-sm">
					{loading ? (
						<div>
							<div className="h-2 bg-gray-300 rounded w-full animate-pulse py-8 rounded-md my-2"></div>
							<div className="h-2 bg-gray-300 rounded w-full animate-pulse py-8 rounded-md my-2"></div>
							<div className="h-2 bg-gray-300 rounded w-full animate-pulse py-8 rounded-md my-2"></div>
						</div>
					) : (
						<ul role="list" className="divide-y divide-gray-300">
							{achievements.map((notification, index) => (
								<li key={index} className="flex items-center justify-between py-3 mb-0">
									<div className="min-w-0">
										<div className="flex items-start gap-x-3">
											<p className={`text-sm/6 font-semibold text-gray-900 dark:text-gray-100 ${notification.crossedOut ? 'line-through' : ''}`}>{notification.name}</p>
											<p
												className={classNames(
													statuses[notification.status],
													'mt-0.5 whitespace-nowrap rounded-md px-1.5 py-0.5 text-xs font-medium ring-1 ring-inset',
												)}
											>
												{notification.status}
											</p>
										</div>
										<div className="mt-1 flex items-center gap-x-2 text-xs/5 text-gray-500 dark:text-gray-400">
											<p>{notification.description}</p>
										</div>
									</div>
									<div className="flex flex-none items-center gap-x-4">
										{notification.status === 'Incomplete' && (
											<a
												href={notification.plugin ? `#license` : notification.href}
												target='_blank'
												rel='noopener noreferrer'
												className="hidden rounded-md bg-white dark:bg-neutral-700 px-2.5 py-1.5 text-sm font-semibold text-gray-900 dark:text-gray-100 shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-neutral-600 hover:bg-gray-50 dark:hover:bg-neutral-600 sm:block"
											>
												{notification.plugin ? 'Fix' : 'How?'}<span className="sr-only">, {notification.name}</span>
											</a>
										)}
									</div>
								</li>
							))}
						</ul>
					)}
				</div>
			</div>
		</div>
	);
}