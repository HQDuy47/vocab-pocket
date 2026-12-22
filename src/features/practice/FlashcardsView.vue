<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { shuffle, speak } from '../../shared/utils.js';
import { useContentStore } from '../../shared/content.js';
import { useProgressStore } from '../../shared/store.js';
import { fx } from '../../shared/fx.js';
import CountUp from '../../shared/components/CountUp.vue';
import BackButton from '../../shared/components/BackButton.vue';
import ProgressBar from '../../shared/components/ProgressBar.vue';
import SpeakIcon from '../../shared/components/SpeakIcon.vue';

const { vocabMap, vocabOf } = useContentStore();
const S = useProgressStore();
const { due, grade } = S;
const props = defineProps({ uid: String, review: Boolean });
const router = useRouter();
const newDeck = () => props.review ? shuffle(due(props.uid)).map(t => vocabMap[t]) : shuffle(vocabOf(props.uid)).slice(0, 20);
const deck = ref(newDeck());
const i = ref(0), known = ref(0), flipped = ref(false), seen = ref(false);
const flip = () => { flipped.value = !flipped.value; seen.value = true; };
const c = computed(() => deck.value[i.value]);

function answer(ok) {
  grade(c.value.t, ok); if (ok) known.value++; i.value++; flipped.value = seen.value = false;
  if (i.value >= deck.value.length) fx.finish(known.value / deck.value.length * 100);
  else ok ? fx.ok() : fx.tap();
}
function again() { deck.value = newDeck(); i.value = 0; known.value = 0; }
</script>

<template>
  <BackButton label="Quay lại" fallback="/luyen-tap" />
  <div v-if="!deck.length" class="card result">
    <h2>Không có từ nào cần ôn</h2>
    <p class="mute">Từ bạn làm sai trong bài tập hoặc chọn “Chưa nhớ” sẽ xuất hiện ở đây đúng hạn ôn.</p>
    <button class="btn" @click="router.replace(uid ? `/luyen-tap/flashcard?u=${uid}` : '/luyen-tap/flashcard')">Học flashcard mới</button>
  </div>
  <div v-else-if="i >= deck.length" class="card result">
    <div class="big"><CountUp :to="known" />/{{ deck.length }}</div>
    <p>từ đã nhớ trong lượt này</p>
    <div class="actions"><button class="btn" @click="again">Lượt mới</button></div>
  </div>
  <template v-else>
    <ProgressBar :value="i" :total="deck.length" />
    <span class="tag">{{ review ? 'Ôn tập' : 'Flashcard' }}</span> <span v-if="S.cards[c.t]" class="mute small">sai {{ S.cards[c.t].w }} lần</span>
    <div :key="i" class="fc" :class="{ flip: flipped }" tabindex="0" @click="flip" @keydown.enter.prevent="flip" @keydown.space.prevent="flip">
      <div class="in">
        <div class="face"><span class="term">{{ c.t }}</span><span class="mute">Chạm để lật thẻ</span></div>
        <div class="face bk2"><span class="term" style="font-size:24px">{{ c.t }}</span><span>{{ c.m }}</span><span class="vi">{{ c.v }}</span></div>
      </div>
    </div>
    <div class="actions">
      <button class="btn ghost" @click="speak(c.t)"><SpeakIcon style="width:18px;height:18px" /> Nghe</button>
      <button class="btn ghost" :disabled="!seen" @click="answer(false)">Chưa nhớ</button>
      <button class="btn" :disabled="!seen" @click="answer(true)">Đã nhớ</button>
    </div>
  </template>
</template>
