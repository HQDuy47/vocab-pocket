<script setup>
// Sửa một danh sách dòng dữ liệu theo mô tả cột trong lib/unit.js. Sửa thẳng vào mảng rows của trang cha.
import { computed, nextTick, ref } from 'vue';
import { norm } from '../../../shared/utils.js';
import { blankRow } from '../lib/unit.js';
const props = defineProps({ rows: Array, cols: Array });
const box = ref(null), q = ref('');
const wide = computed(() => props.cols.length <= 4); // ít cột thì xếp như bảng, tên cột chỉ hiện một lần
const hit = row => !q.value || norm(row.flat().join(' ')).includes(norm(q.value));
async function add() {
  q.value = '';
  props.rows.push(blankRow(props.cols));
  await nextTick();
  [...box.value.querySelectorAll('.erow')].at(-1).querySelector('.input').focus();
}
</script>

<template>
  <div ref="box" class="rows" :class="{ wide }" :style="{ '--n': cols.length }">
    <input v-if="rows.length > 15" v-model="q" class="search" type="search" placeholder="Tìm trong danh sách…" aria-label="Tìm trong danh sách">
    <div v-if="wide && rows.length" class="ehead" aria-hidden="true"><span></span><div class="ecols"><span v-for="c in cols" :key="c.label">{{ c.label }}</span></div><span></span></div>
    <div v-for="(row, i) in rows" v-show="hit(row)" :key="i" class="erow">
      <span class="mute small">{{ i + 1 }}</span>
      <div class="ecols">
        <label v-for="(c, k) in cols" :key="k" :class="{ tick: c.type === 'bool' || c.type === 'chk' }">
          <span class="small lab">{{ c.label }}</span>
          <input v-if="c.type === 'bool' || c.type === 'chk'" type="checkbox" :checked="!!row[k]" @change="row[k] = $event.target.checked">
          <select v-else-if="c.type === 'index'" v-model="row[k]" class="input">
            <option v-for="(o, n) in c.pick(row)" :key="n" :value="n">{{ 'ABCD'[n] }}. {{ o }}</option>
          </select>
          <textarea v-else-if="c.type === 'list'" class="input" rows="2" :placeholder="c.hint" :value="row[k].join('\n')" @input="row[k] = $event.target.value.split('\n')"></textarea>
          <textarea v-else v-model="row[k]" class="input" rows="1" :placeholder="c.hint"></textarea>
        </label>
      </div>
      <button class="del" type="button" :aria-label="'Xóa dòng ' + (i + 1)" @click="rows.splice(i, 1)">✕</button>
    </div>
    <p v-if="!rows.length" class="mute">Chưa có dòng nào.</p>
    <button class="btn ghost" type="button" @click="add">Thêm dòng</button>
  </div>
</template>
