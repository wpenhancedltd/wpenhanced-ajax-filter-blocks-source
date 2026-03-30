import React, { useEffect, useState } from 'react';
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import { MoreVertical } from 'lucide-react';


const plugins = [
	{
		id: 1,
		name: 'Frontend Reset Password',
		description: 'Allow users to reset their password from the frontend easily.',
		author: 'WP Enhanced',
		href: 'https://wordpress.org/plugins/frontend-reset-password/',
		wpSlug: 'frontend-reset-password',
		// Both free and pro slugs for status check
		slugs: [
			'frontend-reset-password/frontend-reset-password.php',
			'frontend-reset-password/som-frontend-reset-password.php',
			'frontend-reset-password-d5/frontend-reset-password-d5.php',
		],
		mainSlug: 'frontend-reset-password/frontend-reset-password.php',
	},
	{
		id: 2,
		name: 'Free Downloads for WooCommerce',
		description: 'Allow users to instantly download your free digital products without going through the checkout.',
		author: 'WP Enhanced',
		href: 'https://wordpress.org/plugins/download-now-for-woocommerce/',
		wpSlug: 'download-now-for-woocommerce', // Correct WP.org slug
		// Free and Pro plugin file slugs
		slugs: [
			'download-now-for-woocommerce/som-woocommerce-download-now.php', // Free
			'free-downloads-woocommerce-pro/free-downloads-woocommerce-pro.php', // Pro
		],
		mainSlug: 'download-now-for-woocommerce/som-woocommerce-download-now.php',
		proSlugs: [
			'free-downloads-woocommerce-pro/free-downloads-woocommerce-pro.php',
		],
	},
];

export default function HomePlugins() {
	const [pluginStatus, setPluginStatus] = useState({});
	const [loading, setLoading] = useState(true);
	const [actionLoading, setActionLoading] = useState({}); // {slug: true/false}

		useEffect(() => {
				async function fetchStatus() {
					try {
						const restBase = (typeof window !== 'undefined' && window.diviEngineApiSettings?.restUrl)
							? window.diviEngineApiSettings.restUrl.replace(/\/?$/, '/')
							: '/wp-json/';
						const nonce = (typeof window !== 'undefined' && window.diviEngineApiSettings?.nonce) || '';
						const res = await fetch(`${restBase}wpe/v1/plugins-status`, {
							headers: {
								'X-WP-Nonce': nonce,
							},
						});
						if (!res.ok) throw new Error('Failed to fetch plugin status');
						const data = await res.json();
						// Map by slug for easy lookup
						const statusMap = {};
						data.forEach((item) => {
							statusMap[item.slug] = item.status;
						});
						setPluginStatus(statusMap);
					} catch (e) {
						// fallback: all not installed
						setPluginStatus({});
					} finally {
						setLoading(false);
					}
				}
			fetchStatus();
		}, []);

	// Helper to get REST base and nonce
	function getRestBaseAndNonce() {
		const restBase = (typeof window !== 'undefined' && window.diviEngineApiSettings?.restUrl)
			? window.diviEngineApiSettings.restUrl.replace(/\/?$/, '/')
			: '/wp-json/';
		const nonce = (typeof window !== 'undefined' && window.diviEngineApiSettings?.nonce) || '';
		return { restBase, nonce };
	}

	// Install plugin from WP.org
	async function handleInstall(plugin) {
		const slug = plugin.wpSlug;
		if (!slug) return;
		setActionLoading((prev) => ({ ...prev, [slug]: true }));
		const { restBase, nonce } = getRestBaseAndNonce();
		try {
			const res = await fetch(`${restBase}wpe/v1/plugin-action`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'X-WP-Nonce': nonce,
				},
				body: JSON.stringify({ slug, action: 'install' }),
			});
			let data;
			const text = await res.text();
			try {
				data = JSON.parse(text);
			} catch (e) {
				alert('Install failed: Unexpected response from server. See console for details.');
				console.error('Install failed, server response:', text);
				return;
			}
			if (data.installed) {
				// Optionally auto-activate after install
				if (data.main_file) {
					await handleActivate(plugin, data.main_file);
				}
			} else {
				alert('Install failed: ' + (data.message || 'Unknown error'));
			}
		} catch (e) {
			alert('Install failed: ' + e.message);
		} finally {
			setActionLoading((prev) => ({ ...prev, [slug]: false }));
			// Refresh status
			window.location.reload();
		}
	}

	// Activate plugin
	async function handleActivate(plugin, pluginFileOverride) {
		// Try all possible plugin files
		const pluginFiles = pluginFileOverride ? [pluginFileOverride] : (plugin.slugs || [plugin.mainSlug]);
		const { restBase, nonce } = getRestBaseAndNonce();
		let activated = false;
		for (const file of pluginFiles) {
			if (!file) continue; // skip empty
			setActionLoading((prev) => ({ ...prev, [file]: true }));
			try {
				const res = await fetch(`${restBase}wpe/v1/plugin-action`, {
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
						'X-WP-Nonce': nonce,
					},
					body: JSON.stringify({ action: 'activate', plugin_file: file }),
				});
				const data = await res.json();
				if (data.activated) {
					activated = true;
					break;
				} else if (data.message) {
					alert('Activation failed: ' + data.message);
				}
			} catch (e) {
				alert('Activation failed: ' + e.message);
			} finally {
				setActionLoading((prev) => ({ ...prev, [file]: false }));
			}
		}
		if (!activated) {
			// Only show generic alert if no specific error was shown
			// (if all attempts failed without a message)
			// This is a fallback
			// (You may see multiple alerts if multiple plugin files are tried)
		} else {
			// Refresh status
			window.location.reload();
		}
	}

	return (
		<div className="relative overflow-hidden rounded-lg bg-white shadow dark:bg-neutral-800">
			<div className="relative overflow-hidden bg-white dark:bg-neutral-800 px-4 py-4 sm:px-6">
				<div className="flex items-center">
					<div className="rounded-md bg-indigo-500 p-3">
						<svg className="size-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
					</div>
					<p className="text-xl font-semibold text-gray-900 dark:text-gray-100 ml-2">Available Plugins</p>
				</div>
			</div>
			<div className="relative inset-x-0 bottom-0 bg-gray-50 dark:bg-neutral-700 px-4 py-4 sm:px-6 h-full">
				{loading ? (
					<ul role="list" className="divide-y divide-gray-100 dark:divide-white/5 animate-pulse">
						{[1,2].map((i) => (
							<li key={i} className="flex items-center justify-between gap-x-6 py-5">
								<div className="min-w-0 w-full">
									<div className="flex items-start gap-x-3">
										<div className="h-4 w-32 rounded bg-gray-200 dark:bg-neutral-800" />
										<div className="h-4 w-16 rounded bg-gray-200 dark:bg-neutral-800" />
									</div>
									<div className="mt-1 flex items-center gap-x-2 text-xs/5">
										<div className="h-3 w-64 rounded bg-gray-200 dark:bg-neutral-800" />
									</div>
								</div>
								<div className="flex flex-none items-center gap-x-4">
									<div className="h-8 w-20 rounded bg-gray-200 dark:bg-neutral-800" />
									<div className="h-8 w-8 rounded bg-gray-200 dark:bg-neutral-800" />
								</div>
							</li>
						))}
					</ul>
				) : (
					<ul role="list" className="divide-y divide-gray-100 dark:divide-white/5">
						{plugins.map((plugin) => {
							// For Free Downloads for WooCommerce, check both free and pro slugs
							let status = 'not-installed';
							let slugForAction = plugin.slug || plugin.mainSlug;
							let foundInactive = null;
							let foundInstalled = false;
							if (plugin.slugs) {
								for (const slug of plugin.slugs) {
									if (pluginStatus[slug] === 'active') {
										status = 'active';
										foundInstalled = true;
										break;
									} else if (pluginStatus[slug] === 'inactive') {
										if (!foundInactive) foundInactive = slug;
										foundInstalled = true;
									}
								}
								if (!foundInstalled) {
									status = 'not-installed';
								} else if (!foundInactive && status !== 'active') {
									status = 'not-installed';
								} else if (foundInactive) {
									status = 'inactive';
								}
							} else {
								status = pluginStatus[plugin.slug] || 'not-installed';
							}
							return (
							<li key={plugin.id} className="flex items-center justify-between gap-x-6 py-5">
								<div className="min-w-0">
									<div className="flex items-start gap-x-3">
										<p className="text-sm/6 font-semibold text-gray-900 dark:text-white">{plugin.name}</p>
										{status === 'active' && (
											<span className="mt-0.5 flex items-center gap-1 rounded-md bg-green-50 px-1.5 py-0.5 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20 dark:bg-green-400/10 dark:text-green-400 dark:ring-green-500/20">
												<svg className="size-3 text-green-500" fill="none" viewBox="0 0 16 16" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8l3 3 5-5" /></svg>
												Active
											</span>
										)}
										{status === 'inactive' && (
											<span className="mt-0.5 rounded-md bg-yellow-50 px-1.5 py-0.5 text-xs font-medium text-yellow-800 ring-1 ring-inset ring-yellow-600/20 dark:bg-yellow-400/10 dark:text-yellow-500 dark:ring-yellow-400/20">
												Inactive
											</span>
										)}
										{status === 'not-installed' && (
											<span className="mt-0.5 rounded-md bg-gray-50 px-1.5 py-0.5 text-xs font-medium text-gray-600 ring-1 ring-inset ring-gray-500/10 dark:bg-gray-400/10 dark:text-gray-400 dark:ring-gray-400/20">
												Not Installed
											</span>
										)}
									</div>
									<div className="mt-1 flex items-center gap-x-2 text-xs/5 text-gray-500 dark:text-gray-400">
										<p className="truncate">{plugin.description}</p>
									</div>
								</div>
								<div className="flex flex-none items-center gap-x-4">
									{status === 'inactive' && foundInactive && (
										<button
											className="rounded-md bg-indigo-500 px-2.5 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-green-700 focus:outline-none disabled:opacity-60"
											onClick={() => handleActivate({ ...plugin, slugs: [foundInactive] })}
											disabled={!!actionLoading[foundInactive]}
										>
											{actionLoading[foundInactive] ? 'Activating...' : 'Activate'}
										</button>
									)}
									{status === 'not-installed' && (
										<button
											className="rounded-md bg-green-600 px-2.5 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-green-700 focus:outline-none disabled:opacity-60"
											onClick={() => handleInstall(plugin)}
											disabled={!!actionLoading[plugin.wpSlug]}
										>
											{actionLoading[plugin.wpSlug] ? 'Installing...' : 'Install'}
										</button>
									)}
									{status === 'active' && (
										<span className="inline-flex items-center px-2 py-1 text-xs font-medium text-green-700 dark:text-green-400">
											<svg className="size-4 text-green-500 mr-1" fill="none" viewBox="0 0 16 16" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8l3 3 5-5" /></svg>
											Active
										</span>
									)}
									<Menu as="div" className="relative flex-none">
										<MenuButton className="relative block text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">
											<span className="absolute -inset-2.5" />
											<span className="sr-only">Open options</span>
											<MoreVertical aria-hidden="true" className="size-5" />
										</MenuButton>
										<MenuItems
											transition
											className="absolute right-0 z-10 mt-2 w-32 origin-top-right rounded-md bg-white py-2 shadow-lg outline outline-1 outline-gray-900/5 transition data-[closed]:scale-95 data-[closed]:transform data-[closed]:opacity-0 data-[enter]:duration-100 data-[leave]:duration-75 data-[enter]:ease-out data-[leave]:ease-in dark:bg-gray-800 dark:shadow-none dark:-outline-offset-1 dark:outline-white/10"
										>
											<MenuItem>
												<a
													href={plugin.href}
													target="_blank"
													rel="noopener noreferrer"
													className="block px-3 py-1 text-sm/6 text-gray-900 data-[focus]:bg-gray-50 data-[focus]:outline-none dark:text-white dark:data-[focus]:bg-white/5"
												>
													View on WP.org
												</a>
											</MenuItem>
										</MenuItems>
									</Menu>
								</div>
							</li>
						);
					})}
				</ul>
				)}
			</div>
		</div>
	);
}