<template>
  <el-dialog
    :model-value="props.open"
    :title="isflag ? '编辑SKU' : '新增SKU'"
    width="960px"
    destroy-on-close
    draggable
    @opened="init"
    @closed="handleClosed"
    align-center
    append-to-body
    z-index="2000"
  >
    <div>
      <el-form :label-width="90" label-position="right" inline>
        <el-row>
          <p>其他属性</p>
        </el-row>
        <el-row justify="space-between">
          <el-col :span="10">
            <div v-for="(item, index) in tableData" :key="item?.value || index">
              <template v-if="index % 2 === 0">
                <el-form-item prop="attrCode" :label="item.label" style="width: 100%">
                  <template v-if="item.attrKeyType === KEY_TYPE_ENUM.INTEGER">
                    <el-input
                      v-model="attrValueDevelop[index]"
                      placeholder="请输入数字"
                    />
                  </template>
                  <template v-else-if="item.attrKeyType === KEY_TYPE_ENUM.TEXT">
                    <el-input
                      v-model="attrValueDevelop[index]"
                      placeholder="请输入文字"
                    />
                  </template>
                  <template v-else>
                    <el-select
                      v-model="attrValueDevelop[index]"
                      style="width: 100%"
                      placeholder="选择单位"
                    >
                      <el-option
                        v-for="(unit, index) in item.basicAttributeLimitList"
                        :key="unit.attrLimitDevelopValue"
                        :label="unit.attrLimitDisplayValue"
                        :value="unit.attrLimitDisplayValue"
                      />
                    </el-select>
                  </template>
                </el-form-item>
              </template>
            </div>
          </el-col>
          <el-col :span="10">
            <div v-for="(item, index) in tableData" :key="item?.value || index">
              <template v-if="index % 2 !== 0">
                <el-form-item
                  prop="attrCode"
                  :label="item?.label || index"
                  style="width: 100%"
                >
                  <template v-if="item.attrKeyType === KEY_TYPE_ENUM.INTEGER">
                    <el-input
                      v-model="attrValueDevelop[index]"
                      placeholder="请输入数字"
                    />
                  </template>
                  <template v-else-if="item.attrKeyType === KEY_TYPE_ENUM.TEXT">
                    <el-input
                      v-model="attrValueDevelop[index]"
                      placeholder="请输入文字"
                    />
                  </template>
                  <template v-else>
                    <el-select
                      v-model="attrValueDevelop[index]"
                      style="width: 100%"
                      placeholder="选择单位"
                    >
                      <el-option
                        v-for="unit in item.basicAttributeLimitList"
                        :key="unit.attrLimitDevelopValue"
                        :label="unit.attrLimitDisplayValue"
                        :value="unit.attrLimitDisplayValue"
                      />
                    </el-select>
                  </template>
                </el-form-item>
              </template>
            </div>
          </el-col>
        </el-row>
        <div>
          <div class="text-center">
            <el-button type="primary" class="w-250Mt-10" @click="handleAddAttribute">
              确定
            </el-button>
          </div>
        </div>
      </el-form>
    </div>
  </el-dialog>
</template>

<script setup>
import { MaterialAPI } from "@/api/system";
import { usePinyin } from "@/hooks";
import { getFirstLetter } from "@/utils";
import { KEY_TYPE_ENUM } from "@/utils/enum";
const props = defineProps({
  open: {
    type: Boolean,
    default: true,
  },
  selection1: {
    type: Object,
    default: () => ({}),
  },
  selection2: {
    type: Object,
    default: () => ({}),
  },
  isflag: {
    type: Boolean,
    default: false,
  },
});
const standbyList = ref([]);
const standbyList1 = ref([]);
const attrValueDevelop = ref([]);
const letters = ref("");
const tableData = ref([]);
const queryForm = reactive({
  materialSkuName: "",
  originMaterialSkuCode: "",
  sortNo: 0,
  curStatus: 0,
});
const firstLetter = usePinyin(toRef(queryForm, "materialSkuName"));
watch(firstLetter, () => {
  queryForm.originMaterialSkuCode = firstLetter.value;
});

const emit = defineEmits(["close", "add-sku"]);

function handleClosed() {
  emit("close");
}

function handleAddAttribute() {
  // letters 重置这个前缀  && 生成一个临时传值对象
  const obj = {};
  letters.value = "";
  const productOriginMaterialSkuAttrValues = [];

  const array2 = [];
  for (const index in props.selection1) {
    const item = props.selection1[index];
    const data = {
      attributeCode: item.attrCode,
      attrValueDisplay: attrValueDevelop.value[index],
    };

    if (item.basicAttributeLimitList !== "undefined") {
      const attrValueDevelop = item.basicAttributeLimitList.find((i) => {
        return i.attrLimitDisplayValue === data.attrValueDisplay;
      });
      if (attrValueDevelop) {
        letters.value += "-" + getFirstLetter(attrValueDevelop.attrLimitDevelopValue);
        data.attrValueDevelop = attrValueDevelop.attrLimitDevelopValue;
      } else {
        data.attrValueDevelop = data.attrValueDisplay;
      }
    }

    productOriginMaterialSkuAttrValues.push(data);
    array2[item.attrCode] = attrValueDevelop.value[index];
  }
  if (letters.value && queryForm.originMaterialSkuCode) {
    obj.originMaterialSkuCode = `${letters.value}-${queryForm.originMaterialSkuCode}`;
  } else {
    if (letters.value) {
      obj.originMaterialSkuCode = `${letters.value}`;
    } else if (queryForm.originMaterialSkuCode) {
      obj.originMaterialSkuCode = `-${queryForm.originMaterialSkuCode}`;
    } else {
      obj.originMaterialSkuCode = "";
    }
  }
  const body = {
    ...queryForm,
    ...array2,
    standbyList: standbyList.value,
    standbyList1: standbyList1.value,
    productOriginMaterialSkuAttrValues,
    ...obj,
  };

  emit("add-sku", body, "formSku");
}

async function init() {
  console.log(props.selection2);
  if (Object.keys(props.selection2).length !== 0) {
    // standbyList.value = props.selection2.standbyList
    // props.selection2.standbyList1 = standbyList.value
    queryForm.materialSkuName = props.selection2.temp;
    queryForm.sortNo = props.selection2.sortNo;

    if (props.selection2.productOriginMaterialSkuAttrValues.length) {
      props.selection1.forEach((item) => {
        for (let key in props.selection2) {
          if (item.attrCode === key) {
            attrValueDevelop.value.push(props.selection2[key]);
          }
        }
      });
      // props.selection2.productOriginMaterialSkuAttrValues.forEach((item) => {
      //   if (item.attrValueDisplay) {
      //     attrValueDevelop.value.push(item.attrValueDisplay)
      //   } else {
      //     attrValueDevelop.value.push(item.attrLimitDisplayValue)
      //   }
      // })
    }
    // const arr = standbyList.value.map((item) => {
    //   return item.standbySkuCode
    // })
    let res;
    // if (arr !== []) {
    //   res = await MaterialAPI.getSpuBySku(arr)
    // }
    standbyList1.value = res ? res.data : [];
  }
  if (props.isflag) {
    Object.assign(queryForm, props.selection2);
  }
  tableData.value = JSON.parse(JSON.stringify(props.selection1));
  tableData.value.map((item1) => {
    item1.basicAttributeLimitList = item1.basicAttributeLimitList.filter(
      (item, index, array) => {
        // 检查当前项是否与之前的任何一项都不相同
        return !array.slice(0, index).some((prevItem) => {
          return (
            prevItem.attrLimitDevelopValue === item.attrLimitDevelopValue &&
            prevItem.attrLimitDisplayValue === item.attrLimitDisplayValue
          );
        });
      }
    );
  });
  console.log(tableData.value, 222);
  console.log(attrValueDevelop.value, 111);
}
</script>

<style lang="scss" scoped>
.selected-attrs {
  display: flex;
  span {
    font-weight: bold;
  }
  div {
    margin-left: 10px;
  }
}
.controls {
  margin-top: 24px;
}
.pagination-wrapper {
  margin-bottom: 30px;
}
.tag-wrapper {
  > * {
    margin-right: 8px;
  }
}
.el-tag.is-closable {
  padding-right: 5px;
  margin-bottom: 10px;
  margin-right: 10px;
}
:deep(.tag_label) {
  .el-form-item__label {
    font-weight: 700;
  }
}
.text-center {
  margin-top: 40px;
}
</style>
