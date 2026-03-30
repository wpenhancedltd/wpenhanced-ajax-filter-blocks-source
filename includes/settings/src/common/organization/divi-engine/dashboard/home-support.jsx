import React from 'react';
import { LifeBuoy, Book, Users, Ticket, HeartHandshake } from 'lucide-react';

const supportLinks = [
	{
		id: 1,
		name: 'Documentation',
		href: 'https://help.diviengine.com/',
		description: 'Read our documentation to learn how to use the plugin.',
    icon: 'Book'
	},
  // Discord or Facebook group
	{
		id: 2,
		name: 'Ask the Community',
		href: '#',
		description: 'Join our community on Discord or Facebook to ask questions and share ideas.',
    icon: 'Users'
	},
  // Submit a ticket
  {
    id: 3,
    name: 'Submit a Ticket',
    href: 'https://diviengine.atlassian.net/servicedesk/customer/portal/1',
    description: 'If you need help, submit a ticket and our support team will assist you.',
    icon: 'Ticket'
  },
  // Feature Requests
  {
    id: 4,
    name: 'Feature Requests',
    href: 'https://feedback.diviengine.com/#',
    description: 'Have an idea for a new feature? Let us know and we will consider it for future updates.',
    icon: 'HeartHandshake'
  },
];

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
					<p className="text-xl font-semibold text-gray-900 dark:text-gray-100 ml-2">Need Help?</p>
				</div>
			</div>
			<div className="relative inset-x-0 bottom-0 bg-gray-50 dark:bg-neutral-700 px-4 py-4 sm:px-6 h-full">
				<div className="text-sm">
					<ul role="list" className="divide-y divide-gray-300">
						{supportLinks.map((supportLink) => (
							<li key={supportLink.id} className="flex items-center justify-between py-3 mb-0">
								<div className="min-w-0">
									<div className="flex items-center gap-x-3">
                    {React.createElement(iconComponents[supportLink.icon], {
                      className: "size-5 text-gray-500",
                    })}
										<p className="text-sm/6 font-semibold text-gray-900 dark:text-gray-100">{supportLink.name}</p>
										
									</div>
								</div>
								<div className="flex flex-none items-center gap-x-4">
                  {supportLink.id === 2 ? (
                    <div className="flex gap-2">
                      <a
                        href="https://discord.gg/wE3qzjeeHS"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hidden rounded-md bg-white dark:bg-neutral-700 px-2.5 py-1.5 text-sm font-semibold text-gray-900 dark:text-gray-100 shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-neutral-600 hover:bg-gray-50 dark:hover:bg-neutral-600 sm:block"
                      >
                        Discord
                      </a>
                      <a
                        href="https://www.facebook.com/groups/DiviEngineUsers"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hidden rounded-md bg-white dark:bg-neutral-700 px-2.5 py-1.5 text-sm font-semibold text-gray-900 dark:text-gray-100 shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-neutral-600 hover:bg-gray-50 dark:hover:bg-neutral-600 sm:block"
                      >
                        Facebook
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