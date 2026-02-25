<template>
  <div class="app-container">
    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          v-hasPermi="['monitor:git:add']"
          type="primary"
          plain
          icon="Plus"
          @click="handleAdd"
        >
          新增
        </el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          v-hasPermi="['monitor:git:remove']"
          type="danger"
          plain
          icon="Delete"
          :disabled="multiple"
          @click="handleDelete"
        >
          删除
        </el-button>
      </el-col>
    </el-row>

    <el-table
      v-loading="loading"
      :data="jobList"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="时间" width="200" align="center" prop="createTime" />
      <el-table-column
        label="用户"
        align="center"
        prop="createUser"
        :show-overflow-tooltip="true"
      />
      <el-table-column label="标题" align="center" prop="mergeTitle" />

      <el-table-column
        label="描述"
        align="center"
        prop="mergeDesc"
        :show-overflow-tooltip="true"
      />

      <el-table-column
        label="操作"
        align="center"
        width="200"
        class-name="small-padding fixed-width"
      >
        <template #default="scope">
          <el-tooltip content="修改" placement="top">
            <el-button
              v-hasPermi="['monitor:git:edit']"
              type="text"
              icon="Edit"
              @click="handleUpdate(scope.row)"
            />
          </el-tooltip>
          <el-tooltip content="删除" placement="top">
            <el-button
              v-hasPermi="['monitor:git:remove']"
              type="text"
              icon="Delete"
              @click="handleDelete(scope.row)"
            />
          </el-tooltip>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      :total="total"
      @pagination="getList"
    />
    <el-dialog v-model="open" :title="title" width="800px" append-to-body align-center>
      <el-form ref="jobRef" :model="form" :rules="rules" label-width="120px">
        <el-row>
          <el-col :span="24">
            <el-form-item label="改动标题" prop="menuId">
              <el-tree-select
                v-model="form.menuId"
                class="w-full"
                :data="treeData"
                node-key="id"
                placeholder="请选择频道"
                check-strictly
                :render-after-expand="false"
                :props="{ label: 'label', children: 'children' }"
                @change="changeMenu"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="路由地址" prop="pageCode">
              <el-input
                v-model="form.pageCode"
                placeholder="请输入路由地址"
                :disabled="true"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="mergeId" prop="mergeId">
              <el-input v-model="form.mergeId" placeholder="请输入mergeId" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="改动描述" prop="mergeDesc">
              <el-input
                v-model="form.mergeDesc"
                placeholder="请输入改动描述"
                type="textarea"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm"> 确 定 </el-button>
          <el-button @click="cancel"> 取 消 </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="GitMonitor">
import {
  listJob,
  getJob,
  delJob,
  addJob,
  updateJob,
  runJob,
  changeJobStatus,
} from "@/api/monitor/job";
import {
  updateInfo,
  updateInfoList,
  updateInfoSave,
  updateInfoUpdate,
  updateInfoDelete,
} from "@/api/system/updateInfo.js";
import { roleMenuTreeselect, getMenu } from "@/api/system/menu.js";
const router = useRouter();
const { proxy } = getCurrentInstance();
const { sysJobGroup, sysJobStatus } = proxy.useDict("sysJobGroup", "sysJobStatus");
import user from "@/store/modules/user.js";
const jobList = ref([]);
const open = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const title = ref("");
const openView = ref(false);
const openCron = ref(false);
const expression = ref("");
const treeData = ref([]);
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    jobName: undefined,
    jobGroup: undefined,
    status: undefined,
    id: user().userId,
  },
  rules: {
    mergeTitle: [{ required: true, message: "标题不能为空", trigger: "blur" }],
    mergeDesc: [{ required: true, message: "描述不能为空", trigger: "blur" }],
    menuId: [{ required: true, message: "频道不能为空", trigger: "blur" }],
    mergeId: [{ required: true, message: "mergeId不能为空", trigger: "blur" }],
  },
});
const form = reactive({
  createTime: null,
  createUser: null,
  mergeDesc: "",
  mergeId: null,
  mergeTitle: "",
  pageCode: null,
  updateId: null,
  menuId: "",
  pageCode: "",
});
const { queryParams, rules } = toRefs(data);

/** 查询定时任务列表 */
function getList() {
  loading.value = true;
  updateInfoList(queryParams.value).then((response) => {
    jobList.value = response.rows;
    total.value = response.total;
    loading.value = false;
  });
}
function getTree() {
  roleMenuTreeselect(user().userId).then((response) => {
    treeData.value = response.menus;
  });
}
/** 任务组名字典翻译 */
function jobGroupFormat(row, column) {
  return proxy.selectDictLabel(sysJobGroup.value, row.jobGroup);
}
/** 取消按钮 */
function cancel() {
  open.value = false;
  reset();
}
/** 表单重置 */

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}
/** 重置按钮操作 */
function resetQuery() {
  handleQuery();
}
// 多选框选中数据
function handleSelectionChange(selection) {
  ids.value = selection.map((item) => item.updateId);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
}
// 更多操作触发
function handleCommand(command, row) {
  switch (command) {
    case "handleRun":
      handleRun(row);
      break;
    case "handleView":
      handleView(row);
      break;
    case "handleJobLog":
      handleJobLog(row);
      break;
    default:
      break;
  }
}
// 任务状态修改
function handleStatusChange(row) {
  const text = row.status === "0" ? "启用" : "停用";
  proxy.$modal
    .confirm('确认要"' + text + '""' + row.jobName + '"任务吗?')
    .then(function () {
      return changeJobStatus(row.jobId, row.status);
    })
    .then(() => {
      proxy.$modal.msgSuccess(text + "成功");
    })
    .catch(function () {
      row.status = row.status === "0" ? "1" : "0";
    });
}
/* 立即执行一次 */
function handleRun(row) {
  proxy.$modal
    .confirm('确认要立即执行一次"' + row.jobName + '"任务吗?')
    .then(function () {
      return runJob(row.jobId, row.jobGroup);
    })
    .then(() => {
      proxy.$modal.msgSuccess("执行成功");
    })
    .catch(() => {});
}
/** 任务详细信息 */
function handleView(row) {
  getJob(row.jobId).then((response) => {
    form.value = response.data;
    openView.value = true;
  });
}
/** cron表达式按钮操作 */
function handleShowCron() {
  expression.value = form.value.cronExpression;
  openCron.value = true;
}
/** 确定后回传值 */
function crontabFill(value) {
  form.value.cronExpression = value;
}
/** 任务日志列表查询 */
function handleJobLog(row) {
  const jobId = row.jobId || 0;
  router.push({ path: "/monitor/job-log/index", query: { jobId } });
}
/** 新增按钮操作 */
function handleAdd() {
  Object.assign(form, {
    createTime: null,
    createUser: null,
    mergeDesc: "",
    mergeId: null,
    mergeTitle: "",
    pageCode: null,
    updateId: null,
    menuId: "",
  });
  open.value = true;
  title.value = "添加日志";
}
/** 修改按钮操作 */
function handleUpdate(row) {
  const jobId = row.updateId;
  updateInfo(jobId).then((response) => {
    Object.assign(form, response.data);
    form.menuId = form.mergeTitle;
    open.value = true;
    title.value = "修改日志";
    console.log(form.value, 111);
  });
}
/** 提交按钮 */
function submitForm() {
  proxy.$refs.jobRef.validate((valid) => {
    if (valid) {
      if (form.updateId) {
        delete form.menuId;
        updateInfoUpdate(form).then((response) => {
          proxy.$modal.msgSuccess("修改成功");
          open.value = false;
          getList();
        });
      } else {
        delete form.updateId;
        delete form.menuId;
        updateInfoSave(form).then((response) => {
          proxy.$modal.msgSuccess("新增成功");
          open.value = false;
          getList();
        });
      }
    }
  });
}
/** 删除按钮操作 */
function handleDelete(row) {
  const jobIds = row.updateId ? [row.updateId] : ids.value;
  proxy.$modal
    .confirm('是否确认删除定时任务编号为"' + jobIds + '"的数据项?')
    .then(function () {
      return updateInfoDelete(jobIds);
    })
    .then(() => {
      getList();
      proxy.$modal.msgSuccess("删除成功");
    })
    .catch(() => {});
}
/** 导出按钮操作 */
function handleExport() {
  proxy.download(
    "monitor/job/export",
    {
      ...queryParams.value,
    },
    `job_${new Date().getTime()}.xlsx`
  );
}
const changeMenu = (val) => {
  getMenu(val).then((response) => {
    form.mergeTitle = response.data.menuName;
    form.pageCode = response.data.path;
  });
};
getList();
getTree();
</script>
