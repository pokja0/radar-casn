<script lang="ts">
	import { site } from '#lib/site';
</script>

{#if site.socials.instagram || site.socials.youtube}
	<div class="flex items-center gap-1.5">
		{#if site.socials.instagram}
			<a
				href={site.socials.instagram}
				target="_blank"
				rel="noopener noreferrer"
				class="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-muted transition hover:border-langit-strong hover:text-ink"
				aria-label="Instagram Radar Formasi"
			>
				<svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
					<rect x="3" y="3" width="18" height="18" rx="5" />
					<circle cx="12" cy="12" r="4" />
					<circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
				</svg>
			</a>
		{/if}
		{#if site.socials.youtube}
			<a
				href={site.socials.youtube}
				target="_blank"
				rel="noopener noreferrer"
				class="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-muted transition hover:border-langit-strong hover:text-ink"
				aria-label="YouTube Radar Formasi"
			>
				<svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
					<rect x="2.5" y="5.5" width="19" height="13" rx="4" />
					<path d="M10.5 9.5v5l4.5-2.5-4.5-2.5Z" fill="currentColor" stroke="none" />
				</svg>
			</a>
		{/if}
	</div>
{/if}
