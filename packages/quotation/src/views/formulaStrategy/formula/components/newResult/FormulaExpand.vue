<template>
  <div>
    <div class="title">{{ title }}</div>
    <el-table
      :data="[item]"
      style="width: 96%; margin: 0 auto"
      :border="true"
      ref="tableRef"
      @expand-change="open"
      row-key="id"
      v-for="item in tableData"
    >
      <el-table-column type="expand">
        <template #default="scope">
          <div
            class="centent"
            v-loading="scope.row.loading"
            v-if="scope.row.loading"
          ></div>
          <div v-else>
            <Form v-if="scope.row.form" :row="scope.row.form"></Form>
            <Function v-if="scope.row.function" :row="scope.row.function"></Function>
            <Model v-if="scope.row.model" :row="scope.row.model"></Model>
            <Range v-if="props.row.range" :row="props.row.range"></Range>
            <FormulaExpand
              v-if="scope.row.formula"
              :row="scope.row.formula"
            ></FormulaExpand>
          </div>
        </template>
      </el-table-column>

      <el-table-column prop="itemName" label="公式名称"
        ><template #default="{ row }">
          <span v-if="row.itemName">{{ row.itemName }}</span>
          <span v-else>{{ row.formulaName }}</span>
        </template></el-table-column
      >
      <el-table-column
        v-for="(i, index) in item.titleList"
        :key="index"
        :label="i.name"
        :prop="i.prop"
      />

      <el-table-column
        v-for="(i, index) in item.itemResultList"
        :key="index"
        :label="typeList[i.itemType] + '-' + i.itemName"
        :props="i.itemResult"
      >
        <template #default="{ row, $index }"
          ><span>{{ i.itemResult }}</span></template
        ></el-table-column
      >
      <el-table-column prop="itemName" label="结果"
        ><template #default="{ row }">
          <span v-if="row.itemResult">{{ row.itemResult }}</span>
          <span v-else>{{ row.formulaResultPrice }}</span>
        </template></el-table-column
      >
    </el-table>
  </div>
</template>
<script setup>
import { ref, defineProps, defineEmits, nextTick } from "vue";
import QuoteAPI from "@/api/__generated__/Quote";
import Range from "./Range.vue";
import Form from "./form.vue";
import Function from "./function.vue";
import Model from "./model.vue";
const props = defineProps({
  row: {
    type: Array,
    default: [],
  },
  title: {
    type: String,
    default: "公式列表",
  },
});
const tableData = ref([]);
const titleList = ref([]);
const tableRef = ref(null);
const expand = ref(0);
const loading = ref(false);
const expandList = ref([]);
const typeList = reactive({
  GC_FP_FORM: "表单入参",
  GC_FP_FORMULA: "公式入参",
  GC_FP_VARIABLE: "公共变量入参",
  GC_FP_RANGE: "自定义区间入参",
  GC_FP_FUNCTION: "自定义函数入参",
  GC_FP_MODEL: "计算模型入参",
});
const init = async () => {
  tableData.value = props.row;

  tableData.value.map((item) => {
    item.inputParamList.map((item2, index) => {
      item["attrValue" + index] = item2.attr_value;
    });
    item.boxBasicAttrList.map((item2, index) => {
      item["basicAttrValue" + index] = item2.basicAttrValue;
    });

    let arr = [];
    item.inputParamList.map((item, index) => {
      let obj = {};
      obj.prop = "attrValue" + index;
      obj.name = "外部入参-" + item.attr_name;

      arr.push(obj);
    });
    if (item.boxBasicAttrList) {
      item.boxBasicAttrList.map((item, index) => {
        let obj = {};
        obj.prop = "basicAttrValue" + index;
        obj.name = "中间箱入参-" + item.basicAttrName;
        arr.push(obj);
      });
    }
    item.titleList = arr;
  });
};

const open = async (val, rows) => {
  val.loading = true;
  let expand = expandList.value.filter((i) => i == val.itemCode);
  if (expand.length) {
    val.loading = false;
  } else {
    expandList.value.push(val.itemCode);

    let arr = val.itemResultList.map((i) => {
      let arr2 = JSON.parse(JSON.stringify(val.itemCode));
      arr2.push(i.itemCode);
      return arr2.join(",");
    });
    if (arr.length == 0) return (val.loading = false);

    const body = {
      quoteKey: val.quoteKey,
      itemCode: arr,
    };

    const res = await QuoteAPI.getItemsRedisDetails(body);
    setUniqueId(res);

    await res.data.map((item, index) => {
      if (item.rangeCode) {
        if (item.rangeResultTypeValue == "公式") {
          if (item.leftFormulaResultList) {
            item.leftFormulaResultList.push(item.formulaResult);
          } else {
            item.leftFormulaResultList = [item.formulaResult];
          }

          item.leftFormulaResultList.map((i) => {
            i.itemCode = [...val.itemCode, item.rangeCode, i.formulaCode];
            i.quoteKey = val.quoteKey;
          });
        }
        let arr = [];

        item.paramDetails.map((i) => {
          if (i.inputParamType == "GC_FP_FORMULA") {
            if (i.itemCode == null) {
              i.inputParamValue.itemCode = [
                ...val.itemCode,
                item.rangeCode,
                i.inputParamCode,
              ];
              i.inputParamValue.quoteKey = val.quoteKey;
            }
            arr.push(i.inputParamValue);
          }
        });
        item.formula = arr;
      } else if (item.formModelCode) {
        item.formResultVO.itemCode;
        if (item.formResultVO.itemCode == null) {
          item.formResultVO.itemCode = [
            ...val.itemCode,
            item.formModelCode,
            item.formResultVO.formCode,
          ];
          item.formResultVO.quoteKey = val.quoteKey;
        }
        if (
          item.formResultVO.resultActualParamDetail &&
          item.formResultVO.resultActualParamDetail.inputParamType == "GC_FP_FORMULA"
        ) {
          item.formResultVO.resultActualParamDetail.inputParamValue.itemCode = [
            ...item.formResultVO.itemCode,
            item.formResultVO.resultActualParamDetail.inputParamValue.formulaCode,
          ];
          item.formResultVO.resultActualParamDetail.inputParamValue.quoteKey =
            val.quoteDetailKey;
          item.formResultVO.formula = [
            item.formResultVO.resultActualParamDetail.inputParamValue,
          ];
        }
        item.formResultVO.detail = item.formResultVO;
      } else if (item.func) {
        let arr = [];
        let arr2 = [];
        item.actualParamDetails.map((i) => {
          if (i.inputParamType == "GC_FP_FORMULA") {
            if (i.inputParamValue.itemCode == null) {
              i.inputParamValue.itemCode = [...val.itemCode, item.func, i.inputParamCode];
              i.inputParamValue.quoteKey = val.quoteKey;
            }
            i.inputParamValue.itemName = i.inputParamName;
            i.inputParamValue.itemResult = i.resultValue;
            arr.push(i.inputParamValue);
          } else {
            arr2.push(i);
          }
        });
        item.formula = arr.length ? arr : null;
        item.inputParamList = arr2.length ? arr2 : null;
      } else if (item.formCode) {
        if (
          item.resultActualParamDetail &&
          item.resultActualParamDetail.inputParamType == "GC_FP_FORMULA"
        ) {
          if (item.resultActualParamDetail.itemCode == null) {
            item.resultActualParamDetail.itemCode = [item.formCode, i.inputParamCode];
            item.resultActualParamDetail.quoteKey = val.quoteKey;
          }

          item.resultActualParamDetail.itemName =
            item.resultActualParamDetail.inputParamName;
          item.resultActualParamDetail.itemResult =
            item.resultActualParamDetail.resultValue;
          item.formula = [item.resultActualParamDetail];
        } else {
          item.inputParamList = [item.resultActualParamDetail];
        }
      } else if (item.formulaCode) {
        item.inputParamList.map((item2, index) => {
          item["attrValue" + index] = item2.attr_value;
        });
        item.boxBasicAttrList.map((item2, index) => {
          item["basicAttrValue" + index] = item2.basicAttrValue;
        });

        let arr = [];
        item.inputParamList.map((item, index) => {
          let obj = {};
          obj.prop = "attrValue" + index;
          obj.name = "外部入参-" + item.attr_name;

          arr.push(obj);
        });
        if (item.boxBasicAttrList) {
          item.boxBasicAttrList.map((item, index) => {
            let obj = {};
            obj.prop = "basicAttrValue" + index;
            obj.name = "中间箱入参-" + item.basicAttrName;
            arr.push(obj);
          });
        }

        item.titleList = arr;
        item.itemCode = [val.itemCode, item.formulaCode];
        item.quoteKey = val.quoteKey;
        item.itemName = item.formulaName;
        item.itemResult = item.formulaResultPrice;
        // item.itemResultList.map((k) => {
        //   k.itemCode = [item.formulaCode, k.itemCode]
        //   k.quoteKey = val.quoteKey
        // })
        // let children = groupByType(item.itemResultList)

        // children.map((i) => {
        //   if (i[0].itemType == 'GC_FP_FORM') {
        //     item.form = i
        //   } else if (i[0].itemType == 'GC_FP_RANGE') {
        //     item.range = i
        //   } else if (i[0].itemType == 'GC_FP_FUNCTION') {
        //     item.function = i
        //   } else if (i[0].itemType == 'GC_FP_MODEL') {
        //     item.formModel = i
        //   } else if (i[0].itemType == 'GC_FP_FORMULA') {
        //     item.formula = i
        //   }
        // })
      }
      if (item.formulaCode) {
        item.itemType = val.itemResultList[index].itemType;
        val.itemResultList[index] = item;
      } else {
        val.itemResultList[index].detail = item;
      }
    });

    let children = groupByType(val.itemResultList);
    children.map((i) => {
      if (i[0].itemType == "GC_FP_FORM") {
        val.form = i;
      } else if (i[0].itemType == "GC_FP_RANGE") {
        val.range = i;
      } else if (i[0].itemType == "GC_FP_FUNCTION") {
        val.function = i;
      } else if (i[0].itemType == "GC_FP_MODEL") {
        val.model = i;
      } else if (i[0].itemType == "GC_FP_FORMULA") {
        val.formula = i;
      }
    });
  }
  val.loading = false;
};
function setUniqueId(obj) {
  const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5); // 生成唯一ID的函数，你可以根据需要实现它

  // 给当前对象设置唯一ID
  obj.id = id;

  // 递归处理对象下的所有子对象
  for (const key in obj) {
    if (obj[key] !== null && typeof obj[key] === "object") {
      setUniqueId(obj[key]);
    } else if (Array.isArray(obj[key]) && obj[key].length > 0) {
      obj[key].forEach((item) => {
        if (item !== null && typeof item === "object") {
          setUniqueId(item);
        }
      });
    }
  }
}
function groupByType(arr) {
  const grouped = {};

  arr.forEach((item) => {
    const type = item.itemType;

    if (grouped[type]) {
      grouped[type].push(item);
    } else {
      grouped[type] = [item];
    }
  });

  return Object.values(grouped);
}

const emit = defineEmits();
init();
</script>
<style scoped>
.el-tag {
  cursor: pointer;
}
.title {
  padding-left: 2%;
  font-size: 14px;
  font-weight: bold;
  margin-top: 4px;
  margin-bottom: 8px;
}
.centent {
  min-height: 50px;
}
</style>
