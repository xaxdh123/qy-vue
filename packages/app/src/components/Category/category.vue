<template>
  <div class="bg-white" style="z-index: 99999999">
    <div
      :class="{
        'text-base': true,
        'cursor-pointer': true,
        flex: true,
        none: !item.flag,
        'hover:shadow-12': true,
      }"
      v-for="(item, index) in cateData"
      @mouseenter="show(index)"
      @mouseleave="hidden"
    >
      <div
        :class="{
          flex: true,
          'w-[200px]': true,
          'items-center': true,
          'h-10': true,
          'leading-10': true,
          'px-3.5': true,
          'justify-between': true,
          ' pt-1': true,
          'hover:shadow-12': true,
          'text-black': true,
          'text-appText2': item.click,
          'hover:text-appText2': true,
        }"
        @click.stop="getData(item)"
      >
        <div :class="{ 'text-appText2': item.click, 'h-full': true }">
          <span>{{ item.cateName }}</span>
        </div>
        <div
          v-if="item.children && item.children.length"
          :class="{ 'text-appText2': item.flag || item.click, 'h-full': true }"
        >
          <el-icon v-if="!item.flag && item.children.length != 0"><ArrowRight /></el-icon>
        </div>
      </div>

      <category
        v-if="item.flag && item.children && item.children.length"
        :data="item.children"
        @change="getData"
      ></category>
    </div>
  </div>
</template>
<script setup>
import { defineProps, ref, watch, defineEmits } from "vue";
const props = defineProps({
  data: {
    type: Array,
    default: [],
  },
});
const emit = defineEmits();
const cateData = ref([]);
const init = () => {
  if (props.data.length) {
    cateData.value = props.data;
    cateData.value.map((item) => {
      item.flag = false;
    });
  }
};
watch(
  () => props.data,
  () => {
    init();
  }
);
const getData = (val, i) => {
  emit("change", val, i);
};
const show = (i) => {
  cateData.value.map((item) => {
    item.flag = false;
  });
  cateData.value[i].flag = true;
};
const hidden = () => {
  cateData.value.map((item) => {
    item.flag = false;
  });
};
init();
</script>
<style scoped lang="scss"></style>
