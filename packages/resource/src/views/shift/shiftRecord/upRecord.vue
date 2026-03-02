<template>
  <qy-dialog
    :title="props.title"
    :model-value="props.open"
    destroy-on-close
    draggable
    @opened="init"
    @confirm="submit"
    @cancel="handleClosed"
    width="600px"
    align-center
    append-to-body
    v-loading="loading"
  >
    <div class="w-[400px] mx-auto">
      <el-form :model="form" ref="formRef" label-width="80px">
        <el-form-item label="名称" prop="ruleName">
          <el-select
            v-model="form.ruleId"
            placeholder="请选择班次"
            style="width: 320px"
            @change="changeShift"
          >
            <el-option
              v-for="item in templateList"
              :key="item.ruleId"
              :label="item.ruleName"
              :value="item.ruleId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="上班时间" prop="start">
          <el-time-picker
            v-model="form.start"
            placeholder="请选择上班时间"
            value-format="HH:mm:ss"
            style="width: 320px"
            @change="changeTime"
            :default-value="new Date(0, 0, 0, 9, 0, 0)"
          />
        </el-form-item>
        <el-form-item label="下班时间" prop="end">
          <el-time-picker
            v-model="form.end"
            placeholder="请选择下班时间"
            value-format="HH:mm:ss"
            style="width: 320px"
            @change="changeTime"
            :default-value="new Date(0, 0, 0, 18, 0, 0)"
          />
        </el-form-item>
      </el-form>
    </div>
  </qy-dialog>
</template>
<script setup>
import qyDialog from "@qiyin/components/qyDialog";
import { ref, reactive, defineProps, defineEmits } from "vue";
import { ElMessage, ElButton, ElLink } from "element-plus";
import RuleAPI from "@/api/__generated__/Rule.ts";

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: "修改时间",
  },
  data: {
    type: Object,
    default: null,
  },
});
const emit = defineEmits(["close", "save"]);
const form = reactive({
  ruleName: "",
  start: "",
  end: "",
  remark: "",
  ruleColor: "",
});
const userList = ref([]);
const dialogOpen = ref(false);
const formRef = ref(null);
const loading = ref(false);
const dialogOpen2 = ref(false);
const templateList = ref([]);

const options = ref([
  { label: "早班", value: "zb" },
  { label: "晚班1", value: "wb1" },
  { label: "晚班2", value: "wb2" },
  { label: "早中班", value: "zzb" },
  { label: "晚中班", value: "wzb" },
  { label: "调休", value: "tx" },
]);
const init = async () => {
  getTemlate();
  if (props.data) {
    Object.assign(form, props.data);

    form.startHour = padZero(form.startHour);
    form.startMin = padZero(form.startMin);
    form.endHour = padZero(form.endHour);
    form.endMin = padZero(form.endMin);

    form.start = form.startHour + ":" + form.startMin + ":00";
    form.end = form.endHour + ":" + form.endMin + ":00";
  }
};
const handleClosed = () => {
  emit("close");
};
const submit = async () => {
  const validate = await formRef.value.validate();
  if (!validate) return;
  if (!form.start || !form.end) return ElMessage.error("时间不能为空");
  loading.value = true;
  try {
    const body = {
      ...form,
    };
    let array = templateList.value.filter((i) => i.ruleId === body.ruleId);
    if (array.length) {
      body.ruleName = array[0].ruleName;
      body.ruleColor = array[0].ruleColor;
    } else {
      body.ruleName = "";
      body.ruleColor = "";
    }
    let arr = body.start.split(":");
    let arr2 = body.end.split(":");
    body.startHour = Number(arr[0]);
    body.startMin = Number(arr[1]);
    body.endHour = Number(arr2[0]);
    body.endMin = Number(arr2[1]);
    console.log(body, 33);
    emit("save", body);

    loading.value = false;
  } catch (e) {
    console.log(e);
    loading.value = false;
  }
};
const saveUser = (val) => {
  userList.value = val;
  dialogOpen.value = false;
};
const saveCourse = (val) => {
  courseList.value = val;
  dialogOpen2.value = false;
};
const getTemlate = async () => {
  const res = await RuleAPI.getRulePage({
    page: 1,
    pageSize: 20,
    category: [],
    conditions: "",
    type: "",
    userName: "",
  });
  templateList.value = res.data.records;
};
const changeShift = (val) => {
  let arr = templateList.value.filter((i) => i.ruleId === val);
  if (arr.length) {
    form.startHour = padZero(arr[0].startHour);
    form.startMin = padZero(arr[0].startMin);
    form.endHour = padZero(arr[0].endHour);
    form.endMin = padZero(arr[0].endMin);

    form.start = form.startHour + ":" + form.startMin + ":00";
    form.end = form.endHour + ":" + form.endMin + ":00";
  }
};
const padZero = (num) => {
  return num < 10 ? `0${num}` : `${num}`;
};
const changeTime = () => {
  form.ruleId = "";
};
</script>
<style scoped lang="scss">
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 100%;
  border-radius: 4px;
  padding: 0px 8px 3px;
}
</style>
