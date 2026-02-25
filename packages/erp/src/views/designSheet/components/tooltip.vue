<template>
  <el-tooltip effect="light" placement="right">
    <span class="cursor-pointer">
      {{ props.data.sharedIdCount }}
    </span>
    <template #content>
      <div class="my-2" v-for="item in props.data.sharedOrderIds">
        {{ item
        }}<span
          @click="copyCode(item)"
          class="float-end cursor-pointer ml-4 text-blue-500"
          >复制</span
        >
      </div>
    </template>
  </el-tooltip>
</template>
<script setup>
import { defineProps } from "vue";
import { copy } from "@qiyin/utils";
import { ElMessage } from "element-plus";
const props = defineProps({
  data: {
    type: Object,
    default: {},
  },
});
const copyCode = (val) => {
  copy(val);
  ElMessage.success("复制成功");
};
</script>
