<template>
  <div>
    <el-table
      :default-expand-all="props.defaultExpandAll || !props.widget"
      border
      :data="productData"
      row-class-name="!bg-indigo-50"
    >
      <el-table-column type="expand">
        <template v-slot="{ row }">
          <div class="space-y-1 px-6 bg-gray-50">
            <material :materials="row.materialResultList" />
            <craft :crafts="row.craftResultList" />
            <item
              v-if="row.childWidgetList.length"
              :product="row.childWidgetList"
              widget
            />
          </div>
        </template>
      </el-table-column>
      <productCols />
    </el-table>
    <pb-component v-if="pb" :open="!!pb" :widget-header="pb" @close="pb = null" />
    <modeTypeV1
      v-if="sizeDetailRow"
      :open="!!sizeDetailRow"
      :widget-header="sizeDetailRow.widgetHeaderVO"
      @close="sizeDetailRow = null"
    />
    <mode-type
      v-if="widgetCombList"
      :open="!!widgetCombList"
      :data="widgetCombList"
      @close="widgetCombList = null"
    />
  </div>
</template>

<script setup lang="jsx" name="item">
import { useCol, useCreateInstance } from "@qiyin/hooks";
import { ElButton, ElMessage, ElTable } from "element-plus";
import detail from "./index";
import material from "./material";
import craft from "./craft";
import pbComponent from "./pb/pbV2";
import modeType from "./modeType/v2";
import modeTypeV1 from "./modeType/index";
// import { QuoteAPI } from '@api/index'
import to from "await-to-js";
import qyDialog from "@qiyin/components/qyDialog";
import { createVNode, getCurrentInstance } from "vue";

const props = defineProps({
  product: {
    type: Object,
    default: () => [],
  },
  widget: {
    type: Boolean,
    default: false,
  },
  defaultExpandAll: {
    type: Boolean,
    default: false,
  },
});

const combCacheKey = props.product.combCacheKey;

const createInstance = useCreateInstance();
const instance = getCurrentInstance();
const pb = ref(null);
const moreWidgetList = ref(null);
const leftWidgetBtnLoading = ref(false);
const combWidgetBtnLoading = ref(false);
const moreWidgetBtnLoading = ref(false);
const modeTypeLoading = ref(false);
const widgetCombList = ref();
const combWidgetList = ref();
const sizeDetailRow = ref();

const isQuoter = inject("isQuoter");

const attrs = computed(() => {
  if (!props.product?.length) return [];
  console.log(props.product);
  return props.product[0].widgetHeaderVO.intermediateBoxList.map((attr) => ({
    label: attr.basicAttrName,
    prop: "attr." + attr.basicAttrCode,
  }));
});

const productData = computed(() => {
  const ret = [];
  for (const item of props.product) {
    const tmp = { ...item, attr: {} };
    for (const attr of item.widgetHeaderVO.intermediateBoxList) {
      tmp.attr[attr.basicAttrCode] = attr.basicAttrValue;
    }
    ret.push(tmp);
  }
  return ret;
});

// async function viewModeType(combCacheKey) {
//   modeTypeLoading.value = true
//   const [err, res] = await to(
//     QuoteAPI.getWidgetCombInfo({
//       cacheKey: combCacheKey
//     })
//   )
//   if (!err) {
//     widgetCombList.value = res.data
//     const { destroy } = createInstance(
//       <mode-type
//         v-if="widgetCombList"
//         open
//         data={res.data}
//         onClose={() => destroy()}
//       />
//     )
//   }
//   modeTypeLoading.value = false
// }

// async function leftWidgets(leftWidgetCacheKey) {
//   leftWidgetBtnLoading.value = true
//   const [err, res] = await to(
//     QuoteAPI.getWidgetMoreList({
//       cacheKey: leftWidgetCacheKey
//     })
//   )
//   leftWidgetBtnLoading.value = false
//   if (err) {
//     return
//   }
//   const { destroy } = createInstance(
//     <qyDialog
//       title="剩余部件列表"
//       model-value={true}
//       onClose={() => destroy()}
//       width="95vw"
//       layout={false}
//       top="25px"
//     >
//       <div class="mb-2">
//         {createVNode(instance.vnode, {
//           product: res.data
//         })}
//       </div>
//     </qyDialog>
//   )
// }

// async function combWidgets(combWidgetCacheKey) {
//   combWidgetBtnLoading.value = true
//   const [err, res] = await to(
//     QuoteAPI.getWidgetMoreList({
//       cacheKey: combWidgetCacheKey
//     })
//   )
//   if (!err) {
//     const { destroy } = createInstance(
//       <qyDialog
//         title="合拼部件列表"
//         model-value={true}
//         layout={false}
//         onClose={() => destroy()}
//         width="95vw"
//         top="25px"
//       >
//         <div class="mb-2">
//           {createVNode(instance.vnode, {
//             product: res.data
//           })}
//         </div>
//       </qyDialog>
//     )
//   }

//   combWidgetBtnLoading.value = false
// }

// async function treeResult(moreWidgetCacheKey, title) {
//   moreWidgetBtnLoading.value = true
//   const [err, res] = await to(
//     QuoteAPI.getWidgetMoreList({
//       cacheKey: moreWidgetCacheKey
//     })
//   )
//   if (!err) {
//     const { destroy } = createInstance(
//       <qyDialog
//         title={title}
//         model-value={true}
//         showFullscreen
//         onClose={() => destroy()}
//         layout={false}
//         width="95vw"
//         top="25px"
//       >
//         <div class="mb-2">
//           {res.data.map((data) => {
//             return (
//               <div class="mb-2">
//                 <detail data={data}></detail>
//               </div>
//             )
//           })}
//         </div>
//       </qyDialog>
//     )
//   }
//   moreWidgetBtnLoading.value = false
// }

// async function moreWidgets(moreWidgetCacheKey, title) {
//   moreWidgetBtnLoading.value = true
//   const [err, res] = await to(
//     QuoteAPI.getWidgetMoreList({
//       cacheKey: moreWidgetCacheKey
//     })
//   )
//   if (!err) {
//     const { destroy } = createInstance(
//       <qyDialog
//         title={title}
//         model-value={true}
//         showFullscreen
//         onClose={() => destroy()}
//         layout={false}
//         width="95vw"
//         top="25px"
//       >
//         <div class="mb-2">
//           {createVNode(instance.vnode, {
//             product: res.data
//           })}
//         </div>
//       </qyDialog>
//     )
//   }
//   moreWidgetBtnLoading.value = false
// }

function viewSizeDetail(row) {
  sizeDetailRow.value = row;
}

const { cols: productCols } = useCol(
  [
    {
      type: "setup",
    },
    {
      label: props.widget ? "部件" : "产品",
      prop: "widgetHeaderVO.widgetName",
      width: 150,
    },
    {
      label: "组合部件",
      prop: "widgetHeaderVO.widgetGroups",
      width: 100,
      render(h, { row }) {
        return row.combWidgetCacheKey ? (
          <ElButton
            text
            type="primary"
            link
            loading={combWidgetBtnLoading.value}
            onClick={() => {
              combWidgets(row.combWidgetCacheKey);
            }}
          >
            查看
          </ElButton>
        ) : (
          "无"
        );
      },
    },
    {
      label: "尺寸详情",
      prop: "widgetHeaderVO.modeType",
      render: (h, { row }) => {
        return row.widgetHeaderVO.modeExpansionVOList?.length ? (
          <ElButton text type="primary" link onClick={() => viewSizeDetail(row)}>
            查看
          </ElButton>
        ) : (
          "无"
        );
      },
    },
    {
      label: "拼版方式",
      render: (h, { row }) => {
        return row.combCacheKey ? (
          <ElButton
            loading={modeTypeLoading.value}
            text
            type="primary"
            link
            onClick={() => viewModeType(row.combCacheKey)}
          >
            查看
          </ElButton>
        ) : (
          "无"
        );
      },
    },
    {
      label: "展开尺寸",
      prop: "widgetHeaderVO.sizeExpansionResult",
      formatter: (r, c, v) => {
        return v ?? "无";
      },
      width: 200,
    },
    {
      label: "剩余部件",
      prop: "leftWidgetList",
      render(h, { row }) {
        return row.leftWidgetCacheKey ? (
          <ElButton
            text
            type="primary"
            link
            loading={leftWidgetBtnLoading.value}
            onClick={() => {
              leftWidgets(row.leftWidgetCacheKey);
            }}
          >
            查看
          </ElButton>
        ) : (
          "无"
        );
      },
    },
    ...attrs.value,
    {
      label: "拼版指导",
      prop: "widgetHeaderVO.displayBoxList",
      render(h, { row }) {
        return (
          <ElButton
            type="primary"
            link
            onClick={() => (pb.value = row.widgetHeaderVO)}
            disabled={!row.widgetHeaderVO.resultPaintUrl}
          >
            查看
          </ElButton>
        );
      },
    },
    {
      label: "策略",
      prop: "widgetHeaderVO.strategyName",
    },
    {
      label: "当前部件价格",
      prop: "widgetHeaderVO.widgetPrice",
      fixed: "right",
    },
    {
      label: "合版总价",
      prop: "widgetHeaderVO.combWidgetPrice",
      fixed: "right",
    },
    {
      label: "总价",
      prop: "widgetHeaderVO.totalPrice",
      fixed: "right",
    },
    {
      label: "结果价",
      prop: "widgetHeaderVO.resultPrice",
      fixed: "right",
    },
    {
      label: "其他策略树",
      prop: "widgetHeaderVO.treeResultCacheKey",
      render(h, { row }) {
        return (
          <ElButton
            text
            type="primary"
            disabled={!row.treeResultCacheKey}
            link
            onClick={() => {
              treeResult(row.treeResultCacheKey, "策略树价格");
            }}
          >
            查看
          </ElButton>
        );
      },
    },
    {
      label: "操作",
      fixed: "right",
      width: 110,
      render(h, { row }) {
        return row.moreWidgetCacheKey ? (
          <ElButton
            text
            type="primary"
            link
            loading={moreWidgetBtnLoading.value}
            onClick={() => {
              moreWidgets(row.moreWidgetCacheKey, "更多部件列表");
            }}
          >
            查看更多
          </ElButton>
        ) : (
          "无"
        );
      },
    },
  ],
  { id: "QuoteDetailItemTable" }
);
</script>
