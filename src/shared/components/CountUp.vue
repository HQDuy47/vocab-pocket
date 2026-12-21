<script setup>
import { ref, onMounted } from 'vue';
const props = defineProps({ to: Number, suffix: { type: String, default: '' }, ms: { type: Number, default: 800 } });
const n = ref(0);
onMounted(() => {
  const t0 = performance.now();
  const step = t => {
    const k = Math.min(1, (t - t0) / props.ms);
    n.value = Math.round(props.to * (1 - (1 - k) ** 3)); // ease-out cubic
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
});
</script>

<template><span :aria-label="to + suffix">{{ n }}{{ suffix }}</span></template>
