<template>
  <qy-dialog
    :title="props.title"
    :model-value="props.open"
    destroy-on-close
    draggable
    @opened="init"
    @confirm="submit"
    @cancel="handleClosed"
    width="800px"
    align-center
    append-to-body
    v-loading="loading"
  >
    <div class="w-[400px] mx-auto">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
        <el-form-item label="名称" prop="ruleName">
          <el-input v-model="form.ruleName" />
        </el-form-item>
        <el-form-item label="上班时间" prop="start">
          <el-time-picker
            v-model="form.start"
            placeholder="请选择上班时间"
            value-format="HH:mm:ss"
            style="width: 320px"
          />
        </el-form-item>
        <el-form-item label="下班时间" prop="end">
          <el-time-picker
            v-model="form.end"
            placeholder="请选择下班时间"
            value-format="HH:mm:ss"
            style="width: 320px"
          />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" />
        </el-form-item>
        <el-form-item label="背景颜色" prop="ruleColor">
          <el-color-picker v-model="form.ruleColor" size="large" show-alpha />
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
    default: "班次新增",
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
const courseList = ref([]);
const rules = reactive({
  ruleName: [
    {
      required: true,
      message: "缺少名称",
      trigger: "blur",
    },
  ],
  start: [
    {
      required: true,
      message: "缺少上班时间",
      trigger: "blur",
    },
  ],
  end: [
    {
      required: true,
      message: "缺少下班时间",
      trigger: "blur",
    },
  ],
});
const init = async () => {
  if (props.data) {
    Object.assign(form, props.data);

    form.startHour = form.startHour.length === 1 ? "0" + form.startHour : form.startHour;
    form.startMin = form.startMin.length === 1 ? "0" + form.startMin : form.startMin;
    form.endHour = form.endHour.length === 1 ? "0" + form.endHour : form.endHour;
    form.endMin = form.endMin.length === 1 ? "0" + form.endMin : form.endMin;

    form.start = form.startHour + ":" + form.startMin + ":00";
    form.end = form.endHour + ":" + form.endMin + ":00";
    console.log(form);
  }
};
const handleClosed = () => {
  emit("close");
};
const submit = async () => {
  const validate = await formRef.value.validate();
  if (!validate) return;

  loading.value = true;
  try {
    const body = {
      ...form,
    };
    console.log(body);
    let arr = body.start.split(":");
    let arr2 = body.end.split(":");
    body.startHour = arr[0];
    body.startMin = arr[1];
    body.endHour = arr2[0];
    body.endMin = arr2[1];
    if (props.data) {
      const res = await RuleAPI.updateRule(body);
      if (res.code === 200) {
        ElMessage.success("修改成功");
        emit("save");
      }
    } else {
      const res = await RuleAPI.saveRule(body);
      if (res.code === 200) {
        ElMessage.success("新增成功");
        emit("save");
      }
    }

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
</script>
<style scoped lang="scss">
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 100%;
  border-radius: 4px;
  padding: 0px 8px 3px;
}
</style>
