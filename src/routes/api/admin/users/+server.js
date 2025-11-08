import { json } from '@sveltejs/kit';
import { query } from '$lib/server/db.js';

/** @type {import('./$types').RequestHandler} */
export async function GET({ locals }) {
	if (!locals.user) {
		return json({ error: 'Not authenticated' }, { status: 401 });
	}

	if (locals.user.role !== 'admin') {
		return json({ error: 'Forbidden' }, { status: 403 });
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

		return json({ users });
	} catch (error) {
		console.error('Get users error:', error);
		return json({ error: 'Internal server error' }, { status: 500 });
	}
}
