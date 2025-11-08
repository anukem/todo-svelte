import { fail, redirect } from '@sveltejs/kit';
import { query } from '$lib/server/db.js';
import { verifyPassword } from '$lib/server/auth.js';
import { createSession, setSessionCookie } from '$lib/server/session.js';

/** @type {import('./$types').Actions} */
export const actions = {
	default: async ({ request, cookies }) => {
		const data = await request.formData();
		const email = data.get('email');
		const password = data.get('password');

		// Validate input
		if (!email || !password) {
			return fail(400, { error: 'Email and password are required' });
		}

		let user;

		try {
			// Get user
			const result = await query(
				'SELECT id, email, password_hash, role FROM users WHERE email = $1',
				[email]
			);

			if (result.rows.length === 0) {
				return fail(401, { error: 'Invalid email or password' });
			}

			user = result.rows[0];

			// Verify password
			const validPassword = await verifyPassword(user.password_hash, password);
			if (!validPassword) {
				return fail(401, { error: 'Invalid email or password' });
			}

			// Create session
			const session = await createSession(user.id);
			setSessionCookie(cookies, session.id, session.expiresAt);
		} catch (error) {
			console.error('Login error:', error);
			return fail(500, { error: 'Internal server error' });
		}

		// Redirect based on role (outside try-catch to allow redirect to bubble up)
		const redirectPath = user.role === 'admin' ? '/admin' : '/todos';
		throw redirect(303, redirectPath);
	}
};
