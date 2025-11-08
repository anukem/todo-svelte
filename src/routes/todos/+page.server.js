import { fail, redirect } from '@sveltejs/kit';
import { query } from '$lib/server/db.js';
import { deleteSession, clearSessionCookie } from '$lib/server/session.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
	if (!locals.user) {
		throw redirect(303, '/login');
	}

	try {
		const result = await query(
			'SELECT id, description, completed, created_at, updated_at FROM todos WHERE user_id = $1 ORDER BY created_at DESC',
			[locals.user.id]
		);

		return {
			user: locals.user,
			todos: result.rows
		};
	} catch (error) {
		console.error('Load todos error:', error);
		return {
			user: locals.user,
			todos: []
		};
	}
}

/** @type {import('./$types').Actions} */
export const actions = {
	create: async ({ request, locals }) => {
		if (!locals.user) {
			return fail(401, { error: 'Not authenticated' });
		}

		const data = await request.formData();
		const description = data.get('description');

		if (!description || !description.trim()) {
			return fail(400, { error: 'Description is required' });
		}

		try {
			await query(
				'INSERT INTO todos (user_id, description) VALUES ($1, $2)',
				[locals.user.id, description.trim()]
			);

			return { success: true };
		} catch (error) {
			console.error('Create todo error:', error);
			return fail(500, { error: 'Failed to create todo' });
		}
	},

	toggle: async ({ request, locals }) => {
		if (!locals.user) {
			return fail(401, { error: 'Not authenticated' });
		}

		const data = await request.formData();
		const todoId = data.get('id');
		const completed = data.get('completed') === 'true';

		try {
			// Verify ownership
			const ownerCheck = await query(
				'SELECT user_id FROM todos WHERE id = $1',
				[todoId]
			);

			if (ownerCheck.rows.length === 0) {
				return fail(404, { error: 'Todo not found' });
			}

			if (ownerCheck.rows[0].user_id !== locals.user.id) {
				return fail(403, { error: 'Unauthorized' });
			}

			// Toggle
			await query(
				'UPDATE todos SET completed = $1, updated_at = NOW() WHERE id = $2',
				[completed, todoId]
			);

			return { success: true };
		} catch (error) {
			console.error('Toggle todo error:', error);
			return fail(500, { error: 'Failed to toggle todo' });
		}
	},

	delete: async ({ request, locals }) => {
		if (!locals.user) {
			return fail(401, { error: 'Not authenticated' });
		}

		const data = await request.formData();
		const todoId = data.get('id');

		try {
			const result = await query(
				'DELETE FROM todos WHERE id = $1 AND user_id = $2 RETURNING id',
				[todoId, locals.user.id]
			);

			if (result.rows.length === 0) {
				return fail(404, { error: 'Todo not found' });
			}

			return { success: true };
		} catch (error) {
			console.error('Delete todo error:', error);
			return fail(500, { error: 'Failed to delete todo' });
		}
	},

	logout: async ({ cookies }) => {
		const sessionId = cookies.get('session');

		if (sessionId) {
			await deleteSession(sessionId);
		}

		clearSessionCookie(cookies);
		throw redirect(303, '/login');
	}
};
