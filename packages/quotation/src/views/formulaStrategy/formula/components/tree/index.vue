<template>
  <div>
    <!-- <el-tree :data="tableData">
      <template #default="{ node, data }">
        <div v-if="data.formulaName" class="flex">
          <div class="mr-4">结果公式名称： {{ data.formulaName }}</div>
          <div>表达式：{{ data.bds }}</div>
        </div>

        <div v-else class="">
          <span class="mr-4">类型：{{ data.itemType }}</span>
          <span class="mr-4">编码：{{ data.itemCode }}</span>
          <span class="mr-4">名称：{{ data.itemName }}</span>
          <span v-if="data.str"> 表达式：{{ data.str }} </span>
          <span v-else-if="data.computationalFormula"> 表达式：{{ data.content }} </span>
        </div>
      </template>
    </el-tree> -->

    <div ref="bds" class="text-[16px] to-blue-600 w-full"></div>
    <!-- <ActualInput
      v-if="tableData.length"
      :children="tableData"
      :flag="props.flag"
      :step="1"
      :colorList="props.colorList"
    ></ActualInput> -->
  </div>
</template>
<script setup>
import { defineProps } from "vue";
import ActualInput from "../Subitem/ActualInput.vue";
const props = defineProps({
  treeData: {
    type: Array,
    default: [],
  },
  flag: {
    type: Boolean,
    default: true,
  },
  step: {
    type: Number,
    default: 1,
  },
  colorList: {
    type: Array,
    default: [],
  },
});
console.log(props.colorList, 111);
const tableData = ref([]);
const nei = ref("");
const bds = ref(null);
const init = () => {
  nei.value = "";
  tableData.value = props.treeData;
  //   tableData.value = changeList(tableData.value);
  tableData.value.map((item) => {
    item.content = getbds(item.itemDetailVOList);

    item.content = cleanCommas(item.content);
    item.content = removeCommaBeforeParenthesis(item.content);
    item.content = replaceSpecialPatterns(item.content);
    item.content = replaceSpecialPatterns2(item.content);
    item.content = removeEmptyDivs(item.content);

    if (item.itemType === "公式入参") {
      nei.value += `<div ">${item.content}</div><div>${item.operator}</div>`;
    } else if (item.itemType === "自定义区间" || item.itemType === "自定义函数") {
      nei.value += `<div>${item.itemName + "【" + item.content + "】"}</div><div>${
        item.operator
      }</div>`;
    } else {
      nei.value += `<div>${item.itemName}</div><div>${item.operator}</div>`;
    }
  });
  nei.value = cleanCommas(nei.value);

  nextTick(() => {
    bds.value.innerHTML = nei.value;
    bds.value.addEventListener("click", (e) => {
      const children = Array.from(e.target.parentElement.children);
      let str = e.target.firstChild.nodeValue?.trim();

      // 遍历子元素，切换显示/隐藏状态
      if (str === "-" || str === "+") {
        children.forEach((child, index) => {
          if (index != 0) {
            if (child.style.display === "none") {
              e.target.firstChild.nodeValue = str.replace("+", "-");
              child.style.display = "block"; // 显示子元素
              if (index === children.length - 1) {
                child.style.display = "inline-block";
              } else {
                child.style.display = "block";
              }
            } else {
              e.target.firstChild.nodeValue = str.replace("-", "+");
              child.style.display = "none"; // 隐藏子元素
            }
          }
        });
      }
    });
  });
};

const getbds = (arr) => {
  const getCount = (arr, level) => {
    return arr.map((item) => {
      item.flag = true;
      let childCount = 0;
      item.level = level + 1;
      if (item.itemType === "自定义函数" || item.itemType === "自定义区间") {
        childCount += item.itemName.length;
        item.itemDetailVOList = getCount(item.itemDetailVOList, item.level);
        childCount += item.itemDetailVOList.reduce((accumulator, currentValue) => {
          return accumulator + currentValue.childCount;
        }, 0);
      } else if (item.itemType === "公式入参") {
        if (item.itemDetailVOList) {
          item.itemDetailVOList = getCount(item.itemDetailVOList, item.level);
          childCount += item.itemDetailVOList.reduce((accumulator, currentValue) => {
            return accumulator + currentValue.childCount;
          }, 0);
        }
      } else {
        childCount = item.itemName.length;
      }
      return { ...item, childCount, maxWidth: 130 - 4 * item.level };
    });
  };
  arr = getCount(arr, 0);

  const changeFormule = (arr, isLine) => {
    let content = "";

    arr.forEach((item, index) => {
      let sym = item.operator ?? "";
      let firstSym = item.firOperator ?? "";
      let childFormat = "";

      if (item.itemType === "公式入参") {
        let params =
          firstSym +
          changeFormule(item.itemDetailVOList, item.childCount > item.maxWidth);

        if (sym) {
          params += `<span style="padding:0 2px;display:inline-block">${sym}</span>`;
        }
        if (!sym && index != arr.length - 1) {
          params += "， ";
        }

        childFormat += params;
      } else if (item.itemType === "自定义函数" || item.itemType === "自定义区间") {
        let functionStr =
          firstSym +
          `<span  style="color:#015db5;display:inline-block;font-size:14px;display:${
            item.flag ? "" : "none"
          };  font-weight:600;padding: 0 2px;${
            item.childCount > item.maxWidth && item.itemDetailVOList.length > 4
              ? "background-color: rgba(0,128,255,0.2)"
              : ""
          }">${
            item.childCount > item.maxWidth
              ? '<span style="color:green;cursor:pointer;border:1px solid green;width:12px;text-align: center;display:inline-block;height:12px;line-height:12px">-</span>'
              : ""
          } ${
            item.itemName
            // '<span style="position:absolute;top:-4px;left:-10px;width:10px;height:10px;border-radius:50%">' +
            // index +
            // "</span>"
          }【`;
        functionStr += changeFormule(
          item.itemDetailVOList,
          item.childCount > item.maxWidth
        );

        functionStr += `<span  style="display:none">...</span>` + "】" + sym + "</span>";

        // if (item.childCount > item.maxWidth && item.itemDetailVOList.length > 4) {
        //   functionStr = `<div style="border-radius:4px;padding: 4px;margin:4px 0">${functionStr}<div>`;
        // }

        childFormat += functionStr;
      } else {
        childFormat +=
          firstSym +
          `<span style="background:#eee;font-size:12px;padding: 1px 4px ; font-weight:400;border-radius:4px;color: #333;margin:4px 0;display:inline-block;cursor:default;">${item.itemName}</span>${sym}`;
        if (!sym && index != arr.length - 1) {
          childFormat += "， ";
        }
      }

      content += `<div style="margin-top:1px;cursor:default;display:${
        isLine ? "block;padding-left:16px;" : "inline-block"
      }">

    ${childFormat}

      </div>`;
    });

    return content;
  };

  return changeFormule(arr, true);
};

watch(
  () => props.treeData,
  () => {
    init();
  },
  {
    immediate: true,
  }
);

function cleanCommas(inputString) {
  // 去掉逗号后面是 "】" 或四则运算符 (+, -, *, /) 的逗号
  let processedString = inputString.replace(/， (?=[】+\-*\/])/g, ""); // 修正：确保 - 是字面意义，/ 需要转义
  // 如果字符串最后一个字符是逗号，移除它
  if (processedString.endsWith("，")) {
    processedString = processedString.slice(0, -1);
  }
  return processedString;
}
function transformNumber(num) {
  return num > 10 ? num % 10 : num;
}

function removeCommaBeforeParenthesis(inputString) {
  // 匹配 '，' 后面紧跟 '(' 的部分，并移除这些 '，'
  let processedString = inputString.replace(/， (?=\))/g, "");
  return processedString;
}
function replaceSpecialPatterns(inputString) {
  // 定义正则表达式模式
  const pattern = /，(?= <\/span><\/span><span style="padding:0 20px">[+\-*\/])/g;

  // 使用正则表达式替换匹配的部分
  let resultString = inputString.replace(pattern, "");

  return resultString;
}
function replaceSpecialPatterns2(inputString) {
  // 定义正则表达式模式

  const pattern = /， (?=<\/span><\/span>[ 】])/g;

  // 使用正则表达式替换匹配的部分
  let resultString = inputString.replace(pattern, "");

  return resultString;
}
function removeEmptyDivs(inputString) {
  // 匹配 <div></div> 或 <div>任意空白</div> 的部分，并将其删除
  let processedString = inputString.replace(/<div>\s*<\/div>/g, "");
  return processedString;
}
</script>
<style></style>
