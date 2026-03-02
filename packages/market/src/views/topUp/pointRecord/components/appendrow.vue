<template>
  <qy-dialog
    title="新增"
    :model-value="props.open"
    destroy-on-close
    draggable
    @opened="init"
    @confirm="submit"
    @cancel="handleClosed"
    width="800px"
    align-center
    append-to-body
  >
    <div class="flex justify-center relative" v-loading="loading">
      <el-form
        label-width="80px"
        class="w-[500px]"
        :rules="rules"
        ref="formRef"
        :model="form"
      >
        <el-form-item label="选择用户">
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
        <el-form-item label="交易类型" prop="transactionType">
          <el-select
            v-model="form.transactionType"
            placeholder="请选择交易类型"
            size="default"
            style="width: 100%"
            :disabled="true"
          >
            <el-option
              v-for="item in typeList"
              :key="item.globalKey"
              :label="item.globalValue"
              :value="item.globalKey"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="积分" prop="integralChange">
          <el-input
            ref="formRefName"
            v-model="form.integralChange"
            type="number"
            show-word-limit
            style="width: 100%"
            placeholder="积分"
            @input="changePoint"
          />
        </el-form-item>
        <el-form-item label="金额" prop="amount">
          <el-input
            ref="formRefName"
            v-model="form.amount"
            type="number"
            show-word-limit
            style="width: 100%"
            placeholder="请输入金额"
          />
        </el-form-item>
        <el-form-item label="三方单号" prop="thirdOrderNo">
          <el-input
            v-model="form.thirdOrderNo"
            type="number"
            show-word-limit
            style="width: 100%"
            placeholder="请输入三方单号"
          />
        </el-form-item>
        <el-form-item label="上传凭证" prop="thirdOrderUrl"
          ><el-upload
            class="avatar-uploader"
            :action="uploadFileUrl"
            :show-file-list="false"
            :on-success="handleAvatarSuccess"
            :before-upload="beforeAvatarUpload"
            name="multipartFiles"
          >
            <img v-if="form.thirdOrderUrl" :src="form.thirdOrderUrl" class="avatar" />
            <el-icon v-else class="avatar-uploader-icon">
              <Plus />
            </el-icon> </el-upload
        ></el-form-item>

        <el-form-item label="备注">
          <el-input
            ref="formRefName"
            v-model="form.remark"
            show-word-limit
            type="textarea"
            style="width: 100%"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>
    </div>
    <selectUser
      v-if="dialogOpen"
      :open="dialogOpen"
      :defaultCodes="userList"
      @close="dialogOpen = false"
      @add="saveUser"
    ></selectUser>
  </qy-dialog>
</template>
<script setup>
import qyDialog from "@qiyin/components/qyDialog";
import { ref, reactive, defineEmits, defineProps } from "vue";
import { AdminAPI } from "@api/index";
import { ElMessage, ElMessageBox } from "element-plus";
import selectUser from "@/components/selectUser";

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
});
const emit = defineEmits();
const form = reactive({
  transactionType: "GC-INTRAD-WD",
  userId: 0,
  thirdOrderNo: "",
  thirdOrderUrl: "",
  amount: "",
  integralChange: 0,
  remark: "",
});
const bookList = ref([]);
const time = ref("");
const num = ref(0);
const userList = ref([]);
const dialogOpen = ref(false);
const disabled = ref(false);
const typeList = ref([]);
const formRef = ref(null);
const loading = ref(false);
const uploadFileUrl = ref(import.meta.env.VITE_APP_BASE_API + "app/sellingWare/upload");
const fileType = ref(["png", "jpeg", "jpg", "gif", "bmp", "tiff", "svg", "webp", "heic"]);
const rules = {
  transactionType: [
    {
      required: true,
      message: "缺少类型",
      trigger: ["blur", "change"],
    },
  ],
  thirdOrderNo: [
    {
      required: true,
      message: "缺少三方单号",
      trigger: "blur",
    },
  ],

  amount: [
    {
      required: true,
      message: "缺少金额",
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
  thirdOrderUrl: [
    {
      required: true,
      message: "缺少凭证",
      trigger: ["blur", "change"],
    },
  ],
};
const init = () => {
  getType();
};
const disabledDate = (time) => {
  const today = new Date();
  const fifteenDaysLater = new Date();
  fifteenDaysLater.setDate(today.getDate() + 15);

  // 禁止选择今天以前的日期，以及15天以后的日期
  return (
    time.getTime() < today.setHours(0, 0, 0, 0) ||
    time.getTime() > fifteenDaysLater.setHours(23, 59, 59, 999)
  );
};

const getDetail = async (code) => {
  const res = await BookAPI.details({ code: code });
  Object.assign(form, res.data);
  if (res.data.repoNum > 0) {
    num.value = 1;
  } else {
    num.value = 0;
  }
};
const selecBook = (val) => {
  getDetail(val);
};
const handleClosed = () => {
  emit("close");
};
const submit = async () => {
  const valid = await formRef.value.validate();
  if (!valid) return false;
  console.log(valid);
  if (userList.value.length === 0) return ElMessage.error("用户不能为空");
  loading.value = true;
  const body = {
    ...form,
    userId: userList.value[0].userId,
  };
  try {
    const res = await AdminAPI.withdraw(body);
    if (res.code === 200) {
      emit("close");
      ElMessage.success("新增成功");
    }
    loading.value = false;
  } catch (e) {
    loading.value = false;
  }
};

const saveUser = (val) => {
  userList.value = val;
  dialogOpen.value = false;
};
function debounce(func, wait) {
  let timeout;

  return function (...args) {
    const context = this;

    clearTimeout(timeout);

    timeout = setTimeout(() => {
      func.apply(context, args);
    }, wait);
  };
}
const getType = async () => {
  const res = await AdminAPI.getConfig({ num: 32 });
  typeList.value = res.data;
};
const handleAvatarSuccess = (file, res) => {
  form.thirdOrderUrl = file.urls;
  ElMessage.success("上传成功");
};

const beforeAvatarUpload = async (file) => {
  if (fileType.value.length) {
    const fileName = file.name.split(".");
    const fileExt = fileName[fileName.length - 1];
    if (!(fileType.value.indexOf(fileExt) >= 0)) {
      ElMessage.error("格式错误");
      return false;
    }
  }
};
const getAmount = async () => {
  const res = await AdminAPI.computeWithdraw({ num: form.integralChange });
  form.amount = res.data;
};

const changePoint = debounce(() => {
  getAmount();
}, 500);
</script>
<style scoped lang="scss">
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 100%;
  border-radius: 4px;
  padding: 0px 8px 3px;
}
:deep(.el-form-item__label) {
  font-weight: bold;
}
.avatar-uploader .avatar {
  width: 100px;
  height: 100px;
  display: block;
}
:deep(.attribute-type-container) {
  border: 1px solid #dfdfdf;
  padding: 12px;
}

:deep(.avatar-uploader .el-upload) {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
}

.avatar-uploader .el-upload:hover {
  border-color: var(--el-color-primary);
}

.el-icon.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 100px;
  height: 100px;
  text-align: center;
}

.avatar-uploader .avatar {
  width: 100px;
  height: 100px;
  display: block;
}
</style>
