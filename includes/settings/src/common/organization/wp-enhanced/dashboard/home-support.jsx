import React from 'react'
import { LifeBuoy, Book, Users, Ticket, HeartHandshake } from 'lucide-react';

const supportLinks = [
  {
    id: 1,
    name: 'Documentation',
    href: 'https://docs.wpenhanced.com/',
    description: 'Read our documentation to learn how to use the plugin.',
    icon: 'Book'
  },
  {
    id: 2,
    name: 'Submit a Ticket',
    href: 'https://wpenhanced.com/support/',
    description: 'If you need help, submit a ticket and our support team will assist you.',
    icon: 'Ticket'
  },
]

const iconComponents = {
  Book,
  Users,
  Ticket,
  HeartHandshake,
};

export default function HomeSupport() {
	return (
    <div className="relative overflow-hidden rounded-lg bg-white shadow dark:bg-neutral-800">
			<div className="relative overflow-hidden bg-white dark:bg-neutral-800 px-4 py-4 sm:px-6">
				<div className="flex items-center">
					<div className="rounded-md bg-indigo-500 p-3">
						<LifeBuoy aria-hidden="true" className="size-6 text-white" />
					</div>
					<p className="text-xl font-semibold text-gray-900 dark:text-gray-100 ml-2">Support</p>
				</div>
			</div>
			<div className="relative inset-x-0 bottom-0 bg-gray-50 dark:bg-neutral-700 px-4 py-4 sm:px-6 h-full">
				<div className="text-sm">
					<ul role="list" className="divide-y divide-gray-300 dark:divide-neutral-600">
						{supportLinks.map((supportLink) => (
							<li key={supportLink.id} className="flex items-center justify-between py-3 mb-0">
								<div className="min-w-0">
									<div className="flex items-center gap-x-3">
                    {React.createElement(iconComponents[supportLink.icon], {
                      className: "size-5 text-gray-500 dark:text-gray-400",
                    })}
										<p className="text-sm/6 font-semibold text-gray-900 dark:text-gray-100">{supportLink.name}</p>
										
									</div>
								</div>
								<div className="flex flex-none items-center gap-x-4">
                  {supportLink.id === 2 ? (
                    <div className="flex gap-2">
                      <a
                        href="https://profiles.wordpress.org/wpenhanced/#content-plugins"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hidden rounded-md bg-white dark:bg-neutral-700 px-2.5 py-1.5 text-sm font-semibold text-gray-900 dark:text-gray-100 shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-neutral-600 hover:bg-gray-50 dark:hover:bg-neutral-600 sm:block"
                      >
                        Free Support
                      </a>
                      <a
                        href="https://wpenhanced.com/my-account/?section=support"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hidden rounded-md bg-white dark:bg-neutral-700 px-2.5 py-1.5 text-sm font-semibold text-gray-900 dark:text-gray-100 shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-neutral-600 hover:bg-gray-50 dark:hover:bg-neutral-600 sm:block"
                      >
                        Premium Support
                      </a>
                    </div>
                  ) : (
                    <a
                      href={supportLink.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hidden rounded-md bg-white dark:bg-neutral-700 px-2.5 py-1.5 text-sm font-semibold text-gray-900 dark:text-gray-100 shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-neutral-600 hover:bg-gray-50 dark:hover:bg-neutral-600 sm:block"
                    >
                      View<span className="sr-only">, {supportLink.name}</span>
                    </a>
                  )}
								</div>
							</li>
						))}
					</ul>
				</div>
			</div>
		</div>
  );
}
