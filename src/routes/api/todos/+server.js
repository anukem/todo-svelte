import { json } from '@sveltejs/kit';
import { query } from '$lib/server/db.js';

/** @type {import('./$types').RequestHandler} */
export async function GET({ locals }) {
	if (!locals.user) {
		return json({ error: 'Not authenticated' }, { status: 401 });
	}

	try {
		const result = await query(
			'SELECT id, description, completed, created_at, updated_at FROM todos WHERE user_id = $1 ORDER BY created_at DESC',
			[locals.user.id]
		);

		return json({ todos: result.rows });
	} catch (error) {
		console.error('Get todos error:', error);
		return json({ error: 'Internal server error' }, { status: 500 });
	}
}

/** @type {import('./$types').RequestHandler} */
export async function POST({ request, locals }) {
	if (!locals.user) {
		return json({ error: 'Not authenticated' }, { status: 401 });
	}

	try {
		const { description } = await request.json();

		if (!description || !description.trim()) {
			return json({ error: 'Description is required' }, { status: 400 });
		}

		const result = await query(
			'INSERT INTO todos (user_id, description) VALUES ($1, $2) RETURNING id, description, completed, created_at, updated_at',
			[locals.user.id, description.trim()]
		);

		return json({ todo: result.rows[0] }, { status: 201 });
	} catch (error) {
		console.error('Create todo error:', error);
		return json({ error: 'Internal server error' }, { status: 500 });
	}
}
