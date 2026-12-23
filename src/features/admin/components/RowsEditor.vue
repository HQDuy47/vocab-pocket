<script setup>
// Sửa một danh sách dòng dữ liệu theo mô tả cột trong lib/unit.js. Sửa thẳng vào mảng rows của trang cha.
import { blankRow } from '../lib/unit.js';
defineProps({ rows: Array, cols: Array });
</script>

<template>
  <div v-for="(row, i) in rows" :key="i" class="erow">
    <span class="mute small">{{ i + 1 }}</span>
    <div class="ecols">
      <label v-for="(c, k) in cols" :key="k" :class="{ tick: c.type === 'bool' || c.type === 'chk' }">
        <span class="small">{{ c.label }}</span>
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
  <button class="btn ghost" type="button" @click="rows.push(blankRow(cols))">Thêm dòng</button>
</template>
