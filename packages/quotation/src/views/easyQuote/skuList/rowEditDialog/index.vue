<template>
  <el-dialog
    :model-value="skuDialogEditRowFlag"
    :title="props.skuDialogEditRowTitle"
    width="550"
    align-center
    draggable
    @update:model-value="updateDialogFlag"
    @opened="openDialog"
    @closed="closeDialog"
    z-index="2000"
  >
    <template #default>
      <el-form
        ref="editFormRef"
        style="max-width: 550px"
        :model="editForm"
        :rules="editFormRules"
        label-width="auto"
        status-icon
      >
        <div class="my-2">
          <div class="flex justify-around">
            <el-form-item label="起始值" prop="startNum">
              <el-input-number
                :min="0"
                v-model="editForm.startNum"
                :precision="2"
                :controls="false"
              />
            </el-form-item>
            <el-form-item label="截止值" prop="endNum">
              <el-input-number
                :min="0"
                v-model="editForm.endNum"
                :precision="2"
                :controls="false"
              />
            </el-form-item>
          </div>
          <div class="flex justify-around">
            <el-form-item label="利润率" prop="resultValue">
              <el-input-number
                :min="0"
                v-model="editForm.resultValue"
                :precision="2"
                :controls="false"
              />
            </el-form-item>
            <el-form-item label="固定值" prop="fixedNum">
              <el-input-number
                :min="0"
                v-model="editForm.fixedNum"
                :precision="2"
                :controls="false"
              />
            </el-form-item>
          </div>
          <div class="flex justify-around">
            <el-form-item label="结果处理类型" prop="dealTypeValue">
              <el-select v-model="editForm.dealTypeValue" style="width: 150px">
                <el-option
                  v-for="item in typeList"
                  :key="item.globalKey"
                  :label="item.globalValue"
                  :value="item.globalKey"
                />
              </el-select>
            </el-form-item>
            <div class="w-[50%]"></div>
          </div>
        </div>
        <div class="text-right">
          <el-button @click="closeDialog">取消</el-button>
          <el-button type="primary" @click="saveEditRowForm">提交</el-button>
        </div>
      </el-form>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, watch, defineProps, defineEmits } from "vue";
import to from "await-to-js";
import { ProfitAPI, GlobalAPI } from "@api/index";

const editForm = ref({});
const editFormRef = ref();
const typeList = ref([]);
const editFormRules = {
  startNum: [
    { required: true, message: "起始值不能为空", trigger: "blur" },
    { type: "number", message: "起始值必须是数字", trigger: "blur" },
  ],
  endNum: [
    { required: true, message: "截止值不能为空", trigger: "blur" },
    { type: "number", message: "截止值必须是数字", trigger: "blur" },
  ],
  resultValue: [
    { required: true, message: "利润率不能为空", trigger: "blur" },
    { type: "number", message: "利润率必须是数字", trigger: "blur" },
  ],
  fixedNum: [
    { required: true, message: "固定值不能为空", trigger: "blur" },
    { type: "number", message: "固定值必须是数字", trigger: "blur" },
  ],
  dealTypeValue: [{ required: true, message: "结果处理类型不能为空", trigger: "blur" }],
};

// Props 和 Emit 定义
const props = defineProps({
  skuDialogEditRowTitle: {
    type: String,
    default: "",
  },
  skuDialogEditRowData: {
    type: Object,
    default: {},
  },
  editData: {
    type: Object,
    default: {},
  },
  craftList: {
    type: Array,
    default: [],
  },
  closeDialog: {
    type: Function,
    default: () => {},
  },
});

const emit = defineEmits(["update:model-value"]);

// 控制对话框的显示
const skuDialogEditRowFlag = ref(false);

// 更新父组件控制对话框的状态
const updateDialogFlag = (val) => {
  emit("update:model-value", val);
};

const openDialog = () => {
  editForm.value = { ...props.skuDialogEditRowData };
 
};

// 提交表单
const saveEditRowForm = async () => {
  // 把profitItemList 里面的数据替换成editForm 然后请求接口  不要把数据拿出来 直接更新profitItemList
  const profitData = props.editData;
  let formData = Object.fromEntries(
    Object.entries(profitData).filter(
      ([key]) => !["relTreeMap", "userIdList", "userList"].includes(key)
    )
  );
  console.log(editForm.value);
  let data = JSON.parse(JSON.stringify(editForm.value));
  data = Object.fromEntries(
    Object.entries(data).filter(([key]) => !["data"].includes(key))
  );

  data.resultValue *= 100;
  data.startNum *= 100;
  data.endNum *= 100;
  data.fixedNum *= 100;

  formData.profitItemList.forEach((item, index) => {
    if (item.id === data.id) {
      formData.profitItemList[index] = { ...data };
    }
  });
  formData.craftProfitItemList = props.craftList;
  let obj = {};
  formData.craftProfitItemList.forEach((item) => {
    let profitIndex;
    item.list.forEach((i, index) => {
      if (i.id === data.id) {
        profitIndex = index;
        i = { ...data };
      } else {
        i.resultValue = i.resultValue * 100;
      }
    });
    item.list[profitIndex] = { ...data };
    obj[item.effectCraftCode] = item.list;
  });

  formData.craftProfitItemList = obj;
  const [err, res] = await to(ProfitAPI.upForm(formData));

  // 错误处理与反馈
  if (!err) {
    ElMessage.success("修改编辑参数成功");
    props.closeDialog();
  }
};
const getTypeList = async () => {
  const res = await GlobalAPI.getGlobalList([16]);
  typeList.value = res.data;
};
getTypeList();
</script>

<style lang="scss" scoped>
/* 可以在这里添加样式 */
</style>
