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
        <el-form-item label="开课课程" v-if="props.data === null">
          <div class="content-wrapper">
            <span v-if="courseList.length">
              <el-tag
                v-for="iitem in courseList"
                :key="iitem.courseCode"
                style="margin-right: 4px"
              >
                {{ iitem.courseName }}
              </el-tag>
              <el-button
                size="small"
                type="primary"
                @click="dialogOpen2 = true"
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
                @click="dialogOpen2 = true"
                class="ml-1"
              >
                添加
              </el-button>
            </span>
          </div>
        </el-form-item>
        <el-form-item label="选择人员" v-if="props.data === null">
          <div class="content-wrapper">
            <span v-if="userList.length">
              <el-tag
                v-for="iitem in userList"
                :key="iitem.userId"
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

        <el-form-item label="考核成绩" prop="userPoint">
          <el-input v-model="form.userPoint" />
        </el-form-item>
        <el-form-item label="积分" prop="userIntegral">
          <el-input v-model="form.userIntegral" />
        </el-form-item>
        <el-form-item label="变动记录" prop="userChangeContent">
          <el-input v-model="form.userChangeContent" />
        </el-form-item>
      </el-form>
    </div>
    <selectUser
      v-if="dialogOpen"
      :open="dialogOpen"
      @close="dialogOpen = false"
      :defaultCodes="userList.map((i) => i.userId)"
      @save="saveUser"
    ></selectUser>
    <selectLecture
      v-if="dialogOpen2"
      :open="dialogOpen2"
      @close="dialogOpen2 = false"
      :defaultSelection="courseList.map((i) => i.courseCode)"
      @save="saveCourse"
    ></selectLecture>
  </qy-dialog>
</template>
<script setup>
import qyDialog from "@qiyin/components/qyDialog";
import { ref, reactive, defineProps, defineEmits } from "vue";
import { ElMessage, ElButton, ElLink } from "element-plus";
import SchoolAPI from "@/api/__generated__/School.ts";

import selectUser from "@/components/SelectUser";
import selectLecture from "./selectLecture.vue";
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: "积分新增",
  },
  data: {
    type: Object,
    default: null,
  },
});
const emit = defineEmits(["close", "save"]);
const form = reactive({
  lectureId: "",
  userId: "",
  userPoint: "",
  userIntegral: 0,
  userChangeContent: "",
});
const userList = ref([]);
const dialogOpen = ref(false);
const formRef = ref(null);
const loading = ref(false);
const dialogOpen2 = ref(false);
const courseList = ref([]);
const rules = reactive({
  userPoint: [
    {
      required: true,
      message: "缺少考核分数",
      trigger: "blur",
    },
  ],
  userIntegral: [
    {
      required: true,
      message: "缺少积分",
      trigger: "blur",
    },
  ],
});
const init = async () => {};
const handleClosed = () => {
  emit("close");
};
const submit = async () => {
  const validate = await formRef.value.validate();
  if (!validate) return;

  if (userList.value.length === 0) return ElMessage.error("请选择人员");
  if (courseList.value.length === 0) return ElMessage.error("请选择课程");
  loading.value = true;
  try {
    const body = {
      ...form,
      userId: userList.value[0].userId,
      lectureId: courseList.value[0].lectureId,
    };
    const res = await SchoolAPI.saveCourseRecord(body);
    if (res.code === 200) {
      ElMessage.success("新增成功");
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
