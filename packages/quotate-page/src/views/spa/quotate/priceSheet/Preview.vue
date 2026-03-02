<template>
  <qy-dialog
    :model-value="props.open"
    destroy-on-close
    draggable
    :layout="false"
    @opened="init"
    @closed="emit('close')"
    width="1500px"
    align-center
    append-to-body
    ref="dialog"
  >
    <div v-loading="loading">
      <div :class="['preview pt-5', flag ? 'text-[20px]' : 'text-sm']">
        <h2 :class="['flex justify-center', flag ? 'text-[30px]' : 'text-2xl']">
          {{ dept.deptName }}报价函
        </h2>
        <div
          :class="[
            'flex justify-between my-4  pb-2 items-center',
            flag ? 'text-[22px]' : 'text-base',
          ]"
          style="border-bottom: 1px solid #000"
        >
          <div class="pl-5 w-2/3">
            {{ dept.email }}
          </div>
          <div class="pr-5">{{ date }}</div>
        </div>
        <div class="px-4">
          <div class="mb-5">
            <div>致:</div>
            <div>尊敬的客户:</div>
            <div class="pl-8">
              亲，您好，按照您的要求，我们共同制定的定制方案，我们为您提供定制方案的报价
              如下:
            </div>
          </div>
          <el-table
            ref="multipleTableRef"
            :data="tableData"
            style="width: 100%"
            border
            :cell-style="{ fontSize: flag ? '20px' : '14px' }"
            :header-cell-style="{
              fontSize: flag ? '20px' : '14px',
              fontWeight: '400',
            }"
          >
            <el-table-column label="商品名称" property="prod_name" />
            <el-table-column property="spec" label="规格" />
            <el-table-column property="priceNum" label="数量" width="80px" />
            <el-table-column property="mate" label="材质" />
            <el-table-column property="craft" label="工艺" />
            <el-table-column property="unitPrice" label="不含税单价/（元/个）" />
            <el-table-column property="unitPriceTax" label="含税单价/（元/个）" />
            <el-table-column
              property="totalPrice"
              label="不含税价格（元）"
              width="190px"
            />
            <el-table-column
              property="totalPriceTax"
              label="含税价格（元）"
              width="190px"
            />
          </el-table>
        </div>

        <div class="flex justify-end mt-5">
          <div class="min-w-[190px]">合计：{{ total }}</div>
          <div class="min-w-[190px]">合计：{{ total2 }}</div>
        </div>
        <div class="my-4 flex justify-end pr-5 pb-2">*以上报价 均不含运费</div>
        <div class="pl-5 pb-5">
          <div v-for="item in tipsList">{{ item }}</div>
        </div>
      </div>

      <div class="flex justify-center mt-10">
        <el-button @click="saveAsImg" class="w-[200px]" type="primary">下载</el-button>
        <el-button @click="printAsImg" class="w-[200px]" type="primary">打印</el-button>
      </div>
    </div>
  </qy-dialog>
</template>
<script setup>
import { defineProps, defineEmits } from "vue";

import html2canvas from "html2canvas";
import printJs from "print-js";
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  data: {
    type: Array,
    default: [],
  },
  dept: {
    type: Object,
    default: {},
  },
  tips: {
    type: String,
    default: "",
  },
});
const tableData = ref([]);
const date = ref("");
const dialog = ref(null);
const total = ref(0);
const total2 = ref(0);
const emit = defineEmits(["close"]);
const tipsList = ref([]);
const flag = ref(false);
const loading = ref(false);
const dept = ref({
  deptName: "",
  email: "",
});
const init = () => {
  tipsList.value = props.tips.split("\n");

  dept.value = props.dept;
  tableData.value = props.data;
  tableData.value.map((item) => {
    total.value += Number(item.totalPrice);
    total2.value += Number(item.totalPriceTax);
  });
  total2.value = total2.value.toFixed(2);
  total.value = total.value.toFixed(2);
  var today = new Date();
  var year = today.getFullYear();
  var month = today.getMonth() + 1; //月份从0开始，所以要加1
  var day = today.getDate();
  date.value = `${year}-${month}-${day}`;
};
function saveAsImg() {
  html2canvas(document.querySelector(".preview")).then(function (canvas) {
    var link = document.createElement("a");
    link.download = "screenshot.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  });
}
async function printAsImg() {
  flag.value = true;
  await setTimeout(() => {
    html2canvas(document.querySelector(".preview")).then(function (canvas) {
      let dataURL = canvas.toDataURL("image/png");

      printJs({
        printable: dataURL,
        style: "@page {size: A4; margin: 0.3cm;};",
        type: "image",
      });
    });
    flag.value = false;
  }, 200);
}
</script>
<style>
.el-textarea__inner {
  height: 100%;
}
</style>
