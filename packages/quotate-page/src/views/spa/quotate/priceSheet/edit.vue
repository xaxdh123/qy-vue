<template>
  <el-dialog
    title="编辑"
    :model-value="props.open"
    destroy-on-close
    draggable
    @opened="init"
    @closed="emit('close')"
    width="800px"
    align-center
    append-to-body
  >
    <el-form :model="form" label-width="150px">
      <el-form-item label="商品名称">
        <el-input v-model="form.prod_name" />
      </el-form-item>
      <el-form-item label="规格">
        <el-input v-model="form.spec" />
      </el-form-item>
      <el-form-item label="数量">
        <el-input v-model="form.priceNum" />
      </el-form-item>
      <el-form-item label="材质">
        <el-input v-model="form.mate" />
      </el-form-item>
      <el-form-item label="工艺">
        <el-input v-model="form.craft" />
      </el-form-item>
      <el-form-item label="不含税单价/(元/个)">
        <el-input v-model="form.unitPrice" />
      </el-form-item>
      <el-form-item label="含税单价/(元/个)">
        <el-input v-model="form.unitPriceTax" />
      </el-form-item>
      <el-form-item label="不含税价格(元)">
        <el-input v-model="form.totalPrice" />
      </el-form-item>
      <el-form-item label="含税价格(元)">
        <el-input v-model="form.totalPriceTax" />
      </el-form-item>
    </el-form>
    <div class="flex justify-end mt-5">
      <el-button @click="save">确定</el-button
      ><el-button @click="emit('close')">取消</el-button>
    </div>
  </el-dialog>
</template>
<script setup>
import { defineProps, defineEmits } from "vue";
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  data: {
    type: Object,
    default: null,
  },
});
const emit = defineEmits(["close", "save"]);
const form = reactive({});
const init = () => {
  Object.assign(form, props.data);
};
const save = () => {
  emit("save", form);
};
</script>
