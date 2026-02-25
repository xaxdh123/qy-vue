<template>
  <qyDialog
    title="报价单列表"
    :model-value="props.open"
    destroy-on-close
    draggable
    @confirm="emit('close')"
    @cancel="emit('close')"
    :width="windowWidth > 1600 ? '1600px' : '96%'"
    align-center
    append-to-body
  >
    <div v-loading="loading||formModel().loading">
      <div class="table-controls mt-2">
        <el-form inline>
          <el-form-item>
            <el-date-picker
              v-model="dateRange"
              value-format="YYYY-MM-DD"
              type="daterange"
              range-separator="-"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
            />
          </el-form-item>
          <el-form-item>
            <el-input
              v-model="queryForm.code"
              clearable
              placeholder="报价单号"
              @keydown.enter.prevent="getQuote({ page: 1 })"
              @clear="getQuote({ page: 1 })"
            />
          </el-form-item>
          <el-form-item>
            <div class="min-w-[200px]">
              <SelectStaffByRole
                v-model="queryForm.userIdList"
                @done="getQuote({ page: 1 })"
                @change="
                  (val) => {
                    queryForm.userIdList = val;
                    getQuote({ page: 1 });
                  }
                "
              />
            </div>
          </el-form-item>
          <el-form-item>
            <el-input
              v-model="queryForm.sellingWareName"
              clearable
              placeholder="商品名称"
              @keydown.enter.prevent="getQuote({ page: 1 })"
              @clear="getQuote({ page: 1 })"
            />
          </el-form-item>
          <el-form-item>
            <el-button @click="getQuote({ page: 1 })" type="primary"> 查询 </el-button>
          </el-form-item>
         
            <el-button @click="exportExcel" style="float: right;" type="primary"> 导出Excel </el-button>
          
        </el-form>
      </div>

      <el-table
        ref="tableRef"
        v-compute.target
        v-loading="loading"
        :data="tableData"
        height="500px"
        row-key="quoteOrderNo"
        border
        style="width: 100%"
      >
        <cols />
      </el-table>

      <div class="flex justify-end">
        <Pagination
          v-show="total > 0"
          v-model:page="queryForm.page"
          v-model:limit="queryForm.pageSize"
          :total="total"
          @pagination="getQuote"
        />
      </div>
    </div>
    <qyDialog
      title="运费信息"
      :model-value="dialogOpen"
      destroy-on-close
      draggable
      @confirm="dialogOpen = false"
      @cancel="dialogOpen = false"
      :width="windowWidth > 1000 ? '1000px' : '96%'"
      align-center
      append-to-body
    >
      <el-table :data="express" border style="width: 100%">
        <el-table-column label="地址区域" prop="expressAddressName" />
        <el-table-column label="快递名称" prop="expressName" />
        <el-table-column label="物流策略" prop="expressStrategyName" />
        <el-table-column label="物流网点" prop="logisticsDotName" />
        <el-table-column label="运费(元)" prop="quoteFreight" />
      </el-table>
    </qyDialog>
  </qyDialog>
</template>
<script setup lang="jsx">
import { YYYYMMDD, amountFormatter, timeFormat } from "@qiyin/utils";
import detail from "./ownProductQuote/detail";
import detailQuoter from "./ownProductQuote/detail-quoter";
import user from "@/store/modules/user.js";
import { ProductAPI, QuoteAPI, BoxConfigAPI } from "@api/index";
import qyDialog from "@qiyin/components/qyDialog/index.vue";
import { useHeight, useCol } from "@qiyin/hooks";
import to from "await-to-js";
import { usePermission, useCreateInstance } from "@qiyin/hooks";
import { watch } from "vue";
import ProductPreview from "@qiyin/components/productPreview";
import { PARAMS_LABEL } from "@qiyin/components/productPreview/constants";
import { ElDivider, ElMessage } from "element-plus";
import CanvasView from "@qiyin/components/CanvasView";
import SelectStaffByRole from "@qiyin/components/SelectStaffByRole/index.vue";
import TypesetDetail from "./quoteForm/quoteCaches/typesetDetail.vue";
import Exrel from "@/plugins/download";
import formModel from '@/store/modules/formModel'
import useConfig from "@/hooks/useConfig";
const queryForm = reactive({
  page: 1,
  pageSize: 20,
  category: [],
  conditions: "",
  quoteOrderNo: "",
  systemOrderNo: "",
  sellingWareName: "",
  userIdList: [],
});
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
});

const { configs: c2, mapping, getConfig } = useConfig(2, false)
  getConfig()
  
const getToday = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0"); // 月份补零
  const day = String(today.getDate()).padStart(2, "0"); // 日期补零
  return `${year}-${month}-${day}`;
};
const getOneMonthAgo = () => {
  const date = new Date();
  date.setMonth(date.getMonth() - 1); // 减去一个月
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};
const { hasRole } = usePermission();
const createInstance = useCreateInstance();
const isQuoter = hasRole("quoter") || hasRole("admin");
const emit = defineEmits(["close"]);
const tableData = ref([]);
const dateRange = ref([getOneMonthAgo(), getToday()]);
const userFlag = ref(false);
const detailFlag = ref(false);
const total = ref(0);
const result = ref();
const loading = ref(false);
const dialogOpen = ref(false);
const express = ref([]);
const windowWidth = ref(window.innerWidth);
const { cols } = useCol(
  [
    { type: "setup", fixed: "left" },

    {
      prop: "quoteOrderNo",
      label: "报价单号",
      width: windowWidth.value > 1600 ? 220 : 120,
      align: "center",
      copy: true,
      fixed: "left",
    },
    {
      prop: "userName",
      label: "用户名称",
      align: "center",
    },
    {
      prop: "sellingWareCode",
      label: "商品编码",
      align: "center",
    },
    {
      prop: "sellingWareName",
      label: "商品名称",
      align: "center",
    },
    {
      prop: "sellingWareNum",
      label: "数量",
      align: "center",
    },
    {
      prop: "sellingWareWeight",
      label: "重量(千克)",
      align: "center",
      render(h, { row }) {
        return <span>{(row.sellingWareWeight / 1000).toFixed(2)}</span>;
      },
    },
    {
      prop: "quoteOrderCost",
      label: "成本金额",
      align: "center",
      formatter: (a, b, value) => amountFormatter(value / 100),
    },
    {
      prop: "priceIncludingTax",
      label: "报价单金额(含税)",
      align: "center",
      formatter: (a, b, value) => amountFormatter(value / 100),
    },
    {
      prop: "quoteOrderAmount",
      label: "报价单金额(不含税)",
      align: "center",
      formatter: (a, b, value) => amountFormatter(value / 100),
    },
    {
      prop: "quoteOrderSummary",
      label: "报价单概要",
      align: "center",
    },
    {
      label: "运费信息",
      align: "center",
      render(h, { row }) {
        return (
          <ElButton
            size="small"
            link
            type="primary"
            onClick={() => {
              chekckInfo(row.quoteOrderNo);
            }}
          >
            查看
          </ElButton>
        );
      },
    },

    {
      prop: "createTime",
      label: "创建时间",
      align: "center",
      formatter: timeFormat,
    },
    {
      prop: "setting",
      label: "操作",
      type: "menu",
      width: windowWidth.value > 1600 ? 100 : 50,
      fixed: "right",
      menus: [
        {
          label: "查看报价明细",
          function({ row }) {
            getPriceSheet(row);
          },
        },
        {
          label: '版号详情',
          async function({ row }, { setLoading }) {
            setLoading(true)
            const [err, res] = await to(
              QuoteAPI.getListByQuoteNo({
                quoteOrderNo: row.quoteOrderNo
              })
            )
            if (!err) {
              createInstance((destroy) => {
                return (
                  <qyDialog width="80vw" title="版号详情" open onCancel={() => destroy()}>
                    <TypesetDetail data={res.data} layout={false} />
                  </qyDialog>
                )
              })
            }
            setLoading(false)
          }
        },
        {
          label: "报价商品明细",
          async function({ row }, { setLoading }) {
            setLoading(true);
            const [err, res] = await to(
              QuoteAPI.getQuoteProdSnapshot({
                quoteOrderCode: row.quoteOrderNo,
              })
            );
            if (!err) {
              createInstance((destroy) => (
                <qyDialog
                  layout={false}
                  width={windowWidth.value > 1600 ? "70vw" : "96%"}
                  title={`${row.quoteOrderNo} 报价商品明细`}
                >
                  {res.data.map((snap, index) => {
                    return (
                      <div>
                        <ElDivider>{`第 ${index + 1} 款`}</ElDivider>
                        <ProductPreview
                          unit-map={mapping}
                          default-data={snap}
                          product-detail={[snap[PARAMS_LABEL.MODEL]]}
                        ></ProductPreview>
                      </div>
                    );
                  })}
                </qyDialog>
              ));
            }
            setLoading(false);
          },
        },
        // {
        //   label: '拼版详情',
        //   function({ row }) {
        //     showPingban(row)
        //   }
        // }
      ],
    },
  ],
  {
    showOverflowTooltip: true,
    id: "marketQuote",
  }
);

const { wrapper, vCompute } = useHeight({
  defaultHeight: "700px",
});
watch(
  () => dateRange.value,
  () => {
    getQuote({ page: 1 });
  }
);

async function getQuote(pagination) {
  loading.value = true;

  queryForm.page = pagination?.page || queryForm.page;
  const body = {
    ...queryForm,
    conditions: queryForm.conditions.trim(),
  };
  if (dateRange.value?.length) {
    body.startTime = dateRange.value[0];
    body.endTime = dateRange.value[1];
  } else {
    body.startTime = "";
    body.endTime = "";
  }
  const res = await QuoteAPI.getQuoteOrderPage(body);
  tableData.value = res.data.records;
  total.value = res.data.total;
  loading.value = false;
  return res;
}
const getPriceSheet = async (val) => {
  const [err, res] = await to(
    QuoteAPI.getQuoteOrderDetail({ quoteOrderCode: val.quoteOrderNo })
  );
  if (!err && res.code === 200) {
    const r = isQuoter ? res.data.quoteOrderManageDetail : res.data.quoteOrderDetail;
    createInstance((destroy) => {
      return (
        <qyDialog
          title={`${val.quoteOrderNo}-报价详情`}
          onCancel={() => destroy()}
          width="90vw"
          class="sm:!w-[100vw]"
          top="25px"
          show-fullscreen
          layout={false}
          append-to-body
          align-center
        >
          {isQuoter ? (
            <div>
              {r.firstResult.map((result, index) => {
                return (
                  <>
                    <ElDivider>
                      <div class="font-bold mb-2 text-xl text-blue-500">
                        报价结果 {index + 1}
                      </div>
                    </ElDivider>
                    <detail data={result} />
                  </>
                );
              })}
            </div>
          ) : (
            <div>
              <detailQuoter
                data={r.reduce(
                  (acc, cur) => ({
                    ...acc,
                    ...cur,
                  }),
                  {}
                )}
              />
            </div>
          )}
        </qyDialog>
      );
    });
    detailFlag.value = true;
  }
};
const init = () => {
  // let arr = user().roles.filter(
  //   (i) => i === "manageAll" || i === "quoter" || i === "admin"
  // );
  // if (arr.length) {
  //   userFlag.value = true;
  // } else {
  //   userFlag.value = false;
  //   queryForm.conditions = `${user().userId}`;
  // }

  getQuote();
};
const activeName = ref("");
async function showPingban(row) {
  const [err, res] = await to(
    QuoteAPI.getPaintList({ quoteOrderCode: row.quoteOrderNo })
  );
  let drawData = {};
  if (!err) {
    drawData = res.data;
    if (drawData.length) {
      drawData.map((item, index) => {
        item.tabsName =
          item.type +
          "拼版" +
          (index + 1) +
          (item.paperStandard ? "-" + item.paperStandard : "");
      });
    }
    activeName.value = res.data[0].id;
  }
  const { destroy } = createInstance(
    <qyDialog
      width={"100vw"}
      modelValue={true}
      show-fullscreen={false}
      title="拼版"
      onCancel={() => destroy()}
      onConfirm={async () => {
        destroy();
      }}
    >
      <el-tabs
        v-model={activeName}
        class="demo-tabs"
        tabClick={(item) => {
          console.log({ item });
          {
            /* type '拼版' index + 1   +  paperStandard ？ ('-'+   paperStandard):''    + +   */
          }
        }}
      >
        {drawData.map((item) => {
          return (
            <el-tab-pane label={item.tabsName} name={item.id} key={item.id}>
              <CanvasView drawDatas={item} />
            </el-tab-pane>
          );
        })}
      </el-tabs>
    </qyDialog>
  );
}
const chekckInfo = async (val) => {
  const res = await QuoteAPI.getOrderExpress({ quoteOrderCode: val });
  if (res.code === 200) {
    if (res.data) {
      if (res.data.quoteFreight) {
        res.data.quoteFreight = res.data.quoteFreight / 100;
      }

      express.value = [res.data];
      dialogOpen.value = true;
    } else {
      ElMessage.error("无运费信息");
    }
  }
};
const exportExcel=async()=>{
  formModel().loading=true
  const body = {
    ...queryForm,
    conditions: queryForm.conditions.trim(),
    pageSize:2147483647
  };
  if (dateRange.value?.length) {
    body.startTime = dateRange.value[0];
    body.endTime = dateRange.value[1];
  } else {
    body.startTime = "";
    body.endTime = "";
  }
    formModel().loading = true;
    const res = await Exrel.name(
      "/quote/snapshot/export", 
      body,
      "报价单列表"
    );

}
const handleResize = () => {
  windowWidth.value = window.innerWidth;
};
onMounted(() => {
  window.addEventListener("resize", handleResize);
});
onUnmounted(() => {
  window.removeEventListener("resize", handleResize);
});

// init();
</script>
