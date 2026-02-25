<template>
  <qy-dialog
    v-bind="attrs"
    title="选择接收者"
    :model-value="props.open"
    destroy-on-close
    draggable
    @opened="init"
    @confirm="save"
    @cancel="emit('close')"
    width="1200px"
    align-center
    append-to-body
  >
    <div>
      <div class="flex justify-between mb-5">
        <div class="w-[90%] selected-attrs">
          <span class="whitespace-nowrap">已选项</span>
          <div v-if="selection.length">
            <el-tooltip content="拖拽选择调整顺序" placement="right" effect="light">
              <div>
                <draggable
                  v-model="selection"
                  item-key="userCode"
                  class="cursor-move"
                  @start="state.drag = true"
                  @end="state.drag = false"
                >
                  <template #item="{ element }">
                    <el-tag
                      closable
                      class="mb-0.5"
                      style="margin-right: 6px"
                      @close="handleCloseTag(element)"
                    >
                      {{ element.nickName }}
                    </el-tag>
                  </template>
                </draggable>
              </div>
            </el-tooltip>
          </div>
          <div v-else>
            <el-tag type="info"> 无 </el-tag>
          </div>
        </div>
      </div>
      <el-form inline>
        <div class="flex justify-between">
          <div>
            <el-form-item label="搜索">
              <el-input
                v-model="nickName"
                clearable
                style="width: 200px"
                @keydown.enter.prevent="handleConditionChange"
              />
            </el-form-item>
            <el-form-item
              ><el-button type="primary" @click="handleConditionChange"
                >查询</el-button
              ></el-form-item
            >
          </div>
        </div>
      </el-form>
      <qy-table
        ref="tableRef"
        :data="tableData"
        v-loading="loading"
        row-key="userId"
        border
        height="550px"
        highlight-current-row
        @row-click="handleCurrentChange"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" v-if="!props.single" />
        <el-table-column label="编码" align="center" property="userId" />
        <el-table-column property="nickName" label="名称" align="center" />
      </qy-table>
    </div>
  </qy-dialog>
</template>
<script setup>
import qyDialog from "@qiyin/components/qyDialog";
import { RequestAPI } from "@api/index";
import { ref, defineProps, defineEmits } from "vue";
import draggable from "vuedraggable";
import to from "await-to-js";
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },

  single: {
    type: Boolean,
    default: true,
  },
  data: {
    type: Array,
    default: null,
  },
});
const emit = defineEmits();
const tableData = ref([]);
const tableData2 = ref([]);
const loading = ref(false);
const selection = ref([]);
const nickName = ref("");
const tableRef = ref();
const getList = async () => {
  loading.value = true;
  const [err, res] = await to(RequestAPI.getRoleUser({ roleId: 118 }));
  if (!err) {
    tableData.value = res.rows;

    tableData2.value = res.rows;
    loading.value = false;
  }
};
const handleCurrentChange = (val) => {
  if (props.single) {
    selection.value[0] = val;
  } else {
    let index = selection.value.findIndex((i) => i.userId === val.userId);
    if (index != -1) {
      selection.value.splice(index, 1);
      tableRef.value.toggleRowSelection(val, false);
    } else {
      selection.value.push(val);
      tableRef.value.toggleRowSelection(val, true);
    }
  }
};
const handleCloseTag = (val) => {
  if (props.single) {
    selection.value = [];
    tableRef.value.setCurrentRow();
  } else {
    selection.value = selection.value.filter((i) => i.userId !== val.userId);
    tableRef.value.toggleRowSelection(val, false);
  }
};
const save = () => {
  emit("save", selection.value);
};
const handleConditionChange = () => {
  tableData.value = tableData2.value;
  tableData.value = tableData.value.filter((i) => i.nickName.includes(nickName.value));
};
const handleSelectionChange = (val) => {
  selection.value = val;
};
const init = async () => {
  await getList();
  nextTick(() => {
    if (props.data) {
      selection.value = JSON.parse(JSON.stringify(props.data));
      if (props.single) {
        tableData.value.forEach((item) => {
          if (item.userId == selection.value[0].userId) {
            tableRef.value.setCurrentRow(item);
          }
        });
      } else {
        selection.value.forEach((item) => {
          let index = tableData.value.findIndex((i) => i.userId == item.userId);
          if (index != -1) {
            tableRef.value.toggleRowSelection(tableData.value[index], true);
          }
        });
      }
    }
  });
};
</script>
<style lang="scss" scoped>
.selected-attrs {
  display: flex;
  span {
    font-weight: bold;
  }
  div {
    margin-left: 3px;
  }
}
</style>
