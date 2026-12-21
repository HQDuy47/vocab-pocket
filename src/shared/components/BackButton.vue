<script setup>
import { useRouter } from 'vue-router';
// to: đích cố định; bỏ trống thì quay lại trang trước (fallback về tab gốc).
const props = defineProps({ label: String, to: [String, Object], fallback: { type: String, default: '/hoc' } });
const router = useRouter();
const go = () => props.to ? router.push(props.to) : (history.state?.back ? router.back() : router.push(props.fallback));
</script>

<template>
  <button class="back" @click="go">‹ {{ label }}</button>
</template>
