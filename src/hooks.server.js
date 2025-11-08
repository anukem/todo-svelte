import { validateSession } from '$lib/server/session.js';

/** @type {import('@sveltejs/kit').Handle} */
export async function handle({ event, resolve }) {
	const sessionId = event.cookies.get('session');

	if (sessionId) {
		const user = await validateSession(sessionId);
		if (user) {
			event.locals.user = user;
		}
	}

	// Route protection
	const path = event.url.pathname;

	// Protected user routes
	if (path.startsWith('/todos')) {
		if (!event.locals.user) {
			return Response.redirect(new URL('/login', event.url.origin), 303);
		}
		if (event.locals.user.role !== 'user') {
			return new Response('Not found', { status: 404 });
		}
	}

	// Protected admin routes
	if (path.startsWith('/admin')) {
		if (!event.locals.user) {
			return Response.redirect(new URL('/login', event.url.origin), 303);
		}
		if (event.locals.user.role !== 'admin') {
			return new Response('Not found', { status: 404 });
		}
	}

	// Redirect authenticated users away from login/signup
	if ((path === '/login' || path === '/signup') && event.locals.user) {
		const redirectPath = event.locals.user.role === 'admin' ? '/admin' : '/todos';
		return Response.redirect(new URL(redirectPath, event.url.origin), 303);
	}

	return resolve(event);
}
