import { json } from '@sveltejs/kit';

/** @type {import('./$types').RequestHandler} */
export async function GET({ locals }) {
	if (!locals.user) {
		return json({ error: 'Not authenticated' }, { status: 401 });
	}

	return json({
		user: {
			id: locals.user.id,
			email: locals.user.email,
			role: locals.user.role
		}
	});
}
