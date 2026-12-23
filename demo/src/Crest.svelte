<script lang="ts">
    export let home: boolean;
</script>

<svg viewBox="0 0 32 36" aria-hidden="true" width="26" height="30">
    {#if home}
        <path fill="#034538" d="M1 4L16 0l15 4v13q0 12-15 19Q1 29 1 17Z"/>
        <path fill="#fdf5db" d="M4 6l12-3 12 3v11q0 10-12 16Q4 27 4 17Z"/>
        <path fill="#057557" d="M6 7l10-2 10 2v9q0 9-10 14Q6 25 6 16Z"/>
        <path fill="#fff4cc" d="M16 6l2 8 7 2-7 2-2 9-2-9-7-2 7-2Z"/>
    {:else}
        <path fill="#202439" d="M0 1h32v22L16 36 0 23Z"/>
        <path fill="#ff595e" d="M3 4h26v18L16 32 3 22Z"/>
        <path fill="#202439" d="M7 8h4v4h3V8h4v4h3V8h4v7l-4 3v4l2 1-7 6-7-6 2-1v-4l-4-3Z"/>
        <path fill="#fff4cc" d="M14 18h4v5h-4z"/>
    {/if}
</svg>
