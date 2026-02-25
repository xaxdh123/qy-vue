<template>
  <!-- <el-dialog
    :model-value="props.open"
    title="属性(列)管理"
    width="1200px"
    draggable
    @closed="handleClosed"
    @opened="init"
  > -->
  <div>
    <div class="border">
      <div class="flex items-center justify-between mb-2">
        <span class="text-lg font-[500]">属性列表</span>
        <div class="text-right">
          <el-popover placement="bottom" trigger="click">
            <template #reference>
              <el-button class="mb-1"> 更改顺序 </el-button>
            </template>
            <div v-if="displayData.length" class="tag-wrapper">
              <draggable
                v-model="tableData"
                item-key="attrCode"
                @start="drag = true"
                @end="drag = false"
              >
                <template #item="{ element }">
                  <el-tag
                    size="large"
                    class="w-full cursor-move mb-1 overflow-hidden"
                    style="justify-content: left"
                  >
                    <div class="flex items-center text-ellipsis">
                      <el-icon class="mr-1">
                        <Menu />
                      </el-icon>
                      <div class="text-ellipsis truncate w-20">
                        {{ element.attrName }}
                      </div>
                    </div>
                  </el-tag>
                </template>
              </draggable>
            </div>
            <div v-else>
              <el-empty
                description="请先添加属性"
                style="--el-empty-padding: 10px"
                :image-size="80"
              />
            </div>
          </el-popover>
          <el-button class="mb-1" @click="setAttributeOpen = true"> 选择属性 </el-button>
          <el-button class="mb-1" type="primary" @click="handleAddAttribute">
            新增SKU
          </el-button>
        </div>
      </div>
    </div>

    <el-table
      ref="tableRef"
      row-key="attrCode"
      :data="displayData"
      border
      style="width: 100%"
    >
      <el-table-column prop="attrCode" label="编码" width="120" show-overflow-tooltip />
      <el-table-column prop="attrName" label="名称" width="180" />
      <el-table-column prop="attrKeyType" label="类型" width="140">
        <template #default="{ row }">
          <div>
            {{ getType(row.attrKeyType) }}
          </div>
        </template>
      </el-table-column>
      <el-table-column align="center" prop="curStatus" label="交叉生成" width="120">
        <template #default="{ row }">
          <el-checkbox v-model="row.curStatus" size="small" />
        </template>
      </el-table-column>
      <el-table-column
        prop="basicAttributeLimitList"
        label="内容列表(未参与交叉生成，紧跟上条属性依次排列)"
      >
        <template #default="{ row, $index }">
          <div style="width: 100%; display: flex; flex-wrap: wrap">
            <draggable
              v-model="row.basicAttributeLimitList"
              item-key="attrLimitDevelopValue"
            >
              <template #item="{ element }">
                <el-tag
                  style="margin-right: 6px; margin-top: 5px"
                  class="mx-1 cursor-move"
                  closable
                  :disable-transitions="false"
                  @close="handleCloseTag(element, $index)"
                >
                  {{ element.attrLimitDisplayValue }}
                </el-tag>
              </template>
            </draggable>
            <el-button
              class="button-new-tag ml-1"
              size="small"
              type="success"
              style="margin-top: 5px"
              @click="
                () => {
                  addLimit = true;
                  curIndex = $index;
                  pre = row.attrCode;
                }
              "
            >
              添加
            </el-button>
            <el-button
              class="button-new-tag ml-1"
              size="small"
              type="danger"
              style="margin-top: 5px"
              @click="
                () => {
                  row.basicAttributeLimitList = [];
                  addSelections();
                }
              "
            >
              清空
            </el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
  </div>

  <!-- </el-dialog> -->
  <select-material
    v-if="setAttributeOpen"
    :open="setAttributeOpen"
    :attr-key-type="KEY_TYPE_ENUM.SINGLE_LIST"
    :default-codes="displayData.map((val) => val.attrCode)"
    @add-attribute="handleAddAttributes"
    @close="setAttributeOpen = false"
  />
  <append-limit
    v-if="addLimit"
    :open="addLimit"
    :unique="pre"
    @close="addLimit = false"
    @add="handleAttributeLimit"
  />
</template>

<script setup>
import { GlobalAPI } from "@/api/system";
import selectMaterial from "@/components/SelectAttribute";
import appendLimit from "./appendLimit.vue";
// import appendLimit from '@/components/AppendLimit'
import { getFirstLetter } from "@/utils";
import { ElMessage } from "element-plus";
import draggable from "vuedraggable";
import { KEY_TYPE_ENUM, ROUTE_NAME_ENUM } from "@/utils/enum";
import { getOriginMaterialSkuCode, getMaterialSkuName } from "./utils";

const setAttributeOpen = ref(false);
const props = defineProps({
  data: {
    type: Object,
    default: () => ({}),
  },
  isEdit: {
    type: Boolean,
    default: false,
  },
  tableContentKeys: {
    type: Array,
    default: () => [],
  },
  selection: {
    type: Object,
    default: () => ({}),
  },
});
const route = useRoute();
const inputVisible = ref([]);
const addLimit = ref(false);
const tableRef = ref(null);
const pre = ref(null);
const config = ref([]);
const tableData = ref([]);
const curIndex = ref(null);
const emit = defineEmits(["close", "attr", "generate"]);

const displayData = computed(() => {
  return tableData.value.filter((i) => !i.isDel);
});
function handleCloseTag(value, index) {
  tableData.value[index].basicAttributeLimitList.splice(
    tableData.value[index].basicAttributeLimitList.indexOf(value),
    1
  );
}

function handleAddAttributes(data) {
  tableData.value = data;
  // 清除选中状态
  tableRef.value.clearSelection();
  // 清除内容选择
  inputVisible.value.forEach((item, index) => {
    inputVisible.value[index] = false;
  });
  setAttributeOpen.value = false;
  addSelections();
}

function handleAttributeLimit(i) {
  tableData.value[curIndex.value].basicAttributeLimitList.push({
    attrCode: pre.value,
    attrLimitDisplayValue: i.label,
    attrLimitDevelopValue: i.value,
    sortNo: i.sortNo,
  });
  addLimit.value = false;
  addSelections();
}
async function getAttrValue() {
  const res = await GlobalAPI.getConfig(1);
  config.value = [{ globalKey: "", globalValue: "全部类型" }, ...res.data];
  return config.value;
}
function getType(type) {
  return config.value.find((i) => i.globalKey === type)?.globalValue || "";
}

function addSelections() {
  const selection = displayData.value.map((item, index) => {
    return {
      curStatus: index === 0 ? 1 : item.curStatus,
      label: item.attrName,
      value: item.attrCode,
      attrName: item.attrName,
      attrCode: item.attrCode,
      basicAttributeLimitList: item.basicAttributeLimitList,
      attrKeyType: item.attrKeyType,
      sortNo: index,
    };
  });
  emit("attr", selection);
}

async function handleAddAttribute() {
  const attrs = displayData.value.map((item, index) => {
    return {
      curStatus: index === 0 ? 1 : item.curStatus,
      label: item.attrName,
      value: item.attrCode,
      attrName: item.attrName,
      attrCode: item.attrCode,
      basicAttributeLimitList: item.basicAttributeLimitList,
      attrKeyType: item.attrKeyType,
      sortNo: index,
    };
  });

  if (!attrs.length) {
    return emit("generate", { attrs: [], composedSKU: [] });
  }

  const composed = [];

  // 递归函数，用于计算数组的组合
  function recursiveCombine(combination, index, index2) {
    // 如果当前索引超出了数组的范围，则将当前组合加入结果数组
    if (index === attrs.length) {
      composed.push(combination);
      return;
    }
    // 使用当前元素和当前组合的副本调用递归函数
    if (attrs[index].curStatus) {
      // 遍历当前数组的所有元素
      attrs[index].basicAttributeLimitList.forEach((item, i2) => {
        recursiveCombine([...combination, item], index + 1, i2);
      });
    } else {
      const item =
        index2 <= attrs[index].basicAttributeLimitList.length - 1
          ? attrs[index].basicAttributeLimitList.find((item, i2) => {
              return i2 === index2;
            })
          : {
              attrLimitDisplayValue: "?",
              attrLimitDevelopValue: "?",
              attrCode: attrs[index].attrCode,
            };
      recursiveCombine([...combination, item], index + 1, index2);
    }
  }

  recursiveCombine([], 0, 0);

  let composedSKU = composed.map((item1, index) => {
    const data = { sortNo: index };
    data.productOriginMaterialSkuAttrValues = item1.map((val) => {
      data[val.attrCode] = val.attrLimitDisplayValue;
      return {
        attributeCode: val.attrCode,
        attrValueDisplay: val.attrLimitDisplayValue,
        attrValueDevelop: val.attrLimitDevelopValue,
        sortNo: val.sortNo,
      };
    });

    data.materialSkuName = getMaterialSkuName(data.productOriginMaterialSkuAttrValues);
    data.originMaterialSkuCode = getOriginMaterialSkuCode(
      data.productOriginMaterialSkuAttrValues
    );
    return data;
  });
  emit("generate", { attrs, composedSKU });
}

function init() {
  tableData.value = props.selection;
}
init();
getAttrValue();
</script>
<style lang="scss" scoped>
.multi-default {
  border: 1px solid #cccccc;
  padding: 4px 12px;
  border-radius: 4px;
  width: 100%;
  min-height: 32px;
  > * {
    margin-right: 6px;
  }
}
.controls {
  margin-top: 24px;
}
:deep(.tag-wrapper) {
  width: 605px !important;
  height: 30px;
  overflow: initial;
}
</style>
