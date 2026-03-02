<template>
  <div class="w-full h-full" v-loading="loading">
    <div class="title">
      <router-link
        to="/priceParameter/priceParameter/productParameterList"
        class="hover:text-blue-500 transition-colors ml-2 flex items-center"
      >
        <el-icon :size="24">
          <Back />
        </el-icon>
        <h2 class="ml-2">产品报价</h2></router-link
      >
    </div>
    <div class="flex justify-end h-full">
      <file api="/quote/importProductInfo" :isShowTip="false" @sendData="getSize"></file>
    </div>
    <div class="mt-2 overflow-y-scroll h-80">
      <div>
        <product-detail
          :ware="ware"
          ref="productRef"
          @product-cache="quotate"
          @clear-cache="handleClearCache"
        />
      </div>
    </div>
    <div class="flex justify-end mt-5">
      <el-button type="primary" @click="quotateList">产品报价</el-button
      ><el-button type="primary" @click="exportExcel">导出结果</el-button>
    </div>
    <el-table :data="tableData" style="width: 100%" class="mt-5" border height="260px">
      <el-table-column prop="sizeInfo" label="规格" align="center" />
      <el-table-column prop="quantity" label="数量" align="center" />
      <el-table-column prop="model" label="款数" align="center" />
      <el-table-column prop="totalPrice" label="价格" align="center" />
      <el-table-column prop="priceDetail" label="报价明细" align="center" />
    </el-table>
  </div>
</template>
<script setup>
import productDetail from "./components/productDetail.vue";
import { ProductAPI, QuoteAPI } from "@/api/__generated__/index.ts";
import { useRoute } from "vue-router";
import { cloneDeep } from "lodash-es";
import { ref } from "vue";
import to from "await-to-js";
import file from "@/components/FileUpload";
import { ElMessage, ElMessageBox } from "element-plus";
import Exrel from "@/plugins/download";
const loading = ref(false);
const ware = ref();
const route = useRoute();
const productRef = ref(null);
const quotateRes = ref();
const productCaches = ref([]);
const size = ref([]);
const tableData = ref([]);
const getProductData = async () => {
  loading.value = true;
  const res = await ProductAPI.getProductDetails({
    code: route.query.code,
  });

  ware.value = {
    productDetailsVo: res.data,
  };
  loading.value = false;
};

async function quotate() {
  const [form] = cloneDeep(productRef.value.getForm());
  const quotes = [...productCaches.value, form].filter((i) => i.show !== false);
  loading.value = true;
  const [err, res] = await to(QuoteAPI.productQuotes(quotes));
  if (!err) {
    ElMessage.success("商品报价成功");
    quotateRes.value = res.data;
    productCaches.value.push({ ...form, show: true });
  }
  loading.value = false;
}
function handleClearCache() {
  if (tableData.value.length) {
    tableData.value = [];
    ElMessage.warning("更改材质或工艺，清空已报产品结果");
  }
}
const getSize = async (val) => {
  ElMessage.success("上传文件成功");
  size.value = val;
};

const quotateList = async () => {
  if (size.value.length == 0) return ElMessage.error("请先导入Excel文件");
  loading.value = true;

  try {
    const [form] = cloneDeep(productRef.value.getForm());
    const quotes = [...productCaches.value, form].filter((i) => i.show !== false);

    let obj = {
      quoteInfoDTOList: size.value,
      product: quotes[0],
    };
    const res = await QuoteAPI.quoteProductDiff(obj);
    if (res.code == 200) {
      let arr = size.value.map((item, index) => {
        let obj2 = {
          ...item,
          totalPrice: res.data[index].resultVO.totalPrice,
          priceDetail: res.data[index].resultVO.priceDetail,
          sequence: res.data[index].sequence,
        };
        return obj2;
      });

      tableData.value = arr;
      ElMessage.success("报价成功");
    }

    loading.value = false;
  } catch (err) {
    loading.value = false;
  }
};
const exportExcel = () => {
  if (tableData.value.length == 0) return ElMessage.error("暂无可导出的结果");

  Exrel.name(
    "/quote/productExport",
    tableData.value,
    ware.value.productDetailsVo.finishedProductName
  );
};
getProductData();
</script>
