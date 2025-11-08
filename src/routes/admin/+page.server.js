import { redirect } from '@sveltejs/kit';
import { query } from '$lib/server/db.js';
import { deleteSession, clearSessionCookie } from '$lib/server/session.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
	if (!locals.user) {
		throw redirect(303, '/login');
	}

	if (locals.user.role !== 'admin') {
		throw redirect(303, '/todos');
	}

	try {
		// Get all users
		const usersResult = await query(
			'SELECT id, email, role, created_at FROM users ORDER BY created_at DESC'
		);

		// Get all todos
		const todosResult = await query(
			'SELECT id, user_id, description, completed, created_at, updated_at FROM todos ORDER BY created_at DESC'
		);

		// Group todos by user
		const users = usersResult.rows.map(user => ({
			...user,
			todos: todosResult.rows.filter(todo => todo.user_id === user.id)
		}));

		return {
			user: locals.user,
			users
		};
	} catch (error) {
		console.error('Load admin data error:', error);
		return {
			user: locals.user,
			users: []
		};
	}
}

/** @type {import('./$types').Actions} */
export const actions = {
	logout: async ({ cookies }) => {
		const sessionId = cookies.get('session');

		if (sessionId) {
			await deleteSession(sessionId);
		}

		clearSessionCookie(cookies);
		throw redirect(303, '/login');
	}
};
