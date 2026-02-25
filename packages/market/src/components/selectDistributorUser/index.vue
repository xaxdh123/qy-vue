<template>
  <append-dialog
    append
    :open="props.open"
    width="1200px"
    top="20px"
    title="选择用户"
    :selection="props.single ? 'single' : 'multi'"
    :selected="defaultCodes"
    :query="RequestAPI.getUserList"
    :table-props="{
      height: '500',
    }"
    tag-name="userName"
    main-key="userId"
    :responseFormatter="changeData"
    @close="emit('close')"
    @submit="handleSubmit"
    :append="false"
  >
    <template #cols>
      <el-table-column prop="userId" label="id" align="center" />

      <el-table-column key="userName" label="用户名称" align="center" prop="userName" />
      <el-table-column key="userName" label="用户昵称" align="center" prop="nickName" />
    </template>
  </append-dialog>
</template>

<script setup name="" lang="ts">
import { ROUTE_NAME_ENUM } from "@/utils/enum";
import appendDialog from "@qiyin/components/Dialog/index.vue";
import addManage from "@/views/manage/component/index.vue";
import { usePaginationSelect } from "@qiyin/hooks";
import { RequestAPI } from "@api/index";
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
const changeData = (val) => {
  console.log(val);
  let obj = {
    ...val,
    data: {
      total: val.total,
      records: val.rows,
    },
  };
  return obj;
};
</script>
