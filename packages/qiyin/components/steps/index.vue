<template>
  <div
    class="w-[500px] h-[500px] text-[#000] bg-[#fff] p-5 overflow-y-scroll rounded"
    style="border: 1px solid #efefef; box-shadow: 0 0 5px 3px #f5f5f5"
    ref="scroll"
  >
    <div class="flex h-full justify-center items-center" v-if="list.length === 0">
      暂无git日志
    </div>
    <div class="flex" v-for="item in list" :key="item.updateId">
      <div class="text-[#6d757a] mt-[5px] whitespace-nowrap w-[150px]">
        {{ item.createTime }}
      </div>
      <div class="min-h-[100px] ml-5 relative" style="border-left: 1px solid #e5e9ef">
        <div class="bg-circle"><span class="circle"></span></div>
        <div class="ml-5 mb-2">{{ item.mergeTitle }}</div>
        <div class="ml-5 pb-10 text-[12px]">
          {{ item.mergeDesc }}
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import PermissionApi from "@qiyin/api/__generated__/PermissionApi";

import { useRoute } from "vue-router";
const route = useRoute();
const list = ref([]);
const loading = ref(false);
const total = ref(0);
const scroll = ref(null);

async function getList() {
  loading.value = true;
  const res = await PermissionApi.getMergeInfo({
    pageCode: route.name.toLowerCase(),
  });
  list.value = res.data;
  total.value = res.total;
  loading.value = false;
}

// onMounted(() => {
//   scroll.value?.addEventListener("scroll", async () => {
//     const el = scroll.value;
//     const isBottom = el.scrollHeight - el.scrollTop <= el.clientHeight + 1;

//     if (isBottom) {
//       if (total.value == list.value.length) return;
//       queryParams.pageNum += 1;
//       await getList2();
//     }
//   });
// });
watch(
  () => route.name,
  () => {
    getList();
  },
  {
    immediate: true,
  }
);
</script>
<style lang="scss" scoped>
.bg-circle {
  width: 27px;
  height: 27px;
  background-color: #fff;
  text-align: center;
  position: absolute;
  top: 0;
  left: -14px;
  .circle {
    width: 19px;
    height: 19px;
    display: inline-block;
    margin-top: 3px;
    border: 1px solid #e5e9ef;
    border-radius: 20px;
    &:after {
      content: "";
      width: 9px;
      height: 9px;
      border-radius: 20px;
      background-color: #d7d7d7;
      position: absolute;
      top: 9px;
      left: 9px;
    }
  }
}
::-webkit-scrollbar {
  display: none;
}
</style>
