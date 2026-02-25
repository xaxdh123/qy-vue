<template>
  <div>
    <div style="float: left; margin-top: 5px">属性</div>
    <div style="float: right; margin-top: 5px">
      <el-button
        type="primary"
        @click="setAttributeOpen = true"
        link
        :disabled="props.isEdit"
      >
        选择属性
      </el-button>
      <el-button type="primary" @click="handleAddAttribute" :disabled="props.isEdit">
        生成sku
      </el-button>
    </div>
  </div>
  <div class="controls mb-2">
    <el-popover placement="bottom" trigger="click">
      <template #reference>
        <el-button class="m-2" :disabled="props.isEdit" type="primary" link>
          更改顺序
        </el-button>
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
  </div>

  <el-table
    ref="tableRef"
    row-key="attrCode"
    :data="displayData"
    border
    height="250"
    style="width: 100%; margin-top: 60px"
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
        <el-checkbox v-model="row.curStatus" size="small" :disabled="props.isEdit" />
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
            :disabled="props.isEdit"
          >
            <template #item="{ element, index }">
              <el-tag
                style="margin-right: 6px; margin-top: 5px"
                class="mx-1 cursor-move"
                :closable="!isEdit"
                :disable-transitions="false"
                @close="handleCloseTag(element, $index)"
                @click="upValue(element, index)"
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
            :disabled="props.isEdit"
            @click="
              () => {
                addLimit = true;
                curIndex = $index;
                pre = row.attrCode;
                title = '添加选值';
                baseValue = {};
              }
            "
          >
            添加
          </el-button>
          <el-button
            class="button-new-tag ml-1"
            size="small"
            type="danger"
            :disabled="props.isEdit"
            style="margin-top: 5px"
            @click="
              () => {
                row.basicAttributeLimitList = [];
              }
            "
          >
            清空
          </el-button>
        </div>
      </template>
    </el-table-column>
  </el-table>
  <div></div>

  <select-material
    v-if="setAttributeOpen"
    :open="setAttributeOpen"
    :attr-key-type="KEY_TYPE_ENUM.SINGLE_LIST"
    :selection1="displayData"
    @add-attribute="handleAddAttributes"
    @close="setAttributeOpen = false"
    :selectData="tableData"
  />
  <append-limit
    v-if="addLimit"
    :open="addLimit"
    :unique="pre"
    @close="addLimit = false"
    @add="handleAttributeLimit"
    :obj="baseValue"
    @upBase="upBase"
    :title="title"
  />
</template>

<script setup>
import selectMaterial from "./components/index";
import appendLimit from "./appendLimit.vue";
import { getFirstLetter } from "@/utils";
import { ElMessage, ElMessageBox } from "element-plus";
import draggable from "vuedraggable";
import { KEY_TYPE_ENUM } from "@/utils/enum";
import { getAttrType, getAttributePage } from "@/api/quotation/otherpriceForm";
import { nextTick } from "vue";

const setAttributeOpen = ref(false);
const props = defineProps({
  data: {
    type: Object,
    default: () => ({}),
  },
  open: {
    type: Boolean,
    default: false,
  },
  isEdit: {
    type: Boolean,
    default: false,
  },
  tableContentKeys: {
    type: Array,
    default: () => [],
  },
  tableData: {
    type: Array,
    default: () => [],
  },
  selection: {
    type: Object,
    default: () => ({}),
  },
  recurrence: {
    type: Array,
    default: [],
  },
  row: {
    type: Object,
    default: {},
  },
  defaultData: {
    type: Array,
    default: [],
  },
  attrData: {
    type: Array,
    default: [],
  },
  materialAttrList: {
    type: Array,
    default: [],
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
const title = ref("");
const baseValue = ref();
const emit = defineEmits(["close", "template"]);

function handleClosed() {
  emit("close");
}

const displayData = computed(() => {
  return tableData.value.filter((i) => !i.isDel);
});
function handleCloseTag(value, index) {
  if (!props.isEdit) {
    tableData.value[index].basicAttributeLimitList.splice(
      tableData.value[index].basicAttributeLimitList.indexOf(value),
      1
    );
  }
}

function handleAddAttributes(data) {
  if (tableData.value.length) {
    ElMessageBox({
      title: "覆盖数据",
      message: "确认要覆盖表格的数据吗？",
      type: "warning",
      showCancelButton: true,
      confirmButtonText: "确认",
      cancelButtonText: "取消",
      beforeClose: async (action, instance, done) => {
        if (action === "confirm") {
          instance.confirmButtonLoading = true;
          instance.confirmButtonText = "覆盖中...";
          // eslint-disable-next-line prefer-const
          tableData.value = data;
          // tableData.value = data
          // 清除选中状态
          tableRef.value.clearSelection();
          let arr = [];
          props.materialAttrList.map((item) => {
            let arr2 = tableData.value.filter((i) => i.attrCode == item.attrCode);
            if (arr2.length == 0) {
              arr.push(item);
            }
          });
          tableData.value = [...arr, ...tableData.value];
          // 清除内容选择
          inputVisible.value.forEach((item, index) => {
            inputVisible.value[index] = false;
          });

          handleAdd();

          done();
        } else {
          done();
        }
      },
    });
  } else {
    tableData.value = data;
    // tableData.value = data
    // 清除选中状态
    tableRef.value.clearSelection();
    // 清除内容选择
    inputVisible.value.forEach((item, index) => {
      inputVisible.value[index] = false;
    });

    handleAdd();
  }
  setAttributeOpen.value = false;
}

function handleAttributeLimit(data, i, key) {
  tableData.value[curIndex.value].basicAttributeLimitList.push({
    attrLimitDisplayValue: i.label,
    attrLimitDevelopValue: i.value,
    attrCode: key,
  });
  addLimit.value = false;
  upAttrBase();
}
async function getAttrValue() {
  const res = await getAttrType(1);

  config.value = [{ globalKey: "", globalValue: "全部类型" }, ...res.data];

  return config.value;
}
function getType(type) {
  return config.value.find((i) => i.globalKey === type)?.globalValue || "";
}

async function handleAddAttribute() {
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
      attrUnit: item.attrUnit,
    };
  });

  const composed = [];

  // 递归函数，用于计算数组的组合
  function recursiveCombine(combination, index, index2) {
    // 如果当前索引超出了数组的范围，则将当前组合加入结果数组
    if (index === selection.length) {
      composed.push(combination);
      return;
    }
    // 使用当前元素和当前组合的副本调用递归函数
    if (selection[index].curStatus) {
      // 遍历当前数组的所有元素
      selection[index].basicAttributeLimitList.forEach((item, i2) => {
        recursiveCombine([...combination, item], index + 1, i2);
      });
    } else {
      const item =
        index2 <= selection[index].basicAttributeLimitList.length - 1
          ? selection[index].basicAttributeLimitList.find((item, i2) => {
              return i2 === index2;
            })
          : {
              attrLimitDisplayValue: "?",
              attrLimitDevelopValue: "?",
              attrCode: selection[index].attrCode,
            };
      recursiveCombine([...combination, item], index + 1, index2);
    }
  }

  recursiveCombine([], 0, 0);

  if (!composed.length) {
    return ElMessage.error("请先选择属性");
  }

  let array3 = composed.map((item1, index) => {
    const data = { sortNo: index };
    let materialSkuName = "";
    let originMaterialSkuCode = "";
    data.productOriginMaterialSkuAttrValues = item1.map((val) => {
      data[val.attrCode] = val.attrLimitDisplayValue;
      materialSkuName += val.attrLimitDisplayValue;
      originMaterialSkuCode += `-${getFirstLetter(val.attrLimitDevelopValue)}`;
      return {
        attributeCode: val.attrCode,
        attrValueDisplay: val.attrLimitDisplayValue,
        attrValueDevelop: val.attrLimitDevelopValue,
        sortNo: val.sortNo,
      };
    });
    if (route.name === "MaterialEdit") {
      data.edit = true;
    }
    data.materialSkuName = materialSkuName;
    data.originMaterialSkuCode = originMaterialSkuCode;
    return data;
  });
  if (route.name === "MaterialEdit") {
    // eslint-disable-next-line no-const-assign
    array3 = [];
  }

  emit("template", { selection, array3 }, "template");
}
function init() {
  nextTick(() => {});

  tableData.value = [...props.selection];
}
async function handleAdd() {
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
      attrUnit: item.attrUnit,
    };
  });

  const composed = [];

  // 递归函数，用于计算数组的组合
  function recursiveCombine(combination, index, index2) {
    // 如果当前索引超出了数组的范围，则将当前组合加入结果数组
    if (index === selection.length) {
      composed.push(combination);
      return;
    }
    // 使用当前元素和当前组合的副本调用递归函数
    if (selection[index].curStatus) {
      // 遍历当前数组的所有元素
      selection[index].basicAttributeLimitList.forEach((item, i2) => {
        recursiveCombine([...combination, item], index + 1, i2);
      });
    } else {
      const item =
        index2 <= selection[index].basicAttributeLimitList.length - 1
          ? selection[index].basicAttributeLimitList.find((item, i2) => {
              return i2 === index2;
            })
          : {
              attrLimitDisplayValue: "?",
              attrLimitDevelopValue: "?",
              attrCode: selection[index].attrCode,
            };
      recursiveCombine([...combination, item], index + 1, index2);
    }
  }

  recursiveCombine([], 0, 0);

  if (!composed.length) {
    return ElMessage.error("请先选择属性");
  }

  let array3 = composed.map((item1, index) => {
    const data = { sortNo: index };
    let materialSkuName = "";
    let originMaterialSkuCode = "";
    data.productOriginMaterialSkuAttrValues = item1.map((val) => {
      data[val.attrCode] = val.attrLimitDisplayValue;
      materialSkuName += val.attrLimitDisplayValue;
      originMaterialSkuCode += `-${getFirstLetter(val.attrLimitDevelopValue)}`;
      return {
        attributeCode: val.attrCode,
        attrValueDisplay: val.attrLimitDisplayValue,
        attrValueDevelop: val.attrLimitDevelopValue,
        sortNo: val.sortNo,
      };
    });
    if (route.name === "MaterialEdit") {
      data.edit = true;
    }
    data.materialSkuName = materialSkuName;
    data.originMaterialSkuCode = originMaterialSkuCode;
    return data;
  });
  if (route.name === "MaterialEdit") {
    // eslint-disable-next-line no-const-assign
    array3 = [];
  }

  emit("temp", selection);
}
init();
getAttrValue();
const upValue = (val, i) => {
  if (!props.isEdit) {
    baseValue.value = val;
    baseValue.value.sortNo = i;
    addLimit.value = true;
    title.value = "修改选值";
  }
};
const upBase = (val) => {
  baseValue.value.attrLimitDevelopValue = val.value;
  baseValue.value.attrLimitDisplayValue = val.label;
  baseValue.value.sortNo = val.sortNo;
  addLimit.value = false;
  upAttrBase();
};
watch(
  () => props.selection,
  async () => {
    tableData.value = props.selection;

    // if (props.recurrence.length) {
    //   let obj = {
    //     category: [],
    //     code: '',
    //     conditions: '',
    //     page: 1,
    //     pageSize: 10,
    //     type: ''
    //   }
    //   let arr = [...props.recurrence]
    //   const groupedArrays = arr.reduce((result, item) => {
    //     const existingArray = result.find(
    //       (arr) => arr[0]?.sortNo === item.sortNo
    //     )
    //     if (existingArray) {
    //       existingArray.push(item)
    //     } else {
    //       result.push([item])
    //     }
    //     return result
    //   }, [])

    //   groupedArrays[0].map((item) => {
    //     item.basicAttributeLimitList = []
    //   })

    //   props.recurrence.map((item) => {
    //     groupedArrays[0].map((item2) => {
    //       if (item.attrCode == item2.attrCode) {
    //         item2.basicAttributeLimitList.push(item)
    //       }
    //     })
    //   })
    //   tableData.value = []
    //   for (let i = 0; i < groupedArrays[0].length; i++) {
    //     tableData.value.push(props.recurrence[i])
    //   }

    //   tableData.value = tableData.value.map((item) => {
    //     const newItem = Object.assign({}, item) // 使用浅拷贝创建一个新对象
    //     if (
    //       newItem.basicAttributeLimitList &&
    //       Array.isArray(newItem.basicAttributeLimitList) &&
    //       newItem.basicAttributeLimitList.length > 0
    //     ) {
    //       delete newItem.basicAttributeLimitList[0].basicAttributeLimitList
    //     }
    //     return newItem
    //   })
    //   tableData.value.map((item) => {
    //     item.basicAttributeLimitList.map((item2) => {
    //       delete item2.sortNo
    //     })
    //   })

    //   tableData.value.map(async (item) => {
    //     obj.code = item.attrCode
    //     const { data } = await getAttributePage(obj)
    //     item.attrKeyType = data.records[0].attrKeyType
    //   })
    // }
  }
);
const upAttrBase = () => {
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

  const composed = [];

  // 递归函数，用于计算数组的组合
  function recursiveCombine(combination, index, index2) {
    // 如果当前索引超出了数组的范围，则将当前组合加入结果数组
    if (index === selection.length) {
      composed.push(combination);
      return;
    }
    // 使用当前元素和当前组合的副本调用递归函数
    if (selection[index].curStatus) {
      // 遍历当前数组的所有元素
      selection[index].basicAttributeLimitList.forEach((item, i2) => {
        recursiveCombine([...combination, item], index + 1, i2);
      });
    } else {
      const item =
        index2 <= selection[index].basicAttributeLimitList.length - 1
          ? selection[index].basicAttributeLimitList.find((item, i2) => {
              return i2 === index2;
            })
          : {
              attrLimitDisplayValue: "?",
              attrLimitDevelopValue: "?",
              attrCode: selection[index].attrCode,
            };
      recursiveCombine([...combination, item], index + 1, index2);
    }
  }

  recursiveCombine([], 0, 0);

  if (!composed.length) {
    return ElMessage.error("请先选择属性");
  }

  let array3 = composed.map((item1, index) => {
    const data = { sortNo: index };
    let materialSkuName = "";
    let originMaterialSkuCode = "";
    data.productOriginMaterialSkuAttrValues = item1.map((val) => {
      data[val.attrCode] = val.attrLimitDisplayValue;
      materialSkuName += val.attrLimitDisplayValue;
      originMaterialSkuCode += `-${getFirstLetter(val.attrLimitDevelopValue)}`;
      return {
        attributeCode: val.attrCode,
        attrValueDisplay: val.attrLimitDisplayValue,
        attrValueDevelop: val.attrLimitDevelopValue,
        sortNo: val.sortNo,
      };
    });
    if (route.name === "MaterialEdit") {
      data.edit = true;
    }
    data.materialSkuName = materialSkuName;
    data.originMaterialSkuCode = originMaterialSkuCode;
    return data;
  });
  if (route.name === "MaterialEdit") {
    // eslint-disable-next-line no-const-assign
    array3 = [];
  }

  emit("upAttrBase", { selection, array3 }, "upAttrBase");
};
watch(
  () => props.defaultData,
  () => {
    tableData.value = props.defaultData;
  }
);
watch(
  () => tableData.value,
  () => {
    emit("changeSortNo", tableData.value);
  }
);
watch(
  () => props.attrData,
  () => {
    let arr = [];
    props.attrData.map((item) => {
      item.productOriginMaterialSkuAttrValues.map((item2) => {
        arr.push(item2);
      });
    });

    arr.map((item) => {
      tableData.value.map((item2) => {
        if (item.attributeCode == item2.attrCode) {
          let arr2 = item2.basicAttributeLimitList.filter(
            (i) => i.attrLimitDevelopValue == item.attrLimitDevelopValue
          );
          if (arr2.length == 0) {
            let obj = {
              attrLimitDevelopValue: item.attrLimitDevelopValue,
              attrLimitDisplayValue: item.attrValueDisplay,
              sortNo: item2.basicAttributeLimitList.length,
              attrCode: item.attributeCode,
            };
            item2.basicAttributeLimitList.push(obj);
          }
        }
      });
    });
  }
);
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
  position: relative;
}
:deep(.tag-wrapper) {
  width: 605px !important;
  height: 30px;
  overflow: initial;
}
.m-2 {
  position: absolute;
  top: -21px;
  right: 162px;
}
</style>
