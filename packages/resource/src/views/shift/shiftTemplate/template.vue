<template>
  <qy-dialog
    :title="title"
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
    <div v-if="!props.data" class="flex justify-end text-red-500 text-xs mb-3">
      新增模版时用户名称可用"-"来间隔，可批量新增
    </div>
    <div class="w-[400px] mx-auto">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
        <el-form-item label="模板名称" prop="marrangeName">
          <el-input
            v-model="form.marrangeName"
            style="width: 240px"
            placeholder="请输入模版名称"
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
              >
                添加
              </el-button>
            </span>
          </div>
        </el-form-item>

        <el-form-item label="用户名称" prop="workerName">
          <el-input
            v-model="form.workerName"
            style="width: 240px"
            placeholder="请输入用户名称"
          />
        </el-form-item>
        <el-form-item label="星期一" prop="week1Rule">
          <el-select
            v-model="form.week1Rule"
            placeholder="请选择班次"
            style="width: 240px"
          >
            <el-option
              v-for="item in options"
              :key="item.ruleId"
              :label="item.ruleName"
              :value="item.ruleId"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="星期二" prop="week2Rule">
          <el-select
            v-model="form.week2Rule"
            placeholder="请选择班次"
            style="width: 240px"
          >
            <el-option
              v-for="item in options"
              :key="item.ruleId"
              :label="item.ruleName"
              :value="item.ruleId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="星期三" prop="week3Rule">
          <el-select
            v-model="form.week3Rule"
            placeholder="请选择班次"
            style="width: 240px"
          >
            <el-option
              v-for="item in options"
              :key="item.ruleId"
              :label="item.ruleName"
              :value="item.ruleId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="星期四" prop="week4Rule">
          <el-select
            v-model="form.week4Rule"
            placeholder="请选择班次"
            style="width: 240px"
          >
            <el-option
              v-for="item in options"
              :key="item.ruleId"
              :label="item.ruleName"
              :value="item.ruleId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="星期五" prop="week5Rule">
          <el-select
            v-model="form.week5Rule"
            placeholder="请选择班次"
            style="width: 240px"
          >
            <el-option
              v-for="item in options"
              :key="item.ruleId"
              :label="item.ruleName"
              :value="item.ruleId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="星期六" prop="week6Rule">
          <el-select
            v-model="form.week6Rule"
            placeholder="请选择班次"
            style="width: 240px"
          >
            <el-option
              v-for="item in options"
              :key="item.ruleId"
              :label="item.ruleName"
              :value="item.ruleId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="星期日" prop="week7Rule">
          <el-select
            v-model="form.week7Rule"
            placeholder="请选择班次"
            style="width: 240px"
          >
            <el-option
              v-for="item in options"
              :key="item.ruleId"
              :label="item.ruleName"
              :value="item.ruleId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" style="width: 240px" />
        </el-form-item>
      </el-form>
    </div>

    <selectDept
      v-if="dialogOpen"
      :open="dialogOpen"
      :defaultCodes="deptList"
      @close="dialogOpen = false"
      @save="saveDept"
    ></selectDept>
  </qy-dialog>
</template>
<script setup>
import qyDialog from "@qiyin/components/qyDialog";
import { ref, reactive, defineProps, defineEmits } from "vue";
import { ElMessage, ElButton, ElLink } from "element-plus";
import MArrangeAPI from "@/api/__generated__/MArrange.ts";

import RuleAPI from "@/api/__generated__/Rule.ts";
import selectDept from "@/components/selectDept/index.vue";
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
  workerName: "",
  week1Rule: "",
  week2Rule: "",
  week3Rule: "",
  week4Rule: "",
  week5Rule: "",
  week6Rule: "",
  week7Rule: "",
  remark: "",
});
const options = ref([]);
const deptList = ref([]);
const dialogOpen = ref(false);
const formRef = ref(null);
const loading = ref(false);

const title = ref("新增模板");
const rules = reactive({
  marrangeName: [
    {
      required: true,
      message: "缺少名称",
      trigger: "blur",
    },
  ],
  workerName: [
    {
      required: true,
      message: "缺少用户名称",
      trigger: "blur",
    },
  ],
  week1Rule: [
    {
      required: true,
      message: "缺少班次",
      trigger: "blur",
    },
  ],
  week2Rule: [
    {
      required: true,
      message: "缺少班次",
      trigger: "blur",
    },
  ],
  week3Rule: [
    {
      required: true,
      message: "缺少班次",
      trigger: "blur",
    },
  ],
  week4Rule: [
    {
      required: true,
      message: "缺少班次",
      trigger: "blur",
    },
  ],
  week5Rule: [
    {
      required: true,
      message: "缺少班次",
      trigger: "blur",
    },
  ],
  week6Rule: [
    {
      required: true,
      message: "缺少班次",
      trigger: "blur",
    },
  ],
  week7Rule: [
    {
      required: true,
      message: "缺少班次",
      trigger: "blur",
    },
  ],
});
const init = async () => {
  const res = await RuleAPI.getRulePage({ page: 1, pageSize: 999 });
  options.value = res.data.records;
  if (props.data) {
    Object.assign(form, props.data);
    deptList.value.push({
      deptName: props.data.deptName,
      deptId: props.data.deptId,
    });
    form.week1Rule = props.data.week1RuleVO.ruleId;
    form.week2Rule = props.data.week2RuleVO.ruleId;
    form.week3Rule = props.data.week3RuleVO.ruleId;
    form.week4Rule = props.data.week4RuleVO.ruleId;
    form.week5Rule = props.data.week5RuleVO.ruleId;
    form.week6Rule = props.data.week6RuleVO.ruleId;
    form.week7Rule = props.data.week7RuleVO.ruleId;
    title.value = "编辑模板";
  }
};
const handleClosed = () => {
  emit("close");
};
const submit = async () => {
  if (deptList.value.length === 0) return ElMessage.error("请选择部门");
  const validate = await formRef.value.validate();
  if (!validate) return;

  loading.value = true;
  try {
    const body = {
      ...form,
      deptId: deptList.value[0].deptId,
      deptName: deptList.value[0].deptName,
      workerName: form.workerName.trim(),
    };
    let arr = form.workerName.split("-");
    if (props.data) {
      const res = await MArrangeAPI.updateMArrange(body);
      if (res.code === 200) {
        ElMessage.success("修改成功");
        emit("save");
      }
    } else {
      let bodyList = arr.map((user) => ({
        ...form,
        workerName: user,
        deptId: deptList.value[0].deptId,
        deptName: deptList.value[0].deptName,
      }));
      bodyList = bodyList.filter((i) => i.workerName);
      const promises = bodyList.map((body) => MArrangeAPI.saveMArrange(body));
      const results = await Promise.all(promises);
      if (results.every((res) => res.code === 200)) {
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
const saveDept = (val) => {
  deptList.value = val;
  dialogOpen.value = false;
};
</script>
<style scoped lang="scss">
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 240px;
  border-radius: 4px;
  padding: 0px 8px 3px;
}
</style>
