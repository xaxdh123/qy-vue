<template>
  <Dialog
    :open="props.open"
    :query="StrategyAPI.getErpDesignStrategyLimitList"
    :tagName="'strategyLimitName'"
    :mainKey="'strategyLimitId'"
    :selection="props.selection"
    :title="'选择限制条件'"
    @close="emit('close')"
    @submit="save"
    :selected="selection"
  >
    <template v-slot:cols>
      <el-table-column label="限制条件id" align="center" property="strategyLimitId" />

      <el-table-column property="strategyLimitName" label="限制条件名称" align="center" />
    </template>
  </Dialog>
</template>
<script setup>
import { StrategyAPI } from "@api/index";
import Dialog from "@qiyin/components/Dialog";
import { ref, defineProps, defineEmits } from "vue";
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  selected: {
    type: Array,
    default: [],
  },
  selection: {
    type: String,
    default: "single",
  },
});
const emit = defineEmits();
const selection = ref([]);
const init = () => {
  selection.value = JSON.parse(JSON.stringify(props.selected));
};
const save = ({ selection }) => {
  emit("save", selection);
};
init();
</script>
