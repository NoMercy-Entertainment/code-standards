<script setup lang="ts">
defineOptions({ name: 'BadExample' });

const level = 2;
const nameOf = (rank: number) => `level ${rank}`;
</script>

<template>
	<p>{{ level > 1 ? level > 2 ? 'high' : 'mid' : 'low' }}</p>
	<p v-if="nameOf(level)">{{ nameOf(level) }}</p>
</template>
