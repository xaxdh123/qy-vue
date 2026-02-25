<template>
  <qy-dialog
    :title="title"
    :model-value="props.open"
    destroy-on-close
    draggable
    @opened="init"
    @confirm="submit"
    @cancel="handleClosed"
    width="1600px"
    align-center
    append-to-body
    v-loading="loading"
  >
    <div class="mx-auto" v-loading="loading">
      <div class="flex justify-end text-red-500 text-xs mb-5">
        * 双击单元格可修改班次和时间
      </div>
      <el-form :model="form" ref="formRef" inline :rules="rules">
        <el-form-item label="排班名称" prop="arrangeName">
          <el-input v-model="form.arrangeName" style="width: 240px" />
        </el-form-item>
        <el-form-item prop="arrangeMonth" label="排班月份">
          <el-date-picker
            v-model="form.arrangeMonth"
            :disabled="props.data ? true : false"
            type="month"
            placeholder="选择月份"
            value-format="YYYY-MM"
            @change="getMonthDays"
          />
        </el-form-item>
        <el-form-item label="部门">
          <div class="content-wrapper">
            <span v-if="deptList.length">
              <el-tag
                v-for="iitem in deptList"
                :key="iitem.deptId"
                style="margin-right: 4px"
              >
                {{ iitem.deptName }}
              </el-tag>
              <el-button
                size="small"
                type="primary"
                @click="dialogOpen = true"
                :disabled="props.data"
                class="ml-1"
              >
                修改
              </el-button>
            </span>
            <span v-else style="margin-right: 4px">
              <el-tag type="info">无</el-tag>
              <el-button
                size="small"
                type="primary"
                @click="dialogOpen = true"
                class="ml-1"
                :disabled="props.data"
              >
                添加
              </el-button>
            </span>
          </div>
        </el-form-item>
        <div style="float: inline-end">
          <el-button v-if="!batchUpFlag" @click="batchUpFlag = true">批量选择</el-button>
          <el-button
            v-else
            :disabled="batchList.length === 0"
            @click="
              () => {
                dialogOpen2 = true;
                editData = null;
              }
            "
            >批量修改</el-button
          >
          <el-button v-if="batchUpFlag" @click="closeCheck">取消选择</el-button>
        </div>
      </el-form>
      <el-table
        :data="tableData"
        border
        style="width: 100%"
        height="500px"
        row-key="userName"
        @cell-dblclick="upTime"
        :cell-style="
          ({ row, column }) => {
            if (row[column.property]?.ruleColor) {
              return { backgroundColor: row[column.property].ruleColor };
            }
            return {};
          }
        "
      >
        <el-table-column property="userName" label="成员" fixed width="150px" />
        <el-table-column
          property="userName"
          label="排班模板"
          fixed
          v-if="!props.data"
          width="150px"
        >
          <template #default="{ row, $index }">
            <el-select v-model="row.select" @change="changeTable2(row, $index)">
              <el-option
                v-for="item in row.list"
                :key="item.marrangeId"
                :label="item.marrangeName"
                :value="item.marrangeId"
              />
            </el-select> </template
        ></el-table-column>
        <el-table-column
          :label="item.date"
          show-overflow-tooltip
          align="center"
          v-for="item in dayList"
          :key="item.date"
          :property="item.date"
        >
          <template #header="{}">
            <div>
              <div>{{ item.date }}</div>
              <div>{{ week[item.weekDay] }}</div>
            </div>
          </template>
          <template #default="{ row }">
            <div class="relative" v-if="row[item.date]">
              <div>{{ row[item.date].ruleName }}</div>
              <div>
                {{ padZero(row[item.date].startHour) }}:{{
                  padZero(row[item.date].startMin)
                }}
              </div>
              <div>
                {{ padZero(row[item.date].endHour) }}:{{ padZero(row[item.date].endMin) }}
              </div>
              <div class="absolute bottom-[0px] right-[-8px] cursor-pointer"></div>
              <el-checkbox
                @change="setList(row, item.date)"
                v-model="row[item.date].flag"
                v-if="batchUpFlag"
              />
              <!-- <el-icon
                  size="12"
                  class="absolute bottom-[0px] right-[-8px] cursor-pointer"
                >
                  <Edit />
                </el-icon> -->
            </div>
          </template></el-table-column
        >
      </el-table>
    </div>
    <selectDept
      v-if="dialogOpen"
      :open="dialogOpen"
      :defaultCodes="deptList"
      @close="dialogOpen = false"
      @save="saveDept"
    />
    <upRecord
      v-if="dialogOpen2"
      :open="dialogOpen2"
      :data="editData"
      @close="dialogOpen2 = false"
      @save="saveData"
    />
  </qy-dialog>
</template>
<script setup>
import qyDialog from "@qiyin/components/qyDialog";
import { ref, reactive, defineProps, defineEmits } from "vue";
import { ElMessage, ElButton, ElLink } from "element-plus";
import ArrangeAPI from "@/api/__generated__/Arrange.ts";
import selectDept from "@/components/selectDept";
import PermissionApi from "@qiyin/api/__generated__/PermissionApi.ts";
import MArrangeAPI from "@/api/__generated__/MArrange.ts";
import upRecord from "./upRecord.vue";
import user from "@/store/modules/user.js";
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
const form = reactive({
  arrangeName: "",
  arrangeMonth: new Date().toISOString().slice(0, 7),
  deptId: "",
  remark: "",
});
const title = ref("新增排班记录");
const deptList = ref([]);
const dept = ref({ deptName: "" });
const dialogOpen = ref(false);
const formRef = ref(null);
const loading = ref(false);
const dialogOpen2 = ref(false);
const courseList = ref([]);
const dayList = ref([]);
const tableData = ref([]);
const templateList = ref([]);
const editData = ref();
const key = ref();
const index = ref();
const batchUpFlag = ref(false);
const templateList2 = ref([]);
const batchList = ref([]);
const rules = reactive({
  arrangeName: [
    {
      required: true,
      message: "缺少名称",
      trigger: "blur",
    },
  ],
  arrangeMonth: [
    {
      required: true,
      message: "缺少月份",
      trigger: "blur",
    },
  ],
});
const week = ref({
  0: "星期日",
  1: "星期一",
  2: "星期二",
  3: "星期三",
  4: "星期四",
  5: "星期五",
  6: "星期六",
});
const week2 = {
  0: "week7RuleVO",
  1: "week1RuleVO",
  2: "week2RuleVO",
  3: "week3RuleVO",
  4: "week4RuleVO",
  5: "week5RuleVO",
  6: "week6RuleVO",
};
const init = async () => {
  if (props.data) {
    loading.value = true;
    title.value = "编辑排班记录";
    const res = await ArrangeAPI.getArrangeDetail({
      arrangeId: props.data.arrangeId,
    });
    Object.assign(form, res.data);
    deptList.value.push({
      deptName: res.data.deptName,
      deptId: res.data.deptId,
    });
    let arr = mergeWorkersById(res.data.arrangeSubList);

    arr.forEach((item) => {
      let obj = {};
      item.forEach((item2) => {
        obj[item2.workDay] = {
          userName: item2.workerName,
          ...item2,
        };
      });
      obj.userName = item[0].workerName;
      tableData.value.push(obj);
    });

    loading.value = false;
  } else {
    // getTemlate();
  }
  getMonthDays();
};
const handleClosed = () => {
  emit("close");
};
const submit = async () => {
  if (deptList.value.length === 0) return ElMessage.error("请选择部门");
  const validate = await formRef.value.validate();
  if (!validate) return;
  let flag = true;
  tableData.value.forEach((item) => {
    dayList.value.forEach((item2) => {
      if (!item[item2.date]) {
        flag = false;
      }
    });
  });
  if (!flag) return ElMessage.error("排班不能为空");
  loading.value = true;
  try {
    const body = {
      ...form,
      deptId: deptList.value[0].deptId,
    };
    body.arrangeSubList = [];
    dayList.value.map((item) => {
      tableData.value.forEach((item2) => {
        let obj = {};
        let obj2 = item2[item.date];
        let arr = item.date.split("-");
        obj = {
          ...obj2,
        };
        obj.workDay = item.date;
        obj.workerName = item2.userName;
        body.arrangeSubList.push(obj);
      });
    });

    if (props.data) {
      const res = await ArrangeAPI.updateArrange(body);
      if (res.code === 200) {
        ElMessage.success("修改成功");
        emit("save");
      }
    } else {
      const res = await ArrangeAPI.saveArrange(body);
      if (res.code === 200) {
        ElMessage.success("新增成功");
        emit("save");
      }
    }

    loading.value = false;
  } catch (e) {
    loading.value = false;
  }
};

const saveDept = async (val) => {
  if (val.length) {
    deptList.value = val;
    getTemlate();
    form.arrangeName = form.arrangeMonth + "月" + val[0].deptName + "排班记录";
  } else {
    tableData.value = [];
  }

  deptList.value = val;
  dialogOpen.value = false;
};
function getMonthDays() {
  if (form.arrangeMonth) {
    let arr = form.arrangeMonth.split("-");
    let year = arr[0];
    let month = arr[1];
    // 获取该月份的天数
    const days = new Date(year, month, 0).getDate();

    // 生成该月份每一天的日期和星期
    const result = [];
    for (let day = 1; day <= days; day++) {
      const date = new Date(year, month - 1, day);
      const weekDay = date.getDay(); // 0-6, 0表示周日
      result.push({
        date: `${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
        weekDay: weekDay,
      });
    }
    dayList.value = result;
    if (!props.data) {
      changeTable();
    }
  } else {
    dayList.value = [];
  }
}
const getTemlate = async () => {
  const res = await MArrangeAPI.getMArrangePage({
    page: 1,
    pageSize: 9999,
    category: [],
    conditions: "",
    type: "",
    userName: "",
    deptId: deptList.value[0].deptId,
  });

  let arr = mergeWorkersById(res.data.records);

  tableData.value = [];
  arr.forEach((item) => {
    tableData.value.push({
      userName: item[0].workerName,
      select: item[0].marrangeId,
      list: item,
    });
  });

  changeTable();
};
const padZero = (num) => {
  if (num != null) {
    return num < 10 ? `0${num}` : `${num}`;
  }
  return "";
};
const mergeWorkersById = (arr) => {
  const mergedMap = new Map();

  arr.forEach((item) => {
    const workerName = item.workerName;
    if (!mergedMap.has(workerName)) {
      mergedMap.set(workerName, []);
    }
    mergedMap.get(workerName).push(item);
  });

  return Array.from(mergedMap.values());
};
const upTime = (row, column, cell, event) => {
  if (column.property == "userName") {
    return;
  }
  if (batchUpFlag.value) return;
  key.value = column.property;
  index.value = tableData.value.findIndex((i) => i.userName === row.userName);
  editData.value = row[column.property];
  dialogOpen2.value = true;
};
const saveData = (val) => {
  if (batchUpFlag.value) {
    batchList.value.forEach((item) => {
      let arr = item.split(",");
      tableData.value.forEach((item2) => {
        if (item2.userName === arr[0]) {
          val.subId = item2[arr[1]].subId;
          val.arrangeId = item2[arr[1]].arrangeId;
          val.userName = arr[0];
          item2[arr[1]] = JSON.parse(JSON.stringify(val));

          item2[arr[1]].flag = false;
        }
      });
    });
    batchUpFlag.value = false;
    batchList.value = [];
  } else {
    if (editData.value) {
      tableData.value[index.value][key.value] = {
        ...val,
        arrangeId: tableData.value[index.value][key.value]?.arrangeId,
      };
    } else {
      tableData.value[index.value][key.value] = val;
    }
  }

  dialogOpen2.value = false;
};
const changeTable = async () => {
  dayList.value.forEach((item) => {
    tableData.value.forEach((item2, index) => {
      let arr = item2.list?.filter((i) => i.marrangeId === item2.select);
      if (arr && arr.length) {
        item2[item.date] = JSON.parse(JSON.stringify(arr[0][week2[item.weekDay]]));
        item2[item.date].flag = false;
      } else {
        item2[item.date] = null;
      }
    });
  });
};
const changeTable2 = async (row, index) => {
  //   let arr = templateList2.value.filter((i) => i[0].marrangeId === row.select);
  let arr = [];
  console.log(row);
  row.list.forEach((item) => {
    if (item.marrangeId == row.select) {
      arr.push(item);
    }
  });

  dayList.value.forEach((item) => {
    tableData.value[index][item.date] = JSON.parse(
      JSON.stringify(arr[0][week2[item.weekDay]])
    );
    tableData.value[index][item.date].flag = false;
  });
};
const setList = (row, date) => {
  console.log(row[date]);
  let str = `${row.userName},${date}`;
  if (row[date].flag) {
    batchList.value.push(str);
  } else {
    batchList.value = batchList.value.filter((i) => i != str);
  }
};
const closeCheck = () => {
  tableData.value.forEach((item) => {
    dayList.value.forEach((item2) => {
      item[item2.date].flag = false;
    });
  });
  batchUpFlag.value = false;
  batchList.value = [];
};
</script>
<style scoped lang="scss">
.content-wrapper {
  border: 1px solid #dfdfdf;
  min-width: 240px;
  border-radius: 4px;
  padding: 0px 8px 3px;
}
</style>
