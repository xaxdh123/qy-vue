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
          <el-form-item label="最大印数" prop="maxPrintNum">
            <el-input v-model="strategyTree.maxPrintNum" :disabled="onlyready" />
          </el-form-item>
          <el-form-item label="加工类型" prop="arrangeTypeCode">
            <el-select
              v-model="strategyTree.arrangeTypeCode"
              placeholder="请选择类型"
              clearable
              @clear="strategyTree.arrangeTypeCode = ''"
            >
              <el-option
                v-for="item in arrangeTypeList"
                :key="item.code"
                :label="item.name"
                :value="item.code"
              />
            </el-select>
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
          <el-form-item label="利润表">
            <div class="content-wrapper">
              <span v-if="profitList.length">
                <el-tag
                  v-for="iitem in profitList"
                  :key="iitem.profitFormCode"
                  style="margin-right: 4px"
                >
                  {{ iitem.profitFormName }}
                </el-tag>
                <el-button
                  size="small"
                  type="primary"
                  @click="dialogFlag2 = true"
                  class="ml-1"
                >
                  修改
                </el-button>
              </span>
              <span v-else style="margin-right: 4px">
                <el-tag type="info">无</el-tag>
                <el-button
                  size="small"
                  type="primary"
                  @click="dialogFlag2 = true"
                  class="ml-1"
                >
                  添加
                </el-button>
              </span>
            </div>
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
    <el-row justify="end" class="mt-5">
      <div>
        <el-button size="default" @click="copySelection" :disabled="onlyready"
          >复制</el-button
        >
        <el-button size="default" @click="dialogFlag = true" :disabled="onlyready"
          >粘贴</el-button
        >

        <el-button type="primary" @click="addTableData" :disabled="onlyready"
          >新增</el-button
        >
        <el-button
          type="danger"
          @click="delList"
          :disabled="onlyready || selection.length == 0"
          >批量删除</el-button
        >
      </div>
      <el-col :span="1"></el-col>
    </el-row>
    <el-row>
      <el-col :span="1"></el-col>
      <el-col :span="22"
        ><el-table
          ref="multipleTableRef"
          :data="tableData2"
          style="width: 100%; margin-top: 20px"
          @selection-change="handleSelectionChange"
          :border="true"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column label="起始值" property="startNum">
            <template #default="{ row }">
              <div>
                <div v-if="!row.flag">{{ row.startNum }}</div>
                <el-input v-model="row.num1" type="number" v-else />
              </div>
            </template>
          </el-table-column>
          <el-table-column label="截止值" property="endNum">
            <template #default="{ row }">
              <div>
                <div v-if="!row.flag">{{ row.endNum }}</div>
                <el-input type="number" v-model="row.num2" v-else />
              </div>
            </template>
          </el-table-column>
          <el-table-column label="利润率(%)" property="resultValue">
            <template #default="{ row }">
              <div>
                <div v-if="!row.flag">{{ row.resultValue }}</div>
                <el-input type="number" v-model="row.num3" v-else />
              </div>
            </template>
          </el-table-column>
          <el-table-column label="固定值" property="fixedNum">
            <template #default="{ row }">
              <div>
                <div v-if="!row.flag">{{ row.fixedNum }}</div>
                <el-input type="number" v-model="row.num4" v-else />
              </div>
            </template>
          </el-table-column>
          <el-table-column label="结果处理类型" property="dealTypeValueValue">
            <template #default="{ row }">
              <div>
                <div v-if="!row.flag">{{ row.typeName }}</div>

                <el-select
                  v-model="row.num5"
                  @change="
                    (val) => {
                      changeType(val, row);
                    }
                  "
                  v-else
                >
                  <el-option
                    v-for="item in typeList"
                    :key="item.globalKey"
                    :label="item.globalValue"
                    :value="item.globalKey"
                  />
                </el-select>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="操作">
            <template #default="{ row, $index }">
              <div v-if="!row.flag">
                <span
                  class="text-blue-500 cursor-pointer mr-2"
                  @click="editTable(row, $index)"
                  >编辑</span
                >
                <span
                  class="text-blue-500 cursor-pointer mr-2"
                  @click="copyTable(row, $index)"
                  >复制</span
                ><span @click="del(row, $index)" class="cursor-pointer mr-2 text-red-500"
                  >删除</span
                >
              </div>
              <div v-else>
                <span @click="saveTable(row)" class="cursor-pointer mr-2 text-blue-500"
                  >确定</span
                ><span
                  @click="cancel(row, $index)"
                  class="cursor-pointer mr-2 text-red-500"
                  >取消</span
                >
              </div>
            </template>
          </el-table-column>
        </el-table></el-col
      ></el-row
    >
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
      <el-button
        type="primary"
        @click="add"
        style="width: 375px; margin-top: 30px"
        v-loading="submitLoading"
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
    <selectProfit
      v-if="dialogFlag2"
      :open="dialogFlag2"
      :defaultCodes="profitList.map((i) => i.profitFormCode)"
      @close="dialogFlag2 = false"
      @save="saveProfit"
    ></selectProfit>
  </div>
</template>
<script setup>
import { ref, reactive, onMounted, defineEmits, defineProps } from "vue";
import AbstractStrategyTreeAPI from "@/api/__generated__/AbstractStrategyTree";
import QuoteAPI from "@/api/__generated__/Quote";
import GlobalAPI from "@/api/__generated__/Global";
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
import selectProfit from "@/components/selectProfit";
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
  maxPrintNum: 0,
  saleFinishedProductDetailsVo: {},
  arrangeTypeCode: "",
});
const props = defineProps({
  product: {
    type: Array,
    default: [],
  },
});

const onlyready = ref(false);
const submitLoading = ref(false);
const profitList = ref([]);
const dialogFlag2 = ref(false);
const cateList = ref([]);
const productFlag = ref(false);
const tableData = ref([]);
const productData = ref(null);
const product = ref();
const emit = defineEmits();
const loading = ref(false);
const tableData2 = ref([]);
const formRef = ref(null);
const onlyCode = ref(false);
const selection = ref([]);
const arrangeTypeList = ref([]);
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
  maxPrintNum: [
    {
      required: true,
      message: "缺少最大印数",
      trigger: "blur",
    },
  ],
});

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
  if (tableData2.value.length === 0) return ElMessage.error("结果倍数列表不能为空");
  if (productData.value && productData.value.tableData.length) {
    submitLoading.value = true;
    const body = {
      ...strategyTree,
      profitItemList: JSON.parse(JSON.stringify(tableData2.value)),
      saleFinishedProductDetailsVo: JSON.parse(
        JSON.stringify(productData.value.tableData[0])
      ),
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
    body.strategyReplaceList = [];
    if (body.saleFinishedProductDetailsVo.strategyVO) {
      let obj2 = {
        strategyCode: body.saleFinishedProductDetailsVo.strategyVO.strategyCode,
        replaceFormulaDTOList: [],
      };
      if (body.saleFinishedProductDetailsVo.strategyVO.tempStrategyCode) {
        let obj8 = {
          strategyCode: body.saleFinishedProductDetailsVo.strategyVO.strategyCode,
          tempStrategyCode: body.saleFinishedProductDetailsVo.strategyVO.tempStrategyCode,
        };
        obj2.strategyCode = body.saleFinishedProductDetailsVo.strategyVO.tempStrategyCode;
        body.strategyReplaceList.push(obj8);
      }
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
              strategyCode: item.strategyVO.tempStrategyCode
                ? item.strategyVO.tempStrategyCode
                : item.strategyVO.strategyCode,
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
        if (item.strategyVO.tempStrategyCode) {
          let obj9 = {
            strategyCode: item.strategyVO.strategyCode,
            tempStrategyCode: item.strategyVO.tempStrategyCode,
          };
          body.strategyReplaceList.push(obj9);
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
    body.profitItemList.map((item) => {
      item.linkType = "TREE";
      item.linkCode = body.strategyTreeCode;
      item.resultValue = item.resultValue * 100;
      item.fixedNum = item.fixedNum * 100;
      item.startNum = item.startNum * 100;
      if (item.endNum === "") {
        item.endNum = 2147483647;
      } else {
        item.endNum = item.endNum * 100;
      }
      delete item.id;
      delete item.code;
      delete item.num1;
      delete item.num2;
      delete item.num3;
    });
    body.strategyReplaceList = body.strategyReplaceList.filter(
      (item, index, self) =>
        index === self.findIndex((t) => t.strategyCode === item.strategyCode)
    );
    if (profitList.value.length) {
      body.strategyTreeProfitCode = profitList.value[0].profitFormCode;
    } else {
      body.strategyTreeProfitCode = "";
    }
    try {
      const data = await saveStrategyTree(body);
      ElMessage({
        message: "新增策略树成功",
        type: "success",
      });

      emit("close", body);
      submitLoading.value = false;
    } catch (e) {
      submitLoading.value = false;
    }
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

const addTableData = () => {
  const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
  if (tableData2.value.length) {
    let obj = {
      startNum: tableData2.value[tableData2.value.length - 1].endNum,
      num1: tableData2.value[tableData2.value.length - 1].endNum,
      endNum: tableData2.value[tableData2.value.length - 1].endNum,
      num2: tableData2.value[tableData2.value.length - 1].endNum,
      resultValue: tableData2.value[tableData2.value.length - 1].resultValue,
      num3: tableData2.value[tableData2.value.length - 1].resultValue,
      fixedNum: tableData2.value[tableData2.value.length - 1].fixedNum,
      num4: tableData2.value[tableData2.value.length - 1].fixedNum,
      dealTypeValue: tableData2.value[tableData2.value.length - 1].dealTypeValue,
      num5: tableData2.value[tableData2.value.length - 1].dealTypeValue,
      typeName: tableData2.value[tableData2.value.length - 1].typeName,
      num6: tableData2.value[tableData2.value.length - 1].typeName,
      flag: true,
      code: id,
    };

    tableData2.value.push(obj);
  } else {
    let obj = {
      startNum: 0,
      endNum: 0,
      resultValue: 0,
      num1: 0,
      num2: 0,
      num3: 0,
      num4: 0,
      num5: "GC_PROFIT_KEEP",
      num6: "保持不变",
      flag: true,
      code: id,
    };
    tableData2.value.push(obj);
  }
};
const editTable = (val, i) => {
  if (onlyready.value) return;
  val.isEdit = true;
  val.flag = true;
  val.num1 = val.startNum;
  val.num2 = val.endNum;
  val.num3 = val.resultValue;
  val.num4 = val.fixedNum;
  val.num5 = val.dealTypeValue;
  val.num6 = val.typeName;
};
const handleSelectionChange = (val) => {
  selection.value = val;
};

const delList = () => {
  selection.value.map((item) => {
    tableData2.value = tableData2.value.filter((i) => i.code != item.code);
  });
};

const cancel = (val, i) => {
  if (onlyready.value) return;
  if (val.isEdit) {
    val.flag = false;
  } else {
    tableData2.value.splice(i, 1);
  }
};
const saveTable = (val) => {
  val.startNum = val.num1;
  val.endNum = val.num2;
  val.resultValue = val.num3;
  val.fixedNum = val.num4;
  val.dealTypeValue = val.num5;
  val.typeName = val.num6;
  val.flag = false;
};
const del = (val, i) => {
  if (onlyready.value) return;
  tableData2.value = tableData2.value.filter((i) => i.code != val.code);
};

const copyTable = (val, i) => {
  if (onlyready.value) return;
  const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
  const obj = JSON.parse(JSON.stringify(val));
  obj.code = id;
  obj.flag = true;
  obj.num1 = obj.startNum;
  obj.num2 = obj.endNum;
  obj.num3 = obj.resultValue;
  obj.num4 = obj.fixedNum;
  obj.num5 = obj.dealTypeValue;
  obj.num6 = obj.typeName;
  delete obj.id;
  tableData2.value.splice(i + 1, 0, obj);
};
const saveProfit = (val) => {
  profitList.value = val;
  dialogFlag2.value = false;
};
if (props.product.length) {
  console.log(props.product);
  strategyTree.strategyTreeName = props.product[0].finishedProductName + "策略树";
  capitalize(strategyTree.strategyTreeName);
  saveProduct(props.product);
}
const typeList = ref([]);
const getTypeList = async () => {
  const res = await GlobalAPI.getGlobalList([16]);
  typeList.value = res.data;
};
const changeType = (val, row) => {
  console.log(val, row);
  typeList.value.forEach((i) => {
    if (i.globalKey === val) {
      row.num6 = i.globalValue;
    }
  });
};
const getArrangeTypeList = async () => {
  const res = await AbstractStrategyTreeAPI.getArrangeTypeList();
  let arr = [];
  Object.keys(res.data).forEach((item) => {
    arr.push({
      code: item,
      name: res.data[item],
    });
  });
  arrangeTypeList.value = arr;
};
getArrangeTypeList();
getTypeList();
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
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 100%;
  border-radius: 4px;
  padding: 0px 8px 3px;
}
</style>
