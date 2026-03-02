<template>
  <Dialog
    :open="open"
    :category="PriceFormAPI.getAttrCategory"
    :categoryFormatter="['cateName', 'cateAttrCode']"
    :query="PriceFormAPI.getAttrPage"
    :tagName="'attrName'"
    :mainKey="'attrCode'"
    :selection="props.selection"
    :title="'选择属性'"
    :type="
      configs.map((i) => ({
        value: i.globalKey,
        label: i.globalValue,
      }))
    "
    @close="emit('close')"
    @submit="save"
    :selected="defaultSelection"
  >
    <template v-slot:cols>
      <el-table-column label="编码" align="center" width="120" property="attrCode" />

      <el-table-column property="attrName" label="名称" width="180" align="center" />
      <el-table-column label="类型" align="center" width="140"
        ><template #default="{ row }">
          {{ getTypeName(row.attrKeyType) }}
        </template></el-table-column
      >
      <el-table-column label="内容列表" align="center"
        ><template #default="{ row }">
          <div>
            <el-tag
              v-for="i in row.basicAttributeLimitList"
              :key="i.attrLimitDevelopValue"
              style="margin-right: 6px; margin-bottom: 4px"
            >
              {{ i.attrLimitDisplayValue }}
            </el-tag>
          </div></template
        ></el-table-column
      >
    </template>
  </Dialog>
</template>
<script setup>
import { PriceFormAPI } from "@/api/__generated__/index";
import Dialog from "@qiyin/components/Dialog";
import { usePaginationSelect } from "@qiyin/hooks";

import { ref, defineProps, defineEmits } from "vue";
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  defaultCodes: {
    type: Array,
    default: [],
  },
  selection: {
    type: String,
    default: "single",
  },
});
const emit = defineEmits();
const configs = ref([]);
const { selection, defaultSelection, setDefaultSelect } = usePaginationSelect({
  service: PriceFormAPI.getDetails,
  defaultCodes: props.defaultCodes,
});
const getType = async () => {
  const res = await PriceFormAPI.getAttrConfig({ num: 1 });
  configs.value = res.data;
};
const save = ({ selection }) => {
  emit("save", selection);
};
const getTypeName = (val) => {
  let arr = configs.value.filter((i) => i.globalKey === val);
  if (arr.length) {
    return arr[0].globalValue;
  } else {
    return "";
  }
};
getType();
setDefaultSelect();
</script>
