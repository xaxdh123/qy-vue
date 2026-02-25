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
        <el-form-item label="选择人员">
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

        <el-form-item label="类型" prop="integralChangeType">
          <el-select
            v-model="form.integralChangeType"
            placeholder="请选择类型"
            style="width: 100%"
          >
            <el-option
              v-for="item in typeList"
              :key="item.code"
              :label="item.description"
              :value="item.code"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="积分" prop="integralChange">
          <el-input v-model="form.integralChange" />
        </el-form-item>
        <el-form-item label="变动记录" prop="changeContent">
          <el-input v-model="form.changeContent" />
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
  </qy-dialog>
</template>
<script setup>
import qyDialog from "@qiyin/components/qyDialog";
import { ref, reactive, defineProps, defineEmits } from "vue";
import { ElMessage, ElButton, ElLink } from "element-plus";
import SchoolAPI from "@/api/__generated__/School.ts";
import EnumAPI from "@/api/__generated__/Enum.ts";
import selectUser from "@/components/SelectUser";
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: "新增积分记录",
  },
  data: {
    type: Object,
    default: null,
  },
});
const emit = defineEmits(["close", "save"]);
const form = reactive({
  userId: "",
  integralChangeType: 0,
  integralChange: 0,
  changeContent: "",
});
const userList = ref([]);
const dialogOpen = ref(false);
const formRef = ref(null);
const loading = ref(false);
const typeList = ref([]);
const rules = reactive({
  integralChangeType: [
    {
      required: true,
      message: "缺少讲课次数",
      trigger: "blur",
    },
  ],
  integralChange: [
    {
      required: true,
      message: "缺少积分",
      trigger: "blur",
    },
  ],
});
const init = async () => {
  const res = await EnumAPI.getEnumValues({ name: "IntegralChangeTypeEnum" });
  typeList.value = res;
  if (props.data) {
    form.integralChange = props.data.integralChange;
    form.changeContent = props.data.changeContent;
    let arr = typeList.value.filter(
      (i) => i.description === props.data.integralChangeTypeValue
    );
    form.integralChangeType = arr[0].code;
    form.id = props.data.id;
    let obj = {
      userName: props.data.userName,
      userId: props.data.userId,
    };
    userList.value.push(obj);
  }
};
const handleClosed = () => {
  emit("close");
};
const submit = async () => {
  const validate = await formRef.value.validate();
  if (!validate) return;

  if (userList.value.length === 0) return ElMessage.error("请选择人员");
  loading.value = true;
  try {
    const body = {
      ...form,
      userId: userList.value[0].userId,
    };
    if (props.data) {
      const res = await SchoolAPI.updateIntegral(body);
      if (res.code === 200) {
        ElMessage.success("编辑记录成功");
        emit("save");
      }
    } else {
      const res = await SchoolAPI.saveIntegralRecord(body);
      if (res.code === 200) {
        ElMessage.success("新增记录成功");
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
</script>
<style scoped lang="scss">
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 100%;
  border-radius: 4px;
  padding: 0px 8px 3px;
}
</style>
