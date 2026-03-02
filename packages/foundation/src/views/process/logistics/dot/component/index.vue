<template>
  <div class="w-9/12 mx-auto">
    <!-- <h2>{{ title }}</h2> -->
    <router-link
      v-if="!props.showSubmit"
      :to="{ name: 'LogisticsDotList' }"
      class="my-4 inline-flex items-center hover:text-blue-500 transition-colors"
    >
      <el-icon :size="24" class="mr-2">
        <Back />
      </el-icon>
      <h2 class="my-0">
        {{ title }}
      </h2>
    </router-link>
    <h2 v-else>新增物流网点</h2>
    <div class="mt-10">
      <el-form
        ref="formRef"
        :label-width="120"
        :rules="rules"
        :model="form"
        label-position="right"
      >
        <div class="grid grid-cols-2 gap-x-20 gap-y-4 items-start">
          <el-form-item label="名称" prop="logisticsDotName">
            <el-input
              ref="formRefName"
              v-model="form.logisticsDotName"
              :disabled="isDetail"
              autofocus
              maxlength="28"
              show-word-limit
              placeholder="请输入名称"
            />
          </el-form-item>
          <el-form-item label="编码" prop="logisticsDotCode">
            <el-input
              v-model="form.logisticsDotCode"
              placeholder="输入名称后自动填充"
              readonly
              :disabled="isDetail || isEdit"
            >
              <template #prepend v-if="!isDetail && !isEdit">
                {{ CODE_ENUM.LOGISTICS_DOT_CODE }}-
              </template>
            </el-input>
          </el-form-item>
          <el-form-item label="分类" prop="cateLogisticsDotCode">
            <el-tree-select
              v-model="form.cateLogisticsDotCode"
              class="w-full"
              :disabled="isDetail"
              :data="categories"
              placeholder="请选择分类"
              check-strictly
              :render-after-expand="false"
            />
          </el-form-item>
          <el-form-item label="排序" prop="sortNo">
            <el-input v-model="form.sortNo" :disabled="isDetail" />
          </el-form-item>
          <el-form-item label="三方物流网点" prop="thirdLogisticsCode">
            <el-input v-model="form.thirdLogisticsCode" :disabled="isDetail" />
          </el-form-item>
          <el-form-item label="状态" prop="curStatus">
            <el-radio-group
              v-model="form.curStatus"
              :disabled="isDetail"
              style="margin: -4px 20px"
            >
              <el-radio :label="0" size="large"> 启用 </el-radio>
              <el-radio :label="-1" size="large"> 禁用 </el-radio>
            </el-radio-group>
          </el-form-item>

          <el-form-item label="物流策略" prop="strategyRelList">
            <div
              class="flex min-h-[35px] items-center py-1 border border-solid rounded border-gray-200 w-full px-2 flex-wrap"
            >
              <el-tag
                v-for="item in form.costStrategyRelList"
                :closable="!isDetail"
                class="mr-1 mb-1"
                @close="delStrategy(item)"
              >
                {{ item.costStrategyName }}
              </el-tag>
              <el-button
                size="small"
                type="primary"
                @click="selectStrategyDialog = true"
                v-if="!isDetail"
                >添加</el-button
              >
            </div>
          </el-form-item>
        </div>
      </el-form>
    </div>
    <select-logistics-strategy
      v-if="selectStrategyDialog"
      :open="selectStrategyDialog"
      @close="selectStrategyDialog = false"
      @add="handleSelectStrategy"
      selection="multi"
      :defaultCodes="form.costStrategyRelList"
    />
    <div v-if="props.showSubmit" class="mt-4">
      <el-button type="primary" @click="handleSubmit"> 提交 </el-button>
    </div>
  </div>
</template>

<script setup lang="jsx">
import { useCol, usePinyin, usePageTitle, useReload } from "@qiyin/hooks";
import { CODE_ENUM } from "@/utils/enum";
import { ROUTE_NAME_ENUM, SETUP_ENUM } from "@/utils/enum";
import { afterSubmit, useBottomBar } from "@/hooks";
import { ElButton, ElMessage } from "element-plus";
import to from "await-to-js";
import { LogisticsAPI } from "@api/index";
import { arrayToTree, addPropertyToTree } from "@/utils/dataProcess";
import { onActivated } from "vue";
import { resolveInfinity } from "@qiyin/utils";
import selectLogisticsStrategy from "@/components/SelectLogisticsStrategy";

const useSubmit = afterSubmit();
const props = defineProps({
  showSubmit: {
    type: Boolean,
    default: false,
  },
  // 只有详情时才显示日志
  isDetailLog: {
    type: Boolean,
    default: false,
  },
});
const rules = reactive({
  logisticsDotName: [
    {
      required: true,
      message: "缺少名称",
      trigger: "blur",
    },
  ],
  logisticsDotCode: [
    {
      required: true,
      message: "缺少编码",
      trigger: "blur",
    },
  ],
  cateLogisticsDotCode: [
    {
      required: true,
      message: "缺少分类",
      trigger: "blur",
    },
  ],
  sortNo: [
    {
      required: true,
      message: "缺少排序",
      trigger: "blur",
    },
  ],
  costStrategyRelList: [
    {
      required: true,
      message: "缺少物流策略",
      trigger: "blur",
    },
  ],
  curStatus: [
    {
      required: true,
      message: "缺少状态",
      trigger: "blur",
    },
  ],
});
const submitLoading2 = ref(false);
const emit = defineEmits(["on-submit"]);
const route = useRoute();
const router = useRouter();
const isEdit = computed(() => route.name === ROUTE_NAME_ENUM.LOGISTICS_DOT_EDIT_ROUTE);
const isDetail = computed(
  () => route.name === ROUTE_NAME_ENUM.LOGISTICS_DOT_DETAIL_ROUTE
);
provide("pageState", {
  isEdit,
  isDetail,
});
const title = usePageTitle({
  [ROUTE_NAME_ENUM.LOGISTICS_DOT_EDIT_ROUTE]: "物流网点编辑",
  [ROUTE_NAME_ENUM.LOGISTICS_DOT_DETAIL_ROUTE]: "物流网点详情",
  [ROUTE_NAME_ENUM.LOGISTICS_DOT_APPEND_ROUTE]: "新增物流网点",
});

useReload("logisticsDotCode", init);

if (!isDetail.value && !props.showSubmit) {
  useBottomBar(() => {
    return (
      <div>
        <ElButton type="primary" onClick={submit}>
          确认
        </ElButton>
      </div>
    );
  });
}

const form = reactive({
  logisticsDotCode: "",
  logisticsDotName: "",
  cateLogisticsDotCode: route.query.cateLogisticsDotCode || "",
  costStrategyRelList: [],
  curStatus: 0,
  sortNo: 0,
  isDel: 0,
  updateVersion: 0,
  thirdLogisticsCode: "",
});
const tableData = ref([]);
const formRef = ref(null);
const categories = ref([]);
const tableRef = ref(null);
const selectStrategyDialog = ref(false);

const firstLetter = usePinyin(toRef(form, "logisticsDotName"));
watch(firstLetter, () => {
  if (!isEdit.value) {
    form.logisticsDotCode = firstLetter.value;
    formRef.value?.validateField(["logisticsDotCode"]);
  }
});

async function init() {
  const { data: categoryRes } = await LogisticsAPI.getNetworkDotCategory();
  const tree = arrayToTree(categoryRes, "cateLogisticsDotCode");
  addPropertyToTree(tree, "cateName", "cateLogisticsDotCode");
  categories.value = tree;

  if (isEdit.value || isDetail.value) {
    const code = route.query.logisticsDotCode;
    if (!code) return ElMessage.error("无该网点信息");
    const [err, res] = await to(
      LogisticsAPI.getNetworkDotDetails({
        code,
      })
    );
    if (!err) {
      for (const prop in form) {
        form[prop] = res.data[prop];
      }
      form.costStrategyRelList = res.data.costStrategyRelList ?? [];
    }
  }
}
async function handleSubmit() {
  submitLoading2.value = true;
  let res, err;
  [err, res] = await to(submit());

  submitLoading2.value = false;
}

async function submit() {
  const valid = await formRef.value?.validate();

  if (!valid) return;
  if (form.costStrategyRelList.length === 0) return ElMessage.error("请选择物流策略");
  if (!isEdit.value) {
    const [err, res] = await to(
      LogisticsAPI.saveNetworkDot({
        ...form,
        logisticsDotCode: `${CODE_ENUM.LOGISTICS_DOT_CODE}-${form.logisticsDotCode}`,
      })
    );
    if (!err) {
      ElMessage.success("添加成功");
      if (props.showSubmit) {
        emit("on-submit");
      } else {
        // router.push({ name: ROUTE_NAME_ENUM.LOGISTICS_DOT_ROUTE })
        useSubmit({ to: ROUTE_NAME_ENUM.LOGISTICS_DOT_ROUTE });
      }
    }
  } else {
    const [err, res] = await to(
      LogisticsAPI.updateNetworkDot({
        ...form,
      })
    );
    if (!err) {
      ElMessage.success("修改成功");
      // router.push({ name: ROUTE_NAME_ENUM.LOGISTICS_DOT_ROUTE })
      useSubmit({ to: ROUTE_NAME_ENUM.LOGISTICS_DOT_ROUTE });
    }
  }
}
const delStrategy = (val) => {
  form.costStrategyRelList = form.costStrategyRelList.filter(
    (i) => i.costStrategyCode !== val.costStrategyCode
  );
};
function handleSelectStrategy(strategies) {
  selectStrategyDialog.value = false;
  form.costStrategyRelList = strategies;
  console.log(strategies);
}
init();
</script>
<style></style>
