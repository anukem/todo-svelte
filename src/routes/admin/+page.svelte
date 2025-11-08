<script>
	import { enhance } from '$app/forms';

	let { data } = $props();
	let expandedUsers = $state(new Set());

	function toggleUser(userId) {
		if (expandedUsers.has(userId)) {
			expandedUsers.delete(userId);
		} else {
			expandedUsers.add(userId);
		}
		expandedUsers = expandedUsers;
	}
</script>

<div>
	<h1>Admin Dashboard</h1>

	<div>
		<p>Logged in as: {data.user.email} (Admin)</p>
		<form method="POST" action="?/logout" use:enhance>
			<button type="submit">Logout</button>
		</form>
	</div>

	<h2>All Users</h2>
	{#if data.users.length === 0}
		<p>No users found.</p>
	{:else}
		<ul>
			{#each data.users as user}
				<li>
					<div>
						<button onclick={() => toggleUser(user.id)}>
							{expandedUsers.has(user.id) ? '▼' : '▶'}
						</button>
						<strong>{user.email}</strong> ({user.role}) - {user.todos.length} todos
					</div>

					{#if expandedUsers.has(user.id)}
						<div style="margin-left: 20px;">
							{#if user.todos.length === 0}
								<p>No todos</p>
							{:else}
								<ul>
									{#each user.todos as todo}
										<li>
											<input type="checkbox" checked={todo.completed} disabled />
											<span style={todo.completed ? 'text-decoration: line-through;' : ''}>
												{todo.description}
											</span>
										</li>
									{/each}
								</ul>
							{/if}
						</div>
					{/if}
				</li>
			{/each}
		</ul>
	{/if}
</div>
