import { randomUUID } from 'crypto';
import { query } from './db.js';

const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds

/**
 * Create a new session for a user
 * @param {number} userId - User ID
 * @returns {Promise<{id: string, expiresAt: Date}>} Session data
 */
export async function createSession(userId) {
	const sessionId = randomUUID();
	const expiresAt = new Date(Date.now() + SESSION_DURATION);

	await query(
		'INSERT INTO sessions (id, user_id, expires_at) VALUES ($1, $2, $3)',
		[sessionId, userId, expiresAt]
	);

	return { id: sessionId, expiresAt };
}

/**
 * Validate a session and return user data
 * @param {string} sessionId - Session ID
 * @returns {Promise<{id: number, email: string, role: string} | null>} User data or null
 */
export async function validateSession(sessionId) {
	if (!sessionId) return null;

	const result = await query(
		`SELECT u.id, u.email, u.role
		 FROM sessions s
		 JOIN users u ON s.user_id = u.id
		 WHERE s.id = $1 AND s.expires_at > NOW()`,
		[sessionId]
	);

	if (result.rows.length === 0) {
		return null;
	}

	return result.rows[0];
}

/**
 * Delete a session
 * @param {string} sessionId - Session ID to delete
 * @returns {Promise<void>}
 */
export async function deleteSession(sessionId) {
	await query('DELETE FROM sessions WHERE id = $1', [sessionId]);
}

/**
 * Set session cookie
 * @param {import('@sveltejs/kit').Cookies} cookies - SvelteKit cookies object
 * @param {string} sessionId - Session ID
 * @param {Date} expiresAt - Expiration date
 */
export function setSessionCookie(cookies, sessionId, expiresAt) {
	cookies.set('session', sessionId, {
		path: '/',
		httpOnly: true,
		secure: process.env.NODE_ENV === 'production',
		sameSite: 'strict',
		expires: expiresAt
	});
}

/**
 * Clear session cookie
 * @param {import('@sveltejs/kit').Cookies} cookies - SvelteKit cookies object
 */
export function clearSessionCookie(cookies) {
	cookies.delete('session', { path: '/' });
}
