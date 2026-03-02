<template>
  <qy-dialog :layout="false" align-center v-model="props.open" title="批量处理产品和部件" @cancel="close">
    <el-tabs v-model="activeName" :stretch="true">
      <el-tab-pane label="新增属性" name="assembly">
        <Assembly ref="addWidgetRef" @close="close" :code="props.attrData?.attrCode" />
      </el-tab-pane>
      <el-tab-pane label="删除属性" name="product">
        <Product ref="selectWidgetRef" @close="close" :code="props.attrData?.attrCode" />
      </el-tab-pane>
    </el-tabs>
  </qy-dialog>
</template>
<script setup>
import Product from "./Product.vue";
import Assembly from "./Assembly.vue";
import { ref, defineProps, defineEmits } from "vue";
import qyDialog from "@qiyin/components/qyDialog/index.vue";

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  attrData: {
    type: Object,
    default: null,
  },
});
const emit = defineEmits(["close", "save"]);
const activeName = ref("assembly");

const close = () => {
  emit("close");
};
</script>
<style scoped>
.el-tab-pane {
  width: 100%;
}
</style>
