<template>
  <append-dialog
    open
    width="1200px"
    top="20px"
    title="选择属性"
    :selection="props.single ? 'single' : 'multi'"
    :selected="defaultSelection"
    :response-formatter="resFormat"
    :type-selection-props="{
      disabled: !!props.attrKeyType,
    }"
    :query-params="{
      type: props.attrKeyType ? props.attrKeyType : '',
    }"
    :category="PriceFormAPI.getAttrCategory"
    :category-formatter="['cateName', 'cateAttrCode']"
    :type="
      configs.map((i) => ({
        value: i.globalKey,
        label: i.globalValue,
      }))
    "
    :query="PriceFormAPI.getAttrPage"
    :table-props="{
      height: '500',
      rowClassName: tableRowClassName,
      highlightCurrentRow: props.single,
      selectable: props.selectable,
    }"
    tag-name="attrName"
    main-key="attrCode"
    @close="emit('close')"
    @submit="handleSubmit"
  >
    <template #cols>
      <el-table-column prop="attrCode" label="编码" width="120" show-overflow-tooltip />

      <el-table-column prop="attrName" label="名称" width="180" show-overflow-tooltip />
      <el-table-column prop="attrIsMulti" label="选择" width="80" show-overflow-tooltip>
        <template #default="{ row }">
          <div>
            {{ row.attrIsMulti < 1 ? "单选" : "多选" }}
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="attrKeyType" label="类型" width="140" show-overflow-tooltip>
        <template #default="{ row }">
          <div>
            {{ getTypeName(row.attrKeyType) }}
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="basicAttributeLimitList" label="内容列表">
        <template #default="{ row }">
          <div v-if="!props.spu">
            <el-tag
              v-for="i in row.basicAttributeLimitList"
              :key="i.attrLimitDevelopValue"
              style="margin-right: 6px; margin-bottom: 4px"
            >
              {{ i.attrLimitDisplayValue }}
            </el-tag>
          </div>
          <div v-else class="py-4">
            <el-popover
              v-for="spu in row.spuDetail.saleFinishedProductAttrValues"
              :key="spu.originMaterialSpuCode"
              placement="top"
              title="已选择SKU"
              class="mr-2"
              trigger="hover"
              popper-class="material-popper"
            >
              <div>
                <el-tag
                  v-for="i in spu.selectSkus"
                  :key="i.originMaterialSkuCode"
                  size="large"
                  style="margin: 0 4px 2px 0"
                >
                  {{ i.materialSkuName }}[{{ i.originMaterialSkuCode }}]
                </el-tag>
              </div>
              <template #reference>
                <el-badge
                  class="mr-4"
                  :value="`${spu.selectSkus.length}/${spu.allSkus.length}`"
                >
                  <el-tag size="large" class="mb-2 mr-4">
                    {{ spu.materialSpuName }}
                  </el-tag>
                </el-badge>
              </template>
            </el-popover>
          </div>
        </template>
      </el-table-column>
    </template>
  </append-dialog>
</template>

<script setup name="" lang="ts">
import { PriceFormAPI } from "@/api/__generated__/index";

import { usePaginationSelect, useCol } from "@qiyin/hooks";

import appendDialog from "@qiyin/components/Dialog/index.vue";

import { ref } from "vue";
// interface

type PropsType = {
  /**
   * 是否打开
   */
  open: boolean;
  /**
   * 限定属性类型
   */
  attrKeyType?: string;
  /**
   * 标题
   */
  title?: string;
  /**
   * 已选中的
   */
  defaultCodes?: string[];
  /**
   * 判断是不是必选工艺
   */
  single?: boolean;
  /**
   * 不可选的属性列
   */
  selectable?: () => boolean;
  /**
   * 是否是选择材质属性
   */
  spu?: boolean;
};

const props = withDefaults(defineProps<PropsType>(), {
  open: false,
  attrKeyType: "",
  title: "来源表单-属性",
  defaultCodes: () => [],
  single: false,
  selectable: () => true,
  spu: false,
});
const tableRef: any = ref(null);
const addAttributeRef = ref(false);
const configs = ref([]);
// 防止spu有完全相同的sku导致接口请求提示重复
const spuCaches = ref<Map<any, any>>(new Map());

const { selection, defaultSelection, setDefaultSelect } = usePaginationSelect({
  tableRef,
  service: PriceFormAPI.getDetails,
  defaultCodes: props.defaultCodes,
});

async function init() {
  const res = await PriceFormAPI.getAttrConfig({ num: 1 });
  configs.value = res.data;
  // getConfig(1);
  await setDefaultSelect();
}
const getTypeName = (val) => {
  let arr = configs.value.filter((i) => i.globalKey === val);
  if (arr.length) {
    return arr[0].globalValue;
  } else {
    return "";
  }
};
async function resFormat(res) {
  if (props.attrKeyType !== "GC-FROM-MK") return res;
  // const tmp = []
  for (const item of res.data.records) {
    // const codes = item.basicAttributeLimitList.map(
    //   (j) => j.attrLimitDevelopValue
    // )
    // const codesStr = codes.join(',')
    // let data
    // if (spuCaches.value.has(codesStr)) {
    //   data = spuCaches.value.get(codesStr)
    // } else {
    //   const res = await MaterialAPI.getSpuBySku(codes)
    //   data = res.data
    //   spuCaches.value.set(codesStr, data)
    // }

    item.spuDetail = {
      productAttrCode: item.attrCode,
      productAttrName: item.attrName,
      productAttrType: item.attrKeyType,
      productAttrDefault: item.attrValueDefault,
      saleFinishedProductAttrValues: item.spuVoList,
    };
  }

  return res;
}

init();

// 不可选工艺样式
const tableRowClassName = ({ row }: any) => {
  if (
    (row.attrKeyType === "GC-FROM-CRAF" || row.attrKeyType === "GC-FROM-MK") &&
    props.single
  ) {
    return "success-row";
  }
  if (
    (row.attrKeyType === "GC-FROM-CRAF" || row.attrKeyType === "GC-FROM-MK") &&
    props.selectable.length
  ) {
    return "success-row";
  }
  return "";
};

const emit = defineEmits(["close", "add-attribute"]);

function handleSubmit(state) {
  emit("add-attribute", state.selection);
}
</script>
