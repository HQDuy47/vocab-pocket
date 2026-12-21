<script setup>
defineProps({ value: Number, total: Number });
</script>

<template>
  <div class="prog">
    <slot><span class="small mute">{{ value + 1 }}/{{ total }}</span></slot>
    <div class="bar"><i :style="{ width: value / total * 100 + '%' }"></i></div>
    <slot name="end" />
  </div>
</template>
