<template>
  <append-dialog
    append
    :open="props.open"
    width="1200px"
    top="20px"
    title="选择用户"
    :selection="props.single ? 'single' : 'multi'"
    :selected="defaultCodes"
    :query="AdminAPI.getUserList"
    :table-props="{
      height: '500',
    }"
    searchKey="userId"
    tag-name="userName"
    main-key="userId"
    @close="emit('close')"
    @submit="handleSubmit"
  >
    <template #cols>
      <el-table-column prop="userId" label="id" width="80" align="center" />

      <el-table-column key="userName" label="用户名称" align="center" prop="userName" />
      <el-table-column key="userPhone" label="手机号码" align="center" prop="userPhone" />
      <el-table-column
        key="systemUserName"
        label="关联渠道商"
        align="center"
        prop="systemUserName"
      />
      <el-table-column
        label="报价策略"
        align="center"
        prop="marketStrategy.strategyTypeName"
        show-overflow-tooltip
      />

      <el-table-column label="创建时间" align="center" prop="createTime" width="160">
        <template #default="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
    </template>
  </append-dialog>
</template>

<script setup name="" lang="ts">
import { ROUTE_NAME_ENUM } from "@/utils/enum";
import appendDialog from "@qiyin/components/Dialog/index.vue";
import addManage from "@/views/manage/component/index.vue";
import { usePaginationSelect } from "@qiyin/hooks";
import { AdminAPI } from "@api/index";
type PropsType = {
  /**
   * 是否打开
   */
  open: boolean;
  /**
   * 已选中的
   */
  defaultCodes?: string[];
  single?: Boolean;
};

const props = withDefaults(defineProps<PropsType>(), {
  open: false,
  defaultCodes: [],
  single: true,
});

// const { selection, defaultSelection, setDefaultSelect } = usePaginationSelect({
//   service: AdminAPI.getUserById,
//   defaultCodes: props.defaultCodes,
// });
// setDefaultSelect();

const emit = defineEmits(["close", "add"]);

function handleSubmit(state) {
  emit("add", state.selection);
}
</script>
