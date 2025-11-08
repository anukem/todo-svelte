import { json } from '@sveltejs/kit';
import { query } from '$lib/server/db.js';
import { verifyPassword } from '$lib/server/auth.js';
import { createSession, setSessionCookie } from '$lib/server/session.js';

/** @type {import('./$types').RequestHandler} */
export async function POST({ request, cookies }) {
	try {
		const { email, password } = await request.json();

		// Validate input
		if (!email || !password) {
			return json({ error: 'Email and password are required' }, { status: 400 });
		}

		// Get user
		const result = await query(
			'SELECT id, email, password_hash, role FROM users WHERE email = $1',
			[email]
		);

		if (result.rows.length === 0) {
			return json({ error: 'Invalid email or password' }, { status: 401 });
		}

		const user = result.rows[0];

		// Verify password
		const validPassword = await verifyPassword(user.password_hash, password);
		if (!validPassword) {
			return json({ error: 'Invalid email or password' }, { status: 401 });
		}

		// Create session
		const session = await createSession(user.id);
		setSessionCookie(cookies, session.id, session.expiresAt);

		return json({
			success: true,
			user: { id: user.id, email: user.email, role: user.role }
		});
	} catch (error) {
		console.error('Login error:', error);
		return json({ error: 'Internal server error' }, { status: 500 });
	}
}
