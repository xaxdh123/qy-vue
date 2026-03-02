<template>
  <qy-dialog
    title="绑定策略"
    :model-value="props.open"
    destroy-on-close
    draggable
    @opened="init"
    @confirm="submit"
    @cancel="emit('close')"
    width="1200px"
    align-center
    append-to-body
  >
    <div v-loading="loading">
      <div class="flex justify-between">
        <div class="w-[48%]">
          <el-button type="primary" @click="dialogOpen = true">{{
            product.length ? product[0].finishedProductName : "选择产品"
          }}</el-button>
        </div>
        <div class="w-[48%] font-bold">
          {{ tableData[0]?.finishedProductName }}
        </div>
      </div>
      <div class="flex justify-between mt-5">
        <el-table
          :data="tableData2"
          style="width: 48%"
          height="500px"
          border
          @selection-change="handleSelectionChange"
          ref="multipleTableRef"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column property="finishedProductCode" label="编码" width="120" />

          <el-table-column property="finishedProductName" label="名称" width="120" />

          <el-table-column label="策略" property="strategyVO.strategyName" />
        </el-table>

        <el-table :data="tableData" style="width: 48%" height="500px" border>
          <el-table-column property="finishedProductCode" label="编码" width="120" />

          <el-table-column property="finishedProductName" label="名称" width="120" />
          <el-table-column label="策略">
            <template #default="{ row }">
              <div>
                <el-select
                  v-model="row.strategyCode"
                  filterable
                  clearable
                  placeholder="请选择策略"
                  style="width: 240px"
                  @change="changeList(row)"
                >
                  <el-option
                    v-for="item in strategyList"
                    :key="item.strategyCode"
                    :label="item.strategyName"
                    :value="item.strategyCode"
                  />
                </el-select>
              </div>
              <div></div>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <Product
        v-if="dialogOpen"
        :defaultCodes="product.map((i) => i.finishedProductCode)"
        :open="dialogOpen"
        @save="saveProduct"
        @close="dialogOpen = false"
      ></Product>
    </div>
  </qy-dialog>
</template>
<script setup>
import qyDialog from "@qiyin/components/qyDialog";
import Product from "@/components/selectRadioProduct";
import { ProductAPI } from "@/api/__generated__/index.ts";
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  widgetList: {
    type: Array,
    default: [],
  },
});
const emit = defineEmits(["close", "save"]);
const tableData = ref([]);
const tableData2 = ref([]);
const selection = ref([]);
const product = ref([]);
const loading = ref(false);
const strategyList = ref([]);
const multipleTableRef = ref(null);
const dialogOpen = ref(false);
const init = () => {
  tableData.value = JSON.parse(
    JSON.stringify([props.widgetList, ...props.widgetList.widgetList])
  );
  tableData.value.map((item) => {
    if (item.strategyVO) {
      item.strategyCode = item.strategyVO.strategyCode;
    } else {
      item.strategyCode = "";
    }
  });
  tableData.value.map((item) => {
    if (item.strategyVO) {
      strategyList.value.push(item.strategyVO);
    }
  });
  strategyList.value = uniqueByCode(strategyList.value, "strategyCode");
};
const handleSelectionChange = (val, row) => {
  strategyList.value = [];
  tableData.value.map((item) => {
    if (item.strategyVO) {
      strategyList.value.push(item.strategyVO);
    }
  });
  val.map((i) => {
    if (i.strategyVO) {
      strategyList.value.push(i.strategyVO);
    }
  });
  val.map((item) => {
    tableData.value.map((item2) => {
      if (item.finishedProductName === item2.finishedProductName && item.strategyVO) {
        item2.strategyCode = item.strategyVO.strategyCode;
      }
    });
  });

  strategyList.value = uniqueByCode(strategyList.value, "strategyCode");
  tableData.value.map((item) => {
    let arr = strategyList.value.filter((i) => item.strategyCode === i.strategyCode);
    if (arr.length === 0) {
      item.strategyCode = "";
    }
  });
};
const saveProduct = async (val) => {
  product.value = val;
  dialogOpen.value = false;
  multipleTableRef.value.clearSelection();
  strategyList.value = [];
  tableData.value.map((item) => {
    if (item.strategyVO) {
      strategyList.value.push(item.strategyVO);
    }
  });
  strategyList.value = uniqueByCode(strategyList.value, "strategyCode");
  if (val.length) {
    loading.value = true;

    const res = await ProductAPI.getProductTemplateTree({
      code: val[0].finishedProductCode,
    });

    tableData2.value = [res.data, ...res.data.widgetList];

    loading.value = false;
  } else {
    tableData2.value = [];
  }
};

const submit = () => {
  tableData.value.map((item) => {
    item.valueRelList = [];

    if (item.strategyCode) {
      strategyList.value.map((item2) => {
        if (item.strategyCode === item2.strategyCode) {
          item.strategyName = item2.strategyName;
        }
      });
    }
  });
  removeElementsByKey(tableData.value, "id");

  emit("save", tableData.value);
};
const changeList = (val) => {
  console.log(val);
};
const uniqueByCode = (arr, code) => {
  return arr.reduce((acc, current) => {
    if (!acc.some((item) => item[code] === current[code])) {
      acc.push(current);
    }
    return acc;
  }, []);
};
function removeElementsByKey(arr, key) {
  // 遍历数组
  for (let i = 0; i < arr.length; i++) {
    const item = arr[i];

    // 检查当前元素是否为对象
    if (typeof item === "object" && item !== null) {
      // 检查当前元素是否具有 key 属性
      if (item.hasOwnProperty(key)) {
        // 删除当前元素的 key 属性
        delete item[key];
      }

      // 递归处理当前元素的子元素（如果有）
      for (const prop in item) {
        if (Array.isArray(item[prop])) {
          removeElementsByKey(item[prop], key);
        } else if (typeof item[prop] === "object" && item[prop] !== null) {
          removeElementsByKey([item[prop]], key);
        }
      }
    }
  }
}
</script>
