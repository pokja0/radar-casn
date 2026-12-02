<script lang="ts">
	import { zonaMeta } from '#lib/format';
	import type { Zona } from '#lib/types';

	let { zona, ringkas = false }: { zona: Zona; ringkas?: boolean } = $props();
</script>

<span
	class="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[13px] font-semibold {zonaMeta[
		zona
	].kelas}"
	title={zonaMeta[zona].label}
>
	<span class="h-1.5 w-1.5 shrink-0 rounded-full {zonaMeta[zona].dot}"></span>
	{ringkas ? zonaMeta[zona].singkat : zonaMeta[zona].label}
</span>
