import { json } from '@sveltejs/kit';
import { query } from '$lib/server/db.js';
import { hashPassword, validateEmail, validatePassword } from '$lib/server/auth.js';
import { createSession, setSessionCookie } from '$lib/server/session.js';

/** @type {import('./$types').RequestHandler} */
export async function POST({ request, cookies }) {
	try {
		const { email, password, role } = await request.json();

		// Validate input
		if (!email || !password || !role) {
			return json({ error: 'Email, password, and role are required' }, { status: 400 });
		}

		if (!validateEmail(email)) {
			return json({ error: 'Invalid email format' }, { status: 400 });
		}

		const passwordValidation = validatePassword(password);
		if (!passwordValidation.valid) {
			return json({ error: passwordValidation.message }, { status: 400 });
		}

		if (role !== 'admin' && role !== 'user') {
			return json({ error: 'Role must be either "admin" or "user"' }, { status: 400 });
		}

		// Check if user already exists
		const existingUser = await query('SELECT id FROM users WHERE email = $1', [email]);
		if (existingUser.rows.length > 0) {
			return json({ error: 'User with this email already exists' }, { status: 409 });
		}

		// Hash password
		const passwordHash = await hashPassword(password);

		// Insert user
		const result = await query(
			'INSERT INTO users (email, password_hash, role) VALUES ($1, $2, $3) RETURNING id, email, role',
			[email, passwordHash, role]
		);

		const user = result.rows[0];

		// Create session
		const session = await createSession(user.id);
		setSessionCookie(cookies, session.id, session.expiresAt);

		return json({
			success: true,
			user: { id: user.id, email: user.email, role: user.role }
		}, { status: 201 });
	} catch (error) {
		console.error('Signup error:', error);
		return json({ error: 'Internal server error' }, { status: 500 });
	}
}
