<script setup>
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute(), router = useRouter();
const parts = [['root', 'arthr/o', 'khớp'], ['suf', '-itis', 'viêm']];
const steps = ['Hôm nay', '1 ngày', '2 ngày', '4 ngày', '8 ngày'];
const games = ['Flashcard', 'Ghép từ', 'Phẫu thuật từ', 'Giải phẫu', 'Nối nhanh'];
const COUNT = 3;

const track = ref(null), at = ref(0);
const onScroll = () => { at.value = Math.round(track.value.scrollLeft / track.value.clientWidth); };
const login = () => router.push({ path: '/dang-nhap', query: route.query });
const next = () => at.value < COUNT - 1 ? track.value.scrollTo({ left: (at.value + 1) * track.value.clientWidth }) : login();
</script>

<template>
  <div class="welcome">
    <button class="skip" type="button" @click="login">Bỏ qua</button>
    <div ref="track" class="slides" tabindex="0" role="group" aria-label="Giới thiệu, 3 màn" @scroll.passive="onScroll">
      <section>
        <div class="art">
          <div class="dx"><div v-for="[k, t, m] in parts" :key="t" class="pt" :class="k"><b>{{ t }}</b><span>{{ m }}</span></div></div>
          <p class="sum"><b>arthritis</b> viêm khớp</p>
        </div>
        <h2>Hiểu từ y khoa, không học vẹt</h2>
        <p class="mute">Tách thuật ngữ thành tiền tố, gốc từ và hậu tố để đoán được nghĩa của từ mới.</p>
      </section>
      <section>
        <div class="art">
          <ol class="gaps"><li v-for="s in steps" :key="s">{{ s }}</li></ol>
        </div>
        <h2>Ôn đúng lúc sắp quên</h2>
        <p class="mute">Từ bạn nhớ sẽ được hỏi lại thưa dần. Từ bạn sai sẽ quay lại ngay trong ngày.</p>
      </section>
      <section>
        <div class="art">
          <ul class="names"><li v-for="g in games" :key="g">{{ g }}</li></ul>
        </div>
        <h2>Luyện tập như chơi</h2>
        <p class="mute">Năm trò chơi ngắn cùng bài tập và bài đọc theo từng chủ đề.</p>
      </section>
    </div>
    <div class="dots" aria-hidden="true"><i v-for="n in COUNT" :key="n" :class="{ on: at === n - 1 }"></i></div>
    <button class="btn" type="button" @click="next">{{ at < COUNT - 1 ? 'Tiếp' : 'Bắt đầu' }}</button>
  </div>
</template>
