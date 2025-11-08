<script>
	import { enhance } from '$app/forms';

	let { form } = $props();
</script>

<h1>Sign Up</h1>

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

	<div>
		<label>Role:</label>
		<div>
			<input type="radio" id="user" name="role" value="user" checked />
			<label for="user">User</label>
		</div>
		<div>
			<input type="radio" id="admin" name="role" value="admin" />
			<label for="admin">Admin</label>
		</div>
	</div>

	<button type="submit">Sign Up</button>
</form>

<p>
	Already have an account? <a href="/login">Login</a>
</p>
