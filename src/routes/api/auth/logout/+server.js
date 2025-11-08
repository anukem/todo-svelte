import { json } from '@sveltejs/kit';
import { deleteSession, clearSessionCookie } from '$lib/server/session.js';

/** @type {import('./$types').RequestHandler} */
export async function POST({ cookies }) {
	try {
		const sessionId = cookies.get('session');

		if (sessionId) {
			await deleteSession(sessionId);
		}

		clearSessionCookie(cookies);

		return json({ success: true });
	} catch (error) {
		console.error('Logout error:', error);
		return json({ error: 'Internal server error' }, { status: 500 });
	}
}
