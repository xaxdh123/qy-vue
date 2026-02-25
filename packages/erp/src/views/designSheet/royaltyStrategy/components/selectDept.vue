<template>
  <qy-dialog
    v-bind="attrs"
    title="选择部门"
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
                      {{ element.label }}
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
                v-model="userName"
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
        row-key="id"
        border
        height="550px"
        @row-click="rowClick"
        @select="handleSelectionChange"
        @select-all="selectAll"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column label="编码" align="center" property="id" />
        <el-table-column property="label" label="名称" align="center" />
      </qy-table>
    </div>
  </qy-dialog>
</template>
<script setup>
import qyDialog from "@qiyin/components/qyDialog";
import { DesignAPI } from "@api/index";
import { ref, defineProps, defineEmits } from "vue";
import draggable from "vuedraggable";
import to from "await-to-js";
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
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
const userName = ref("");
const tableRef = ref(null);
const getList = async () => {
  loading.value = true;
  const [err, res] = await to(DesignAPI.getShopMap());
  if (!err) {
    let arr = Object.keys(res.data);

    let arr2 = arr.map((item) => {
      let obj = {
        label: res.data[item],
        id: item,
      };
      return obj;
    });
    tableData.value = JSON.parse(JSON.stringify(arr2));
    tableData2.value = JSON.parse(JSON.stringify(tableData.value));

    selection.value.forEach((item) => {
      tableData.value.forEach((item2) => {
        if (item.id === item2.id) {
          nextTick(() => {
            tableRef.value.toggleRowSelection(item2, true);
          });
        }
      });
    });
    loading.value = false;
  }
};
const init = () => {
  if (props.data) {
    selection.value = JSON.parse(JSON.stringify(props.data));
  }
  getList();
};
const handleSelectionChange = (arr, val) => {
  rowClick(val);
};
const handleCloseTag = (val) => {
  selection.value = selection.value.filter((i) => i.id != val.id);
  tableRef.value.toggleRowSelection(val, false);
};
const save = () => {
  emit("save", selection.value);
};
const handleConditionChange = () => {
  tableData.value = tableData2.value;
  tableData.value = tableData.value.filter((i) => i.label.includes(userName.value));
  tableData.value.forEach((item) => {
    selection.value.forEach((item2) => {
      if (item.id === item2.id) {
        nextTick(() => {
          tableRef.value.toggleRowSelection(item, true);
        });
      }
    });
  });
};
const rowClick = (row) => {
  let index = selection.value.findIndex((i) => i.id === row.id);
  if (index < 0) {
    selection.value.push(row);
    tableRef.value.toggleRowSelection(row, true);
  } else {
    selection.value.splice(index, 1);
    tableRef.value.toggleRowSelection(row, false);
  }
};
const selectAll = (arr) => {
  if (arr.length) {
    selection.value = [...selection.value, ...tableData.value];
    selection.value = selection.value.filter(
      (item, index, self) => index === self.findIndex((obj) => obj.id === item.id)
    );
  } else {
    tableData.value.forEach((item) => {
      selection.value = selection.value.filter((i) => i.id !== item.id);
    });
  }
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
