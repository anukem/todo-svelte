<script>
	import { enhance } from '$app/forms';

	let { form } = $props();
</script>

<h1>Login</h1>

<form method="POST" use:enhance>
	{#if form?.error}
		<p style="color: red;">{form.error}</p>
	{/if}

	<div>
		<label for="email">Email:</label>
		<input type="email" id="email" name="email" required />
	</div>

	<div>
		<label for="password">Password:</label>
		<input type="password" id="password" name="password" required />
	</div>

	<button type="submit">Login</button>
</form>

<p>
	Don't have an account? <a href="/signup">Sign up</a>
</p>
