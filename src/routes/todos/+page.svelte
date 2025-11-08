<script>
	import { enhance } from '$app/forms';

	let { data } = $props();
</script>

<div>
	<h1>My Todos</h1>

	<div>
		<p>Logged in as: {data.user.email} ({data.user.role})</p>
		<form method="POST" action="?/logout" use:enhance>
			<button type="submit">Logout</button>
		</form>
	</div>

	<h2>Create New Todo</h2>
	<form method="POST" action="?/create" use:enhance>
		<input type="text" name="description" placeholder="What needs to be done?" required />
		<button type="submit">Add Todo</button>
	</form>

	<h2>Todo List</h2>
	{#if data.todos.length === 0}
		<p>No todos yet. Create one above!</p>
	{:else}
		<ul>
			{#each data.todos as todo}
				<li>
					<form method="POST" action="?/toggle" use:enhance style="display: inline;">
						<input type="hidden" name="id" value={todo.id} />
						<input type="hidden" name="completed" value={!todo.completed} />
						<input type="checkbox" checked={todo.completed} onchange={(e) => e.target.form.requestSubmit()} />
					</form>
					<span style={todo.completed ? 'text-decoration: line-through;' : ''}>
						{todo.description}
					</span>
					<form method="POST" action="?/delete" use:enhance style="display: inline;">
						<input type="hidden" name="id" value={todo.id} />
						<button type="submit">Delete</button>
					</form>
				</li>
			{/each}
		</ul>
	{/if}
</div>
