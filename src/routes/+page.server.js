import { redirect } from '@sveltejs/kit';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
	// If user is authenticated, redirect based on role
	if (locals.user) {
		const redirectPath = locals.user.role === 'admin' ? '/admin' : '/todos';
		throw redirect(303, redirectPath);
	}

	// If not authenticated, redirect to login
	throw redirect(303, '/login');
}
