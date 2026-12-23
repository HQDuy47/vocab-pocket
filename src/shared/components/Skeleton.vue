<script setup>
// Khung chờ khi đang tải. cards: mỗi mục là một thẻ riêng; mặc định là các dòng trong một thẻ.
defineProps({ label: { type: String, default: 'Đang tải…' }, count: { type: Number, default: 3 }, cards: Boolean });
</script>

<template>
  <div class="skel" :class="{ card: !cards }" role="status">
    <span class="visually-hidden">{{ label }}</span>
    <div v-for="n in count" :key="n" :class="{ card: cards }" aria-hidden="true"><i></i><i></i></div>
  </div>
</template>
