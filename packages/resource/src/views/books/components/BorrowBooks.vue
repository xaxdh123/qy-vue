<template>
  <qy-dialog
    title="借阅书籍"
    :model-value="props.open"
    destroy-on-close
    draggable
    @opened="init"
    @confirm="submit"
    @cancel="handleClosed"
    :width="props.phoneFlag ? '90%' : '800px'"
    align-center
    append-to-body
  >
    <div class="flex justify-center relative">
      <el-form label-width="80px" :class="props.phoneFlag ? 'w-[240px]' : 'w-[320px]'">
        <el-form-item label="图书名称" prop="bookName">
          <el-input
            ref="formRefName"
            v-model="form.bookName"
            :disabled="disabled"
            show-word-limit
            @input="capitalize"
            placeholder="请输入图书名称"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="图书编码" prop="bookCode">
          <el-select
            v-model="form.bookCode"
            placeholder="请选择编码"
            size="default"
            style="width: 100%"
            @change="selecBook"
            :disabled="disabled"
          >
            <el-option
              v-for="item in bookList"
              :key="item.bookCode"
              :label="item.bookCode"
              :value="item.bookCode"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="图书余量" prop="repoNum">
          <el-input
            ref="formRefName"
            v-model="form.repoNum"
            type="number"
            show-word-limit
            style="width: 100%"
            placeholder="请输入余量"
            :disabled="true"
          />
        </el-form-item>
        <el-form-item label="借阅数量">
          <el-input
            ref="formRefName"
            v-model="num"
            type="number"
            show-word-limit
            style="width: 100%"
            placeholder="请输入数量"
            @change="changeNum"
          />
        </el-form-item>
        <el-form-item label="借图书人" v-if="isAdmin">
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
        <el-form-item label="归还时间" prop="time">
          <el-date-picker
            v-model="time"
            type="date"
            placeholder="请选择预计归还时间"
            style="width: 100%"
            :disabled-date="disabledDate"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
      </el-form>
      <div :class="props.phoneFlag ? '' : 'absolute top-0 right-36'">
        <el-button class="ml-4" type="primary" @click="identify" v-if="!disabled"
          >识别</el-button
        >
      </div>
    </div>
    <SelectStaff
      v-if="dialogOpen"
      :open="dialogOpen"
      :defaultCodes="userList.map((i) => i.userId)"
      @close="dialogOpen = false"
      @add="saveUser"
      :single="true"
      :width="props.phoneFlag ? '100%' : '1500px'"
      :phoneFlag="props.phoneFlag"
    ></SelectStaff>
  </qy-dialog>
</template>
<script setup>
import qyDialog from "@qiyin/components/qyDialog";
import { ref, reactive, defineEmits, defineProps } from "vue";
import BookAPI from "@/api/__generated__/Book.ts";
import { ElMessage, ElMessageBox } from "element-plus";
import SelectStaff from "@qiyin/components/SelectStaff";
import User from "@/store/modules/user.js";

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  data: {
    type: Object,
    default: null,
  },
  phoneFlag: {
    type: Boolean,
    default: false,
  },
});
const emit = defineEmits();
const form = reactive({
  bookCode: "",
  bookName: "",
  remark: "",
  curStatus: 0,
  updateVersion: "",
  sortNo: 0,
  repoNum: 0,
});
const bookList = ref([]);
const time = ref("");
const num = ref(0);
const userList = ref([]);
const dialogOpen = ref(false);
const disabled = ref(false);
const isAdmin = ref(false);
const init = () => {
  if (props.data) {
    Object.assign(form, props.data);
    disabled.value = true;
    if (props.data.repoNum > 0) {
      num.value = 1;
    } else {
      num.value = 0;
    }
  } else {
    disabled.value = false;
  }
  const arr = User().roles.filter((i) => i === "book" || i === "admin");
  if (arr.length) {
    isAdmin.value = true;
  } else {
    isAdmin.value = false;
  }
  console.log();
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
const identify = async () => {
  const res = await BookAPI.identifyBook({ name: form.bookName });
  let arr = Object.keys(res.data);
  if (arr.length) {
    let arr2 = [];
    arr.map((item) => {
      let obj = {
        bookCode: item,
        bookName: res.data[item],
      };
      arr2.push(obj);
    });
    bookList.value = arr2;

    getDetail(arr2[0].bookCode);
  } else {
    bookList.value = [];
  }
};
const getDetail = async (code) => {
  const res = await BookAPI.getBookDetails({ code: code });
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
  if (num.value === 0) return ElMessage.error("借阅数量不能是0");
  if (time.value === "") return ElMessage.error("请选择预计归还时间");
  if (isAdmin.value && userList.value.length === 0)
    return ElMessage.error("请选择借书人");
  const body = {
    bookCode: form.bookCode,
    predictReturnTime: time.value + "  00:00:00",
    num: num.value,
  };
  if (isAdmin.value) {
    body.borrowUserId = userList.value[0].userId;
  }
  emit("submit", body);
};
const changeNum = () => {
  if (num.value >= form.repoNum) {
    num.value = form.repoNum;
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
:deep(.el-form-item__label) {
  font-weight: bold;
}
</style>
