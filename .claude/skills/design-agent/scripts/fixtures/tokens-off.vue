<script setup>
const dot = '#abcabc';
</script>
<template>
  <div class="row" :style="{ color: '#abcabc' }"><b style="padding: 7px">3</b></div>
</template>
<style lang="scss" scoped>
// 주석 color: #999111;
$gap: 12px;
.row {
  gap: $gap;
  margin: map.get($space, 2) 0;
  &:hover { background: #2a5fe0; }
  .name { font-size: 0.8125rem; letter-spacing: 0.3px; }
}
</style>
