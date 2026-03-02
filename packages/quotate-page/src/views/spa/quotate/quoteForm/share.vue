<template>
  <el-button size="small" type="primary" text class="!ml-0 sm:!hidden" @click="handleShare"
    >分享</el-button
  >
</template>
<script setup lang="jsx">
import { useCreateInstance } from "@qiyin/hooks";
import qyDialog from "@qiyin/components/qyDialog";
import shareList from "./shareList.vue";
import { useRoute } from "vue-router";
import { QuoteAPI } from "@/api/__generated__";
import { ElMessage, ElMessageBox } from "element-plus";
import usePopperMessage from "@qiyin/hooks/usePopperMessage";
import { cloneDeep } from "lodash-es";
import ShareAPI from "@/api/quotation/ShareAPI";
import to from "await-to-js";
import { copy } from "@qiyin/utils";
import { PARAMS_LABEL } from "@qiyin/components/productPreview/constants";
import { pakoEncode, pakoParse } from "@qiyin/utils/string";
const props = defineProps(["quotateRes", "productRef", "ware"]);
const updatePriceDialog = ref(false);

const createInstance = useCreateInstance();
const msg = usePopperMessage();
const route = useRoute();

function handleShare() {
  const price = ref("");
  const loading = ref(false);
  const { destroy } = createInstance(
    <qyDialog
      confirm-props={computed(() => ({
        loading: loading.value,
      }))}
      width="500px"
      align-center
      title="分享提示"
      model-value={true}
    >
      {{
        default() {
          return (
            <div>
              <div class="mb-2">是否修改价格？</div>
              <ElInput v-model={price.value}></ElInput>
            </div>
          );
        },
        footer() {
          return (
            <div class="space-y-3">
              <div class="flex justify-end">
                <ElButton type="primary" link onClick={() => getShareHistory()}>
                  分享记录
                </ElButton>
                <ElButton
                  loading={loading.value}
                  onClick={async () => {
                    loading.value = true;
                    await updatePrice();
                    loading.value = false;
                    destroy();
                  }}
                >
                  不修改
                </ElButton>
                <ElButton
                  loading={loading.value}
                  type="primary"
                  onClick={async () => {
                    loading.value = true;
                    await updatePrice(price.value);
                    loading.value = false;
                    destroy();
                  }}
                >
                  修改
                </ElButton>
              </div>
            </div>
          );
        },
      }}
    </qyDialog>
  );
}

async function updatePrice(price) {
  const { quotateRes, ware } = props;
  if (!quotateRes) {
    updatePriceDialog.value = false;
    return ElMessage.error("请先报价后再分享商品");
  }
  const form = cloneDeep(
    props.productRef.getRealForm({ removeProperty: [PARAMS_LABEL.PARENT] })
  );

  const defaultParams = {
    isFixPrice: 0,
    sellingWareCode: ware.sellingWareCode,
    sellingWareName: ware.sellingWareName,
    sellingWareNum: quotateRes.priceNum,
    sellingWareWeight: +quotateRes.weight,
    quoteOrderSummary: quotateRes.priceDetail,
    quoteOrderDetail: "",
    quoteUnfixPrice: quotateRes.totalPrice * 100,
    quoteOrderAmount: quotateRes.totalPrice * 100,
    quoteOrderNo: quotateRes.quoteSnapshotCode,
    snapWare: JSON.stringify(ware),
  };
  function replacePrice(originalStr, newPrice) {
    return originalStr.replace(/总价：\d+\.?\d*/g, `总价：${newPrice}`);
  }
  if (price) {
    defaultParams.quoteOrderAmount = Math.round(price * 100);
    defaultParams.isFixPrice = 1;
    defaultParams.quoteOrderSummary = replacePrice(
      defaultParams.quoteOrderSummary,
      price
    );
    //   defaultParams.quoteOrderSummary = defaultParams.quoteOrderSummary.replace(
    //     /(.*总价：)(\d+)/,
    //     (match, g1, g2) => {
    //       console.log(match, g1, g2, price, 3233);
    //       return g1 + price;
    //     }
    //   );
  }
  let err, res;
  [err, res] = await to(
    QuoteAPI.getProductQuoteInfo({
      cacheKey: quotateRes.priceDetail,
    })
  );
  if (err) {
    return;
  }
  const quoteOrderDetail = JSON.stringify(res.data);
  defaultParams.quoteOrderDetail = quoteOrderDetail;
  [err, res] = await to(
    ShareAPI.addShare({
      data: pakoEncode(JSON.stringify(defaultParams)),
    })
  );
  if (!err) {
    updatePriceDialog.value = false;
    ElMessageBox({
      title: "分享成功",
      message: (
        <div class="space-y-4 text-center">
          <div>分享链接生成成功，将以下链接分享给客户：</div>
          <div
            class="cursor-pointer text-primary border border-solid border-blue-400 rounded p-2 text-center"
            onClick={(e) => {
              copy(res.data.shareUrl);
              msg(
                {
                  x: e.clientX - 27,
                  y: e.clientY - 10,
                },
                "复制成功"
              );
            }}
          >
            {res.data.shareUrl}
          </div>
          <div
            class="cursor-pointer text-primary border border-solid border-blue-400 rounded p-2 text-center"
            onClick={(e) => {
              copy(res.data.openLink);
              msg(
                {
                  x: e.clientX - 27,
                  y: e.clientY - 10,
                },
                "复制成功"
              );
            }}
          >
            {res.data.openLink}
          </div>
          <div class="text-sm font-bold">点击链接将自动复制地址至剪切板</div>
          <img src={res.data.imageCode} class="w-[200px] h-[200px]" />
        </div>
      ),
    });
  }
}

function getShareHistory() {
  const { destroy } = createInstance(
    <shareList open code={route.query.code} onClose={() => destroy()} />
  );
}
</script>
