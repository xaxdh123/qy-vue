<template>
  <qy-dialog
    :title="props.title"
    :model-value="props.open"
    destroy-on-close
    draggable
    @opened="init"
    @confirm="submit"
    @cancel="handleClosed"
    width="1000px"
    align-center
    append-to-body
    v-loading="loading"
  >
    <div class="w-[400px] mx-auto">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
        <el-form-item label="选择人员" v-if="props.data === null">
          <div class="content-wrapper">
            <span v-if="userList.length">
              <el-tag
                v-for="iitem in userList"
                :key="iitem.strategyTreeCode"
                style="margin-right: 4px"
              >
                {{ iitem.userName }}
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
        <el-form-item label="用户名" prop="userName" v-else>
          <el-input v-model="form.userName" />
        </el-form-item>
        <el-form-item label="听课次数" prop="attendanceCount">
          <el-input v-model="form.attendanceCount" />
        </el-form-item>
        <el-form-item label="讲课次数" prop="lectureCount">
          <el-input v-model="form.lectureCount" />
        </el-form-item>
        <el-form-item label="积分" prop="integral">
          <el-input v-model="form.integral" />
        </el-form-item>
        <el-form-item label="备注" prop="remark" v-if="props.data === null">
          <el-input v-model="form.remark" />
        </el-form-item>
      </el-form>
    </div>
    <SelectStaff
      v-if="dialogOpen"
      :open="dialogOpen"
      :defaultCodes="userList.map((i) => i.userId)"
      @close="dialogOpen = false"
      @add="saveUser"
      :single="true"
    ></SelectStaff>
  </qy-dialog>
</template>
<script setup>
import qyDialog from "@qiyin/components/qyDialog";
import { ref, reactive, defineProps, defineEmits } from "vue";
import { ElMessage, ElButton, ElLink } from "element-plus";
import SchoolAPI from "@/api/__generated__/School.ts";

import SelectStaff from "@qiyin/components/SelectStaff";
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: "新增人员",
  },
  data: {
    type: Object,
    default: null,
  },
});
const emit = defineEmits(["close", "save"]);
const form = reactive({
  userId: 0,
  attendanceCount: 0,
  lectureCount: 0,
  integral: 0,
  remark: "",
});
const userList = ref([]);
const dialogOpen = ref(false);
const formRef = ref(null);
const loading = ref(false);
const rules = reactive({
  attendanceCount: [
    {
      required: true,
      message: "缺少听课次数",
      trigger: "blur",
    },
  ],

  lectureCount: [
    {
      required: true,
      message: "缺少讲课次数",
      trigger: "blur",
    },
  ],
  integral: [
    {
      required: true,
      message: "缺少积分",
      trigger: "blur",
    },
  ],
});
const init = () => {
  if (props.data) {
    Object.assign(form, props.data);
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
    const res = await SchoolAPI.updateManageUser(body);
    if (res.code === 200) {
      ElMessage.success("编辑成功");
      emit("save");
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
</script>
<style scoped lang="scss">
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 100%;
  border-radius: 4px;
  padding: 0px 8px 3px;
}
</style>
