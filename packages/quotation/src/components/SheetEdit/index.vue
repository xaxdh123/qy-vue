<template>
  <el-dialog
    :model-value="props.open"
    width="950px"
    title="高级编辑"
    destroy-on-close
    draggable
    @opened="initSheet"
    @closed="emit('close')"
    align-center
    append-to-body
    z-index="2000"
  >
    <el-button type="primary" style="margin-bottom: 5px" @click="importData">
      确认导入
    </el-button>
    <div id="sheet-root" ref="sheetRef" />
  </el-dialog>
</template>

<script setup>
import { getFirstLetter } from "@/utils";
import { ElMessage } from "element-plus";
import { computed } from "vue";
import Spreadsheet from "x-data-spreadsheet";
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  sheetTableData: {
    type: Array,
    default: () => [],
  },
  tempArr: {
    type: Array,
    default: () => [],
  },
  selectList: {
    type: Array,
    default: () => [],
  },
  isMaterial: {
    type: Boolean,
    default: false,
  },
});
const sheet = ref(null);
const emit = defineEmits(["handleExportData", "close"]);
const sheetRef = ref();
const extendObj = computed(() => {
  return props.tempArr.map((item) => {
    return {
      label: item.label,
      value: item.attrCode,
    };
  });
});

function initSheet() {
  let arrt = extendObj.value.filter((i) => i.value == "name");

  if (arrt.length == 0 && props.isMaterial) {
    let obj = {
      label: "材料SKU",
      value: "name",
    };
    extendObj.value.unshift(obj);
  }

  // eslint-disable-next-line prefer-const
  let arr = Array.from({ length: props.sheetTableData.length }, (v, i) => {
    return { cells: {} };
  });
  // eslint-disable-next-line prefer-const
  let arrkey = [];
  for (const key in props.sheetTableData[0]) {
    arrkey.push(key);
  }

  // 新的需要插入的obj
  const addExtendObj = {};

  extendObj.value.map((oitem, index) => {
    addExtendObj[parseInt(index)] = {
      text: oitem.label,
      key: oitem.value,
      style: 1,
      editable: false,
    };
  });

  // 对象里面一共有多个自定义字段
  const objLength = Object.keys(addExtendObj);

  // const demotest = {
  //   sortNo: 0,
  //   'BA-BBDD': '内折2公分',
  //   productOriginMaterialSkuAttrValues: [
  //     {
  //       attributeCode: 'BA-BBDD',
  //       attrValueDisplay: '内折2公分',
  //       attrValueDevelop: '2',
  //       sortNo: 1
  //     }],
  //   materialSkuName: '内折2公分',
  //   originMaterialSkuCode: '-2'
  // }
  // 自定义字段的数据额外处理
  const processedData = [];

  // 判断存在自定义的表头的时候 需要用表头的KEY进行新增对象，如果不存在就用固定的0-3标记好对于的数据
  if (objLength.length !== 0) {
    arr = props.sheetTableData.map((item) => {
      const obj = {};
      objLength.forEach((element) => {
        obj.cells = {
          [element]: { text: item[addExtendObj[element].key] },
          [parseInt(objLength.length)]: {
            text: item?.standbyList
              ? item?.standbyList
                  ?.map((item) => {
                    return item.standbySkuCode;
                  })
                  .join(",")
              : "",
          },
          [parseInt(objLength.length)]: { text: item.sortNo.toString() },
          ...obj.cells,
        };
      });
      processedData.push(obj);
    });
  } else {
    arr = props.sheetTableData.map((item) => {
      const obj = {};
      obj.cells = {
        0: {
          text: item?.productOriginMaterialSkuAttrValues
            ? item.productOriginMaterialSkuAttrValues
                .map((item) => {
                  return item.standbySkuCode;
                })
                .join(",")
            : "",
        },
        1: { text: item.sortNo.toString() },
      };
      processedData.push(obj);
    });
  }

  // let curindex = 0
  // processedData.map((val) => {
  //   for (const item in val.cells) {
  //     if (val.cells[item].text === '?') {
  //       curindex = 1
  //     }
  //   }
  // })
  // if (curindex) {
  //   emit('close')
  //   return ElMessage.warning('某些属性值不存在')
  // }
  sheet.value = new Spreadsheet("#sheet-root", {
    showContextmenu: false, // false
    showToolbar: false,
    view: {
      height: () => 600,
      width: () => 900,
    },
    row: {
      len: 100,
      height: 25,
    },
    col: {
      // 自动展示存在有个多少表单的表头
      len: parseInt(objLength.length) + 4,
      width: 100,
    },
  });

  sheet.value.loadData({
    cols: {
      0: { width: 140 },
      1: { width: 140 },
      2: { width: 140 },
      3: { width: 140 },
      4: { width: 140 },
      5: { width: 140 },
      6: { width: 140 },
    },
    rows: [
      {
        cells: {
          ...addExtendObj,

          [parseInt(objLength.length)]: {
            text: "排序",
            style: 3,
            editable: false,
            key: "sortNo",
          },
        },
      },
      ...processedData,
    ],
    styles: [
      {
        font: { bold: true },
      },
      {
        font: { bold: true },
      },
      {
        font: { bold: true },
      },
      {
        font: { bold: true },
      },
    ],
  });
  sheet.value.sheet.freeze(0, 0);
}

function importData() {
  const data = Object.values(sheet.value.getData()[0].rows).slice(1, -1);
  const cells = Object.values(sheet.value.getData());

  const allTable = Object.values(sheet.value.getData()[0].rows);
  // 根据exl里面的行高，设置一个去掉表头后长度的数组对象
  // eslint-disable-next-line prefer-const
  let arr = Array.from({ length: allTable.length - 2 }, (v, i) => {
    return {};
  });

  // 设置一个表头   key:labelname
  const obj = {};

  // 拿到表头的key值和label
  for (const objKEy in allTable[0].cells) {
    obj[allTable[0].cells[objKEy].key] = allTable[0].cells[objKEy].text;
  }

  const keyarr = [];
  for (const key in obj) {
    keyarr.push(key);
  }

  for (let i = 0; i < arr.length; i++) {
    for (let o = 0; o < keyarr.length; o++) {
      for (const numkey in allTable[i + 1].cells) {
        // eslint-disable-next-line prefer-const
        let tempObj = allTable[i + 1].cells;
        if (Number(numkey) === o) {
          arr[i][keyarr[o]] = tempObj[numkey].text;
        }
      }
    }
  }

  // 处理数据修改自定义字段的值以后，我们需要给他一个被定义  key名字为:productOriginMaterialSkuAttrValues的的数组对象

  arr.forEach((item) => {
    item.productOriginMaterialSkuAttrValues = [];
    props.tempArr.map((listitem, index) => {
      if (Object.keys(item).includes(listitem.attrCode)) {
        try {
          const selectitem = listitem.basicAttributeLimitList.find(
            (blistitem) => blistitem.attrLimitDisplayValue === item[listitem.attrCode]
          );

          item.productOriginMaterialSkuAttrValues.push(
            selectitem
              ? {
                  attributeCode: selectitem.attrCode,
                  attrValueDisplay: selectitem.attrLimitDisplayValue,
                  attrLimitDevelopValue: selectitem.attrLimitDevelopValue,
                }
              : {
                  attrValueDisplay: item[listitem.attrCode],
                  attrLimitDevelopValue: item[listitem.attrCode],
                  attributeCode: listitem.attrCode,
                }
          );
        } catch (error) {}
      }
    });
  });

  // arr = arr.filter(
  //   (item) =>
  //     item.originMaterialSkuCode !== undefined &&
  //     !item.materialSkuName !== undefined &&
  //     item.originMaterialSkuCode &&
  //     item.materialSkuName
  // )
  let flag = true;
  arr.forEach((item) => {
    for (let key in obj) {
      if (!item[key]) {
        item[key] = "?";
      }
    }
  });

  console.log(arr);
  console.log(obj);
  emit("handleExportData", arr, obj);
  // 传递数据后 销毁这个表
  emit("close");
}
onBeforeUnmount(() => {
  destroySheet();
});
function destroySheet() {
  sheetRef?.value?.firstElementChild.remove();
}
</script>
