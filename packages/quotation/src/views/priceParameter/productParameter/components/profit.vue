<template>
  <el-row justify="end">
    <div>
      <el-button type="primary" @click="addtableData">新增</el-button>
      <el-button type="danger" @click="delList" :disabled="selection.length == 0"
        >批量删除</el-button
      >
    </div>
  </el-row>
  <el-row>
    <el-table
      ref="multipleTableRef"
      :data="tableData"
      style="width: 100%; margin-top: 20px"
      @selection-change="handleSelectionChange"
      :border="true"
    >
      <el-table-column type="selection" width="55" />
      <el-table-column label="起始值" property="startNum">
        <template #default="{ row }">
          <div>
            <div v-if="!row.flag">{{ row.startNum }}</div>
            <el-input v-model="row.num1" type="number" v-else />
          </div>
        </template>
      </el-table-column>
      <el-table-column label="截止值" property="endNum">
        <template #default="{ row }">
          <div>
            <div v-if="!row.flag">{{ row.endNum }}</div>
            <el-input type="number" v-model="row.num2" v-else />
          </div>
        </template>
      </el-table-column>
      <el-table-column label="利润率(%)" property="resultValue">
        <template #default="{ row }">
          <div>
            <div v-if="!row.flag">{{ row.resultValue }}</div>
            <el-input type="number" v-model="row.num3" v-else />
          </div>
        </template>
      </el-table-column>
      <el-table-column label="固定值" property="fixedNum">
        <template #default="{ row }">
          <div>
            <div v-if="!row.flag">{{ row.fixedNum }}</div>
            <el-input type="number" v-model="row.num4" v-else />
          </div>
        </template>
      </el-table-column>
      <el-table-column label="结果处理类型" property="dealTypeValueValueValueValue">
        <template #default="{ row }">
          <div>
            <div v-if="!row.flag">{{ row.typeName }}</div>

            <el-select
              v-model="row.num5"
              @change="
                (val) => {
                  changeType(val, row);
                }
              "
              v-else
            >
              <el-option
                v-for="item in props.typeList"
                :key="item.globalKey"
                :label="item.globalValue"
                :value="item.globalKey"
              />
            </el-select>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="操作">
        <template #default="{ row, $index }">
          <div v-if="!row.flag">
            <span
              class="text-blue-500 cursor-pointer mr-2"
              @click="editTable(row, $index)"
              >编辑</span
            >
            <span
              class="text-blue-500 cursor-pointer mr-2"
              @click="copyTable(row, $index)"
              >复制</span
            ><span @click="del(row, $index)" class="cursor-pointer mr-2 text-red-500"
              >删除</span
            >
          </div>
          <div v-else>
            <span @click="saveTable(row)" class="cursor-pointer mr-2 text-blue-500"
              >确定</span
            ><span @click="cancel(row, $index)" class="cursor-pointer mr-2 text-red-500"
              >取消</span
            >
          </div>
        </template>
      </el-table-column>
    </el-table></el-row
  >
</template>
<script setup>
import { ref, defineProps, defineEmits, watch } from "vue";
import qyDialog from "@qiyin/components/qyDialog";
import { ElMessage } from "element-plus";
import { useClipboard } from "@vueuse/core";
import GlobalAPI from "@/api/__generated__/Global";
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  data: {
    type: Array,
    default: [],
  },
  flag: {
    type: Number,
    default: 0,
  },
  typeList: {
    type: Array,
    default: [],
  },
});
const emit = defineEmits(["close", "save"]);
defineExpose({
  getData() {
    return tableData.value;
  },
});
const { copy } = useClipboard();
const tableData = ref([]);
const selection = ref([]);
const dialogFlag = ref(false);
const stickData = ref("");
const addtableData = () => {
  const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
  if (tableData.value.length) {
    let obj = {
      startNum: tableData.value[tableData.value.length - 1].endNum,
      num1: tableData.value[tableData.value.length - 1].endNum,
      endNum: tableData.value[tableData.value.length - 1].endNum,
      num2: tableData.value[tableData.value.length - 1].endNum,
      resultValue: tableData.value[tableData.value.length - 1].resultValue,
      num3: tableData.value[tableData.value.length - 1].resultValue,
      fixedNum: tableData.value[tableData.value.length - 1].fixedNum,
      num4: tableData.value[tableData.value.length - 1].fixedNum,
      dealTypeValueValue: tableData.value[tableData.value.length - 1].dealTypeValueValue,
      num5: tableData.value[tableData.value.length - 1].dealTypeValueValue,
      typeName: tableData.value[tableData.value.length - 1].typeName,
      num6: tableData.value[tableData.value.length - 1].typeName,
      flag: true,
      code: id,
    };

    tableData.value.push(obj);
  } else {
    let obj = {
      startNum: 0,
      endNum: 0,
      resultValue: 0,
      num1: 0,
      num2: 0,
      num3: 0,
      num4: 0,
      num5: "GC_PROFIT_KEEP",
      num6: "保持不变",
      flag: true,
      code: id,
    };
    tableData.value.push(obj);
  }
};
const editTable = (val, i) => {
  val.isEdit = true;
  val.flag = true;
  val.num1 = val.startNum;
  val.num2 = val.endNum;
  val.num3 = val.resultValue;
  val.num4 = val.fixedNum;
  val.num5 = val.dealTypeValue;
  val.num6 = val.typeName;
};
const handleSelectionChange = (val) => {
  selection.value = val;
};

const delList = () => {
  selection.value.map((item) => {
    tableData.value = tableData.value.filter((i) => i.code != item.code);
  });
};

const cancel = (val, i) => {
  if (val.isEdit) {
    val.flag = false;
  } else {
    tableData.value.splice(i, 1);
  }
};
const saveTable = (val) => {
  val.startNum = val.num1;
  val.endNum = val.num2;
  val.resultValue = val.num3;
  val.fixedNum = val.num4;
  val.dealTypeValue = val.num5;
  val.typeName = val.num6;
  val.flag = false;
};
const del = (val, i) => {
  tableData.value = tableData.value.filter((i) => i.code != val.code);
};

const copyTable = (val, i) => {
  const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
  const obj = JSON.parse(JSON.stringify(val));
  obj.code = id;
  obj.flag = true;
  obj.num1 = obj.startNum;
  obj.num2 = obj.endNum;
  obj.num3 = obj.resultValue;
  obj.num4 = obj.fixedNum;
  obj.num5 = obj.dealTypeValue;
  obj.num6 = obj.typeName;
  tableData.value.splice(i + 1, 0, obj);
};
function copySelection() {
  copy(JSON.stringify(tableData.value));
  ElMessage.success("复制成功");
}
function setSelection(data) {
  try {
    if (typeof data === "string") {
      data = JSON.parse(data);
    }
  } catch (e) {
    ElMessage.error(`粘贴错误: ${e.message}`);
  }

  for (const item of data) {
    const index = tableData.value.findIndex((i) => i.code === item.code);
    if (index === -1) {
      tableData.value.push(item);
    }
  }

  dialogFlag.value = false;
}
const init = async () => {
 
  tableData.value = JSON.parse(JSON.stringify(props.data));
  tableData.value.map((item) => {
    const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    item.code = id;
    
 
  });
};

const changeType = (val, row) => {
  console.log(val, row);
  typeList.value.forEach((i) => {
    if (i.globalKey === val) {
      row.num6 = i.globalValue;
    }
  });
};

init();
const handleClosed = () => {
  emit("close");
};
const confirm = () => {
  emit("save", tableData.value);
};

watch(
  () => tableData.value,
  () => {
    emit("change", tableData.value);
  },
  {
    deep: true,
  }
);
watch(
  () => props.flag,
  () => {
    tableData.value = [];
  }
);
watch(
  () => dialogFlag.value,
  () => {
    stickData.value = "";
  }
);
</script>
<style scoped lang="scss">
:deep(.el-dialog) {
  top: 15vh;
}
</style>
