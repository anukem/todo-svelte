import { fail, redirect } from '@sveltejs/kit';
import { query } from '$lib/server/db.js';
import { hashPassword, validateEmail, validatePassword } from '$lib/server/auth.js';
import { createSession, setSessionCookie } from '$lib/server/session.js';

/** @type {import('./$types').Actions} */
export const actions = {
	default: async ({ request, cookies }) => {
		const data = await request.formData();
		const email = data.get('email');
		const password = data.get('password');
		const role = data.get('role');

		// Validate input
		if (!email || !password || !role) {
			return fail(400, { error: 'Email, password, and role are required' });
		}

		if (!validateEmail(email)) {
			return fail(400, { error: 'Invalid email format' });
		}

		const passwordValidation = validatePassword(password);
		if (!passwordValidation.valid) {
			return fail(400, { error: passwordValidation.message });
		}

		if (role !== 'admin' && role !== 'user') {
			return fail(400, { error: 'Role must be either "admin" or "user"' });
		}

		let user;

		try {
			// Check if user already exists
			const existingUser = await query('SELECT id FROM users WHERE email = $1', [email]);
			if (existingUser.rows.length > 0) {
				return fail(409, { error: 'User with this email already exists' });
			}

			// Hash password
			const passwordHash = await hashPassword(password);

			// Insert user
			const result = await query(
				'INSERT INTO users (email, password_hash, role) VALUES ($1, $2, $3) RETURNING id, email, role',
				[email, passwordHash, role]
			);

			user = result.rows[0];

			// Create session
			const session = await createSession(user.id);
			setSessionCookie(cookies, session.id, session.expiresAt);
		} catch (error) {
			console.error('Signup error:', error);
			return fail(500, { error: 'Internal server error' });
		}

		// Redirect based on role (outside try-catch to allow redirect to bubble up)
		const redirectPath = user.role === 'admin' ? '/admin' : '/todos';
		throw redirect(303, redirectPath);
	}
};
