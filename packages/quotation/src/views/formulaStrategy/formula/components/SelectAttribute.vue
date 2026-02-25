<template>
  <Dialog
    :open="props.open"
    :category="PriceFormAPI.getAttrCategory"
    :categoryFormatter="['cateName', 'cateAttrCode']"
    :query="PriceFormAPI.getAttrPage"
    :tagName="'attrName'"
    :mainKey="'attrCode'"
    :selection="'multi'"
    :title="'选择入参'"
    @close="emit('close')"
    @submit="save"
    :selected="defaultList"
    top="20px"
    :select="selecAdd"
    :type="props.type"
    :queryParams="{
      type: props.type[0].value,
    }"
  >
    <template v-slot:cols>
      <el-table-column prop="attrCode" label="编码" width="120" show-overflow-tooltip />
      <el-table-column prop="attrName" label="名称" width="180" show-overflow-tooltip />

      <!-- <el-table-column
            prop="attrKeyType"
            label="类型"
            width="140"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <div>
                {{ getType(row.attrKeyType) }}
              </div>
            </template>
          </el-table-column> -->
      <el-table-column prop="basicAttributeLimitList" label="内容列表">
        <template #default="{ row }">
          <div>
            <el-tag
              v-for="i in row.basicAttributeLimitList"
              :key="i.attrLimitDevelopValue"
              style="margin-right: 6px; margin-bottom: 4px"
            >
              {{ i.attrLimitDisplayValue }}
            </el-tag>
          </div>
        </template>
      </el-table-column>
    </template>
  </Dialog>
</template>
<script setup>
import PriceFormAPI from "@/api/__generated__/PriceForm";
import Dialog from "@qiyin/components/Dialog/index.vue";
import { ref, defineProps, defineEmits } from "vue";
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  defaultList: {
    type: Array,
    default: [],
  },
  type: {
    type: Array,
    default: [],
  },
});
const emit = defineEmits();

const save = ({ selection }) => {
  emit("save", selection);
};
</script>
