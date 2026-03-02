<template>
  <append-dialog
    append
    :open="props.open"
    width="1200px"
    top="20px"
    title="选择物流策略"
    :selected="props.defaultCodes"
    :category="LogisticsAPI.getStrategyCategory"
    :category-formatter="['cateName', 'cateCostCode']"
    :query="LogisticsAPI.getStrategyList"
    :table-props="{
      height: '530',
    }"
    tag-name="costStrategyName"
    main-key="costStrategyCode"
    :selection="props.selection"
    @close="emit('close')"
    @submit="handleSubmit"
  >
    <template #cols>
      <el-table-column prop="costStrategyCode" label="编码" show-overflow-tooltip>
        <template #default="{ row }">
          <router-link
            class="text-blue-600 underline"
            :to="getCodePath(row.costStrategyCode, true)"
          >
            {{ row.costStrategyCode }}
          </router-link>
        </template>
      </el-table-column>
      <el-table-column prop="costStrategyName" label="名称" show-overflow-tooltip />
      <el-table-column prop="attrIsMulti" label="选择" show-overflow-tooltip>
        <template #default="{ row }">
          <div>
            {{ row.attrIsMulti < 1 ? "单选" : "多选" }}
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="sortNo" label="排序" show-overflow-tooltip />
      <el-table-column prop="curStatus" label="状态" show-overflow-tooltip>
        <template #default="{ row }">
          <div :class="row.curStatus === 0 ? '' : 'text-red-500'">
            {{ row.curStatus === 0 ? "启用" : "禁用" }}
          </div>
        </template>
      </el-table-column>
    </template>
    <template #dialog="{ state, form, getData }">
      <el-dialog
        :model-value="state.dialogOpen"
        width="1400px"
        draggable
        destroy-on-close
        append-to-body
        top="20px"
        @close="state.dialogOpen = false"
      >
        <add-process
          ref="addAttributeRef"
          show-submit
          @on-submit="
            () => {
              state.dialogOpen = false;
              getData();
            }
          "
        />
      </el-dialog>
    </template>
  </append-dialog>
</template>

<script setup lang="ts">
import { LogisticsAPI } from "@api/index";
import { useConfig } from "@/hooks";
import { getCodePath } from "@/utils";
import appendDialog from "@qiyin/components/Dialog/index.vue";
import { KEY_TYPE_ENUM } from "@/utils/enum";
import addProcess from "@/views/process/logistics/strategy/component/index.vue";
import { ref } from "vue";
import { usePaginationSelect } from "@qiyin/hooks";

// interface

type PropsType = {
  /**
   * 是否打开
   */
  open: boolean;
  /**
   * 已选中的
   */
  defaultCodes?: string[];
  selection?: "single" | "multi" | "none";
};
const props = withDefaults(defineProps<PropsType>(), {
  open: false,
  defaultCodes: () => [],
  selection: "single",
});

// const { selection, defaultSelection, setDefaultSelect } = usePaginationSelect({
//   service: LogisticsAPI.getStrategyDetails,
//   defaultCodes: props.defaultCodes,
// });
// setDefaultSelect();

const addAttributeRef = ref(false);

const emit = defineEmits(["close", "add"]);

function handleSubmit(state) {
  emit("add", state.selection);
}
</script>
