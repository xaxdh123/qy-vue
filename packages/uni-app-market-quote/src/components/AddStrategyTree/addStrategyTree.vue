<template>
  <div class="app-container" v-loading="loading">
    <el-row justify="end" style="width: 80%; margin: 0 auto; margin-bottom: 30px">
      <el-button type="primary" plain @click="openProduct" :disabled="onlyready"
        ><span v-if="tableData.length == 0">请选择产品</span
        ><span :disabled="onlyready" @click="openProduct" v-else>{{
          tableData[0].finishedProductName
        }}</span></el-button
      >
      <el-button @click="bufferMemory" type="primary" plain :disabled="onlyready"
        >刷新缓存</el-button
      ></el-row
    >
    <el-form
      ref="formRef"
      :label-width="100"
      :rules="rules"
      :model="strategyTree"
      style="width: 100%; margin: 0 auto"
    >
      <el-row>
        <el-col :span="10">
          <el-form-item label="名称" prop="strategyTreeName">
            <el-input
              ref="formRefName"
              v-model="strategyTree.strategyTreeName"
              :disabled="onlyready"
              autofocus
              maxlength="28"
              show-word-limit
              @input="capitalize"
            />
          </el-form-item>
          <el-form-item label="分类" prop="strategyTreeCateCode">
            <el-tree-select
              v-model="strategyTree.strategyTreeCateCode"
              class="w-full"
              :data="cateList"
              clearable
              placeholder="请选择分类"
              check-strictly
              :disabled="onlyready"
              :render-after-expand="false"
            />
          </el-form-item>
          <el-form-item label="排序" prop="sortNo">
            <el-input v-model="strategyTree.sortNo" :disabled="onlyready" />
          </el-form-item>
          <el-form-item label="结果倍数" prop="strategyTreeResultMul">
            <el-input
              v-model="strategyTree.strategyTreeResultMul"
              type="number"
              :disabled="onlyready"
              min="0"
            />
          </el-form-item>
        </el-col>
        <el-col :span="2"></el-col>
        <el-col :span="10">
          <el-form-item label="编码" prop="strategyTreeCode">
            <el-input
              v-model="strategyTree.strategyTreeCode"
              :disabled="onlyCode"
              placeholder="输入名称后自动填充"
              maxlength="28"
              show-word-limit
            >
              <template #prepend> SR- </template>
            </el-input>
          </el-form-item>

          <el-form-item label="说明" prop="strategyTreeDescription">
            <el-input
              v-model="strategyTree.strategyTreeDescription"
              :disabled="onlyready"
              type="textarea"
            />
          </el-form-item>
          <el-form-item label="状态" prop="curStatus">
            <el-radio-group v-model="strategyTree.curStatus" :disabled="onlyready">
              <el-radio :label="0" size="large"> 启用 </el-radio>
              <el-radio :label="-1" size="large"> 禁用 </el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <el-row>
      <ProductFormula
        v-if="tableData.length"
        ref="productData"
        :isStrategyTree="true"
        :propductCode="tableData[0].finishedProductCode"
        :isEdit="onlyready"
        :defaultData="tableData[0]"
      ></ProductFormula>
    </el-row>
    <el-row justify="center">
      <el-button type="primary" @click="add" style="width: 375px; margin-top: 30px"
        >提交</el-button
      >
    </el-row>
    <Product
      v-if="productFlag"
      :open="productFlag"
      :defaultCodes="tableData.map((i) => i.finishedProductCode)"
      @close="productFlag = false"
      @save="saveProduct"
    ></Product>
  </div>
</template>
<script setup>
import { ref, reactive, onMounted, defineEmits, defineProps } from "vue";
import AbstractStrategyTreeAPI from "@/api/__generated__/AbstractStrategyTree";
import QuoteAPI from "@/api/__generated__/Quote";
import TreeCategoryAPI from "@/api/__generated__/TreeCategory";
import FormulaTogetherAPI from "@/api/__generated__/FormulaTogether";
import { arrayToTree, addPropertyToTree } from "@/utils/dataProcess";
import Product from "@/components/selectRadioProduct";
import ProductFormula from "@/components/ProductFormula/index.vue";
import { useRouter, useRoute } from "vue-router";
import { pinyin } from "pinyin-pro";
import { ElMessage, ElButton } from "element-plus";
import RefreshCacheAPI from "@/api/__generated__/RefreshCache";
import ProductAPI from "@/api/__generated__/Product";
const { getCategoryList } = TreeCategoryAPI;
const { saveStrategyTree, getStrategyTree, upStrategyTree } = AbstractStrategyTreeAPI;
const { getProductTemplateTree } = ProductAPI;
const strategyTree = reactive({
  strategyTreeCode: "",
  strategyTreeName: "",
  strategyTreeCateCode: "TA-WFL",
  strategyTreeDescription: "",
  curStatus: 0,
  sortNo: 0,
  isDel: 0,
  updateVersion: 0,
  strategyTreeResultMul: 1,
  saleFinishedProductDetailsVo: {},
});
const props = defineProps({
  product: {
    type: Array,
    default: [],
  },
});
const editData = ref(false);
const onlyready = ref(false);
const loadSetupDialog = ref(false);
const route = useRoute();

const cateList = ref([]);
const productFlag = ref(false);
const tableData = ref([]);
const productData = ref(null);
const product = ref();
const emit = defineEmits();
const loading = ref(false);
const load = ref(false);

const formRef = ref(null);
const onlyCode = ref(false);
const getTreeCateList = async () => {
  const { data } = await getCategoryList();
  const tree = arrayToTree(data, "strategyTreeCateCode");
  addPropertyToTree(tree, "cateName", "strategyTreeCateCode");
  cateList.value = tree;
};
const openProduct = () => {
  product.value = tableData.value[0];
  productFlag.value = true;
};

const saveProduct = async (selection) => {
  productFlag.value = false;
  loading.value = true;
  const { data } = await getProductTemplateTree({
    code: selection[0].finishedProductCode,
  });

  tableData.value[0] = data;

  loading.value = false;
};

const rules = reactive({
  strategyTreeName: [
    {
      required: true,
      message: "缺少名称",
      trigger: "blur",
    },
  ],
  strategyTreeCateCode: [
    {
      required: true,
      message: "缺少分类",
      trigger: "blur",
    },
  ],
  strategyTreeCode: [
    {
      required: true,
      message: "缺少编码",
      trigger: "blur",
    },
  ],
  strategyTreeResultMul: [
    {
      required: true,
      message: "缺少结果倍数",
      trigger: "blur",
    },
  ],
});
if (props.product.length) {
  saveProduct(props.product);
}
const capitalize = (val) => {
  let code = pinyin(val, { pattern: "first", type: "array" }).join("");

  strategyTree.strategyTreeCode = pinyin(code, {
    toneType: "none",
  })
    .replace(/\s/g, "")
    .toUpperCase();
};
const bufferMemory = async () => {
  const data = await RefreshCacheAPI.synRegisterAll();
  ElMessage({
    message: "刷新缓存成功",
    type: "success",
  });
};
const add = async () => {
  const valid = await formRef.value.validate();
  if (!valid) return false;
  if (productData.value && productData.value.tableData.length) {
    const body = {
      ...strategyTree,
      saleFinishedProductDetailsVo: JSON.parse(
        JSON.stringify(productData.value.tableData[0])
      ),
      strategyTreeResultMul: strategyTree.strategyTreeResultMul,
    };

    let obj = {};
    body.saleFinishedProductDetailsVo.widgetList.map((item) => {
      obj[item.finishedProductCode] = extractProperties(item);
    });
    let widgetList = body.saleFinishedProductDetailsVo.widgetList;
    delete body.saleFinishedProductDetailsVo.widgetList;
    let arr = extractProperties(body.saleFinishedProductDetailsVo);

    // removeElementsByKey([body.saleFinishedProductDetailsVo], 'id')
    // processingData(body.saleFinishedProductDetailsVo)
    body.productCode = body.saleFinishedProductDetailsVo.finishedProductCode;
    body.replaceInfoDTOS = [];
    if (body.saleFinishedProductDetailsVo.strategyVO) {
      let obj2 = {
        strategyCode: body.saleFinishedProductDetailsVo.strategyVO.strategyCode,
        replaceFormulaDTOList: [],
      };
      if (arr.length) {
        arr.map((item) => {
          let obj3 = {
            primeCode:
              item.formulaCode || item.publicVariableCode || item.inputParamGroupCode,
            replacedCode:
              item?.tempParamGroupVO?.inputParamGroupCode ||
              item?.tempVariable?.publicVariableCode ||
              item?.tempFormulaTogetherVO?.formulaCode,
            formulaCode: item.parentCode,
            replacedName:
              item?.tempParamGroupVO?.inputParamGroupName ||
              item?.tempVariable?.publicVariableName ||
              item?.tempFormulaTogetherVO?.formulaName,
          };
          obj2.replaceFormulaDTOList.push(obj3);
        });
      }
      body.replaceInfoDTOS.push(obj2);
    }

    widgetList.map((item) => {
      if (item.strategyVO) {
        for (let key in obj) {
          if (item.finishedProductCode == key) {
            let obj5 = {
              strategyCode: item.strategyVO.strategyCode,
              replaceFormulaDTOList: [],
            };
            if (obj[key].length) {
              obj[key].map((item) => {
                let obj3 = {
                  primeCode:
                    item.formulaCode ||
                    item.publicVariableCode ||
                    item.inputParamGroupCode,
                  replacedCode:
                    item?.tempParamGroupVO?.inputParamGroupCode ||
                    item?.tempVariable?.publicVariableCode ||
                    item?.tempFormulaTogetherVO?.formulaCode,
                  formulaCode: item.parentCode,
                  replacedName:
                    item?.tempParamGroupVO?.inputParamGroupName ||
                    item?.tempVariable?.publicVariableName ||
                    item?.tempFormulaTogetherVO?.formulaName,
                };
                obj5.replaceFormulaDTOList.push(obj3);
              });
            }
            body.replaceInfoDTOS.push(obj5);
          }
        }
      }
    });
    delete body.saleFinishedProductDetailsVo;
    if (body.strategyTreeCode.includes("SR-")) {
    } else {
      body.strategyTreeCode = "SR-" + strategyTree.strategyTreeCode;
    }
    if (Array.isArray(body.strategyTreeCateCode)) {
      body.strategyTreeCateCode =
        body.strategyTreeCateCode[body.strategyTreeCateCode.length - 1];
    }

    const data = await saveStrategyTree(body);
    ElMessage({
      message: "新增策略树成功",
      type: "success",
    });

    emit("close", body);
  } else {
    ElMessage.error("请选择产品");
  }
};
const processingData = (obj) => {
  if (obj.craftAttrList) {
    obj.craftAttrList.map((item) => {
      item.craftVoList = [];
    });
    if (obj.craft) {
      obj.craft.map((item) => {
        obj.craftAttrList.map((item2) => {
          if (item.parent == item2.attrCode) {
            item2.craftVoList.push(item);
          }
        });
      });
    }
    obj.craftAttrList.map((item) => {
      item.craftVoList = item.craftVoList.filter((item, index, self) => {
        return (
          index === self.findIndex((i) => i.effectCraftCode === item.effectCraftCode)
        );
      });
    });
  }
  if (obj.materialAttrList) {
    obj.materialAttrList.map((item) => {
      item.spuVoList = [];
    });
    if (obj.material) {
      obj.material.map((item) => {
        obj.materialAttrList.map((item2) => {
          if (item.parent == item2.attrCode) {
            item2.spuVoList.push(item);
          }
        });
      });
    }

    obj.materialAttrList.map((item) => {
      item.spuVoList = item.spuVoList.filter((item, index, self) => {
        return (
          index ===
          self.findIndex((i) => i.originMaterialSpuCode === item.originMaterialSpuCode)
        );
      });
    });
  }
  delete obj.material;
  delete obj.craft;
  if (obj.widgetList.length) {
    obj.widgetList.map((item) => {
      processingData(item);
    });
  }
};

getTreeCateList();
function removeElementsByKey(arr, key) {
  // 遍历数组
  for (let i = 0; i < arr.length; i++) {
    const item = arr[i];

    // 检查当前元素是否为对象
    if (typeof item === "object" && item !== null) {
      // 检查当前元素是否具有 key 属性
      if (item.hasOwnProperty(key)) {
        // 删除当前元素的 key 属性
        delete item[key];
      }

      // 递归处理当前元素的子元素（如果有）
      for (const prop in item) {
        if (Array.isArray(item[prop])) {
          removeElementsByKey(item[prop], key);
        } else if (typeof item[prop] === "object" && item[prop] !== null) {
          removeElementsByKey([item[prop]], key);
        }
      }
    }
  }
}
const chgeData = (obj) => {
  let arr = [];
  let arr2 = [];
  if (obj.materialAttrList != null) {
    obj.materialAttrList.map((item) => {
      if (item.spuVoList != null) {
        item.spuVoList.map((item2) => {
          item2.parent = item.attrCode;
          arr.push(item2);
        });
      }
    });
    obj.material = arr;
  }
  if (obj.craftAttrList != null) {
    obj.craftAttrList.map((item) => {
      if (item.craftVoList != null) {
        item.craftVoList.map((item2) => {
          item2.parent = item.attrCode;
          arr2.push(item2);
        });
      }
    });
    obj.craft = arr2;
    obj.craft.map((item) => {
      item.widgetList = [];
      if (item.proprietaryCraftAttrRels != null) {
        item.proprietaryCraftAttrRels.map((item2) => {
          if (item2.productVoList != null) {
            item2.productVoList.map((item3) => {
              item.widgetList.push(item3);
            });
          }
        });
      }
      if (item.materialCraftAttrRels != null) {
        let arr3 = [];
        item.materialCraftAttrRels.map((item3) => {
          item3.spuVoList.map((item4) => {
            arr3.push(item4);
          });
          item.material = arr3;
        });
      }
    });
  }
  if (obj.widgetList && obj.widgetList.length) {
    obj.widgetList.map((item) => {
      chgeData(item);
    });
  }
};
function extractProperties(obj) {
  const arr = [];
  if (obj.material) {
    obj.material.map((item) => {
      if (item.formulaTogetherVO) {
        let arr4 = [];
        replaceTempFormula(item.formulaTogetherVO, arr4);
        arr4.map((item2) => {
          item2.parentCode = item.formulaTogetherVO.formulaCode;
          arr.push(item2);
        });
      }
    });
  }
  if (obj.craft) {
    obj.craft.map((item) => {
      if (item.formulaTogetherVO) {
        let arr4 = [];
        replaceTempFormula(item.formulaTogetherVO, arr4);
        arr4.map((item2) => {
          item2.parentCode = item.formulaTogetherVO.formulaCode;
          arr.push(item2);
        });
      }
    });
  }

  let arr2 = [];
  arr.map((item) => {
    let arr3 = arr2.filter((i) => {
      if (i.formulaCode && item.formulaCode && i.formulaCode == item.formulaCode) {
        return i;
      } else if (
        i.publicVariableCode &&
        item.publicVariableCode &&
        i.publicVariableCode == item.publicVariableCode
      ) {
        return i;
      } else if (
        i.inputParamGroupCode &&
        item.inputParamGroupCode &&
        i.inputParamGroupCode == item.inputParamGroupCode
      ) {
        return i;
      }
    });
    if (arr3.length == 0) {
      arr2.push(item);
    }
  });
  arr2.map((item) => {
    item.product = obj.finishedProductCode;
    item.strategyCode = obj.strategyVO.strategyCode;
  });

  return arr2;
}
function replaceTempFormula(obj, arr) {
  if (obj.tempFormulaTogetherVO) {
    arr.push(obj);
    replaceTempFormula(obj.tempFormulaTogetherVO, arr);
  } else {
    obj?.formulaCombinationVOList?.map((item) => {
      replaceTempFormula(item, arr);
    });
  }
  obj.inputParamGroupList.map((item) => {
    if (item.tempParamGroupVO) {
      arr.push(item);
    }
  });
  obj.variableList.map((item) => {
    if (item.tempVariable) {
      arr.push(item);
    }
  });
}
</script>
<style scoped lang="scss">
.btn {
  cursor: pointer;
  color: #165dff;
  span {
    margin-right: 10px;
  }
}
.button {
  position: fixed;
  bottom: 0;
  left: 230px;
  z-index: 10;
  border-top: 10px solid #f0f0f0;
  width: 100%;
  padding: 20px 0;
  background-color: #fff;
}
h2 {
  display: inline-block;
  margin: 0;
}
</style>
