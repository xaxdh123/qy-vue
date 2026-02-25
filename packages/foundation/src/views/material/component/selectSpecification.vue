<template>
  <qyDialog
    title="同步规格"
    :model-value="props.open"
    destroy-on-close
    draggable
    @opened="init"
    @confirm="submit"
    @cancel="handleClosed"
    width="1200px"
    align-center
    append-to-body
  >
    <div class="mb-5">
      <div>
        {{ materialData.materialSpuName }} -
        {{ materialData.originMaterialSpuCode }}
      </div>
      <div style="margin-left: 20px">
        <el-checkbox
          v-for="sku in materialData.productOriginMaterialSkuVoList"
          :key="sku.originMaterialSkuCode"
          :label="sku.originMaterialSkuCode"
          v-model="sku.flag"
        >
          <span :class="[sku.isDel === -1 ? 'line-through' : '']">
            {{ sku.materialSkuName }} -
            {{ sku.originMaterialSkuCode }}
          </span>
        </el-checkbox>
      </div>
    </div>
    <div class="flex justify-between mb-5">
      <div class="selected-attrs">
        <span class="whitespace-nowrap">已选项</span>
        <div v-if="selection.length">
          <el-tooltip content="拖拽选择调整顺序" placement="right" effect="light">
            <div>
              <draggable
                v-model="selection"
                item-key="factorySpecificationCode"
                class="cursor-move"
              >
                <template #item="{ element }">
                  <el-tag
                    closable
                    class="mb-0.5"
                    style="margin-right: 6px"
                    @close="handleCloseTag(element)"
                  >
                    {{ element.factorySpecificationName }}
                  </el-tag>
                </template>
              </draggable>
            </div>
          </el-tooltip>
        </div>
        <div v-else>
          <el-tag type="info"> 无 </el-tag>
        </div>
      </div>
    </div>
    <el-table
      ref="multipleTableRef"
      :data="tableData"
      style="width: 100%"
      height="500px"
      border
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" :selectable="selectable" width="55" />
      <el-table-column prop="factorySpecificationCode" label="编码">
        <template #default="{ row }">
          <!-- <router-link
            :to="getCodePath(row.factorySpecificationCode, true)"
            target="_blank"
            class="underline text-blue-600"
          >
            {{ row.factorySpecificationCode }}
          </router-link> -->
        </template>
      </el-table-column>
      <el-table-column prop="factorySpecificationName" label="名称" />

      <el-table-column prop="sortNo" label="排序" />
      <el-table-column prop="curStatus" label="状态">
        <template #default="{ row }">
          <div :class="row.curStatus === 0 ? '' : 'text-red-500'">
            {{ row.curStatus === 0 ? "启用" : "禁用" }}
          </div>
        </template>
      </el-table-column>
    </el-table>
  </qyDialog>
</template>
<script setup>
import { defineProps } from "vue";
import qyDialog from "@qiyin/components/qyDialog/index.vue";
import { RepositoryAPI, TemplateAPI } from "@api/index";
import draggable from "vuedraggable";
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  material: {
    type: Object,
    default: {},
  },
});
const emit = defineEmits(["add", "close"]);
const tableData = ref([]);
const selection = ref([]);
const materialData = ref({});
const multipleTableRef = ref(null);
const init = () => {
  getList();
  materialData.value = props.material;
  materialData.value.productOriginMaterialSkuVoList.map((item) => {
    item.flag = true;
  });
};

const handleSelectionChange = (arr) => {
  selection.value = arr;
};
const submit = () => {
  let arr = materialData.value.productOriginMaterialSkuVoList.filter((i) => i.flag);

  emit("add", selection.value, arr);
};
const handleClosed = () => {
  emit("close");
};
const getList = async () => {
  const res = await RepositoryAPI.getRepositoryBySpu({
    spu: props.material.originMaterialSpuCode,
  });
  tableData.value = res.data;
};
const handleCloseTag = (element) => {
  selection.value = selection.value.filter(
    (i) => i.factorySpecificationCode !== element.factorySpecificationCode
  );
  multipleTableRef.value.toggleRowSelection(element, false);
};
</script>
<style lang="scss" scoped>
.selected-attrs {
  display: flex;
  span {
    font-weight: bold;
  }
  div {
    margin-left: 3px;
  }
}
</style>
