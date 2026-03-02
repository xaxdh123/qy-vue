<template>
  <qy-dialog
    :model-value="props.open"
    width="1200px"
    top="20px"
    title="选择属性"
    destroy-on-close
    draggable
    @opened="init"
    @cancel="handleClosed"
    @confirm="confirm"
  >
    <el-row justify="end" class="mb-5"
      ><el-button type="primary" @click="formulaFlag = true">{{
        formulaList.length === 0 ? "选择公式" : formulaList[0].formulaName
      }}</el-button
      ><el-button type="primary" @click="dialogOpen = true">新增属性</el-button
      ><el-button type="danger" @click="delList">批量删除</el-button></el-row
    >

    <el-table
      ref="multipleTableRef"
      :data="tableData"
      border
      style="width: 100%"
      height="500px"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="55" />
      <el-table-column label="编码" property="attrCode" width="200"> </el-table-column>
      <el-table-column label="名称" property="attrName" width="200"> </el-table-column>
      <el-table-column property="attrKeyType" label="类型" width="200"
        ><template #default="{ row }">{{
          getTypeName(row.attrKeyType)
        }}</template></el-table-column
      >

      <el-table-column prop="basicAttributeLimitList" label="内容列表">
        <template #default="{ row }">
          <!-- <div v-if="!props.spu">
            <el-tag
              v-for="i in row.basicAttributeLimitList"
              :key="i.attrLimitDevelopValue"
              style="margin-right: 6px; margin-bottom: 4px"
            >
              {{ i.attrLimitDisplayValue }}
            </el-tag>
          </div>
          <div v-else class="py-4">
            <el-popover
              v-for="spu in row.spuDetail.saleFinishedProductAttrValues"
              :key="spu.originMaterialSpuCode"
              placement="top"
              title="已选择SKU"
              class="mr-2"
              trigger="hover"
              popper-class="material-popper"
            >
              <div>
                <el-tag
                  v-for="i in spu.selectSkus"
                  :key="i.originMaterialSkuCode"
                  size="large"
                  style="margin: 0 4px 2px 0"
                >
                  {{ i.materialSkuName }}[{{ i.originMaterialSkuCode }}]
                </el-tag>
              </div>
              <template #reference>
                <el-badge
                  class="mr-4"
                  :value="`${spu.selectSkus.length}/${spu.allSkus.length}`"
                >
                  <el-tag size="large" class="mb-2 mr-4">
                    {{ spu.materialSpuName }}
                  </el-tag>
                </el-badge>
              </template>
            </el-popover>
          </div> -->
          <div>
            <el-tag
              style="margin-right: 4px"
              v-for="item in row.spuVoList"
              closable
              @close="closeTag(row, item)"
              >{{ item.materialSpuName }}</el-tag
            >
          </div>
        </template>
      </el-table-column>
    </el-table>
    <select-attribute
      v-if="dialogOpen"
      :open="dialogOpen"
      :default-codes="formatAttrs(tableData)"
      attr-key-type="GC-FROM-MK"
      @close="dialogOpen = false"
      @add-attribute="handleAddMaterialAttributes"
      spu
    />
    <SelectRadioFormula
      v-if="formulaFlag"
      :open="formulaFlag"
      @close="formulaFlag = false"
      @save="saveFormula"
      :defaultCodes="formulaList.map((i) => i.formulaCode)"
    ></SelectRadioFormula>
  </qy-dialog>
</template>
<script setup>
import qyDialog from "@qiyin/components/qyDialog/index.vue";
import selectAttribute from "@/components/SelectAttribute";
import { ElButton } from "element-plus";
import { ref, defineProps, defineEmits } from "vue";
import draggable from "vuedraggable";
import SelectRadioFormula from "@/components/SelectRadioFormula";
import { PriceFormAPI } from "@/api/__generated__/index";
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
});
const emit = defineEmits();
const dialogOpen = ref(false);
const formulaFlag = ref(false);
const formulaList = ref([]);
const tableData = ref([]);
const configs = ref([]);
const selsection = ref([]);
const init = async () => {
  const res = await PriceFormAPI.getAttrConfig({ num: 1 });
  configs.value = res.data;
};
function formatAttrs(list) {
  return list.map((attr) => attr.attrCode);
}
const handleAddMaterialAttributes = (val) => {
  tableData.value = val;
  dialogOpen.value = false;
};
const saveFormula = (val) => {
  formulaList.value = val;
  formulaFlag.value = false;
};
const confirm = () => {
  let arr = [];
  tableData.value.map((item) => {
    item.spuVoList.map((item2) => {
      if (formulaList.value.length) {
        item2.formulaCode = formulaList.value[0].formulaCode;
        item2.formulaName = formulaList.value[0].formulaName;
      }
      arr.push(item2);
    });
  });

  emit("save", arr);
};
const handleClosed = () => {
  emit("close");
};
const closeTag = (row, val) => {
  row.spuVoList = row.spuVoList.filter(
    (i) => i.originMaterialSpuCode != val.originMaterialSpuCode
  );
};
const getTypeName = (val) => {
  let arr = configs.value.filter((i) => i.globalKey === val);
  if (arr.length) {
    return arr[0].globalValue;
  } else {
    return "";
  }
};
const handleSelectionChange = (val) => {
  selsection.value = val;
};
const delList = () => {
  selsection.value.map((item) => {
    tableData.value = tableData.value.filter((i) => i.attrCode != item.attrCode);
  });
};
</script>
