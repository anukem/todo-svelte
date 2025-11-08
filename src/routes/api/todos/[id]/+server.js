import { json } from '@sveltejs/kit';
import { query } from '$lib/server/db.js';

/** @type {import('./$types').RequestHandler} */
export async function PATCH({ params, request, locals }) {
	if (!locals.user) {
		return json({ error: 'Not authenticated' }, { status: 401 });
	}

	try {
		const todoId = parseInt(params.id);
		if (isNaN(todoId)) {
			return json({ error: 'Invalid todo ID' }, { status: 400 });
		}

		const { description, completed } = await request.json();

		// Verify todo ownership
		const ownerCheck = await query(
			'SELECT user_id FROM todos WHERE id = $1',
			[todoId]
		);

		if (ownerCheck.rows.length === 0) {
			return json({ error: 'Todo not found' }, { status: 404 });
		}

		if (ownerCheck.rows[0].user_id !== locals.user.id) {
			return json({ error: 'Unauthorized' }, { status: 403 });
		}

		// Build update query dynamically based on provided fields
		const updates = [];
		const values = [];
		let paramCount = 1;

		if (description !== undefined) {
			updates.push(`description = $${paramCount++}`);
			values.push(description.trim());
		}

		if (completed !== undefined) {
			updates.push(`completed = $${paramCount++}`);
			values.push(completed);
		}

		if (updates.length === 0) {
			return json({ error: 'No fields to update' }, { status: 400 });
		}

		updates.push(`updated_at = NOW()`);
		values.push(todoId);

		const result = await query(
			`UPDATE todos SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING id, description, completed, created_at, updated_at`,
			values
		);

		return json({ todo: result.rows[0] });
	} catch (error) {
		console.error('Update todo error:', error);
		return json({ error: 'Internal server error' }, { status: 500 });
	}
}

/** @type {import('./$types').RequestHandler} */
export async function DELETE({ params, locals }) {
	if (!locals.user) {
		return json({ error: 'Not authenticated' }, { status: 401 });
	}

	try {
		const todoId = parseInt(params.id);
		if (isNaN(todoId)) {
			return json({ error: 'Invalid todo ID' }, { status: 400 });
		}

		// Verify todo ownership and delete
		const result = await query(
			'DELETE FROM todos WHERE id = $1 AND user_id = $2 RETURNING id',
			[todoId, locals.user.id]
		);

		if (result.rows.length === 0) {
			return json({ error: 'Todo not found' }, { status: 404 });
		}

		return json({ success: true });
	} catch (error) {
		console.error('Delete todo error:', error);
		return json({ error: 'Internal server error' }, { status: 500 });
	}
}
