<script setup lang="ts">
defineProps<{
  title: string
  value: string | number
  description: string
}>()
</script>

<template>
  <article class="metric-card">
    <p class="metric-title">{{ title }}</p>
    <strong class="metric-value">{{ value }}</strong>
    <p class="metric-description">{{ description }}</p>
  </article>
</template>

<style scoped>
.metric-card {
  padding: 20px;
  border-radius: 20px;
  border: 1px solid var(--el-border-color-light);
  background: linear-gradient(180deg, #fff, #f8fafc);
}

.metric-title,
.metric-description {
  margin: 0;
  color: var(--el-text-color-secondary);
}

.metric-value {
  display: block;
  margin: 14px 0 8px;
  font-size: 34px;
  line-height: 1;
  color: var(--el-text-color-primary);
}
</style>
