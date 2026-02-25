<template>
  <div class="app-container">
    <el-row justify="center">
      <el-col :span="24">
        <el-form
          ref="formRef"
          :label-width="100"
          :rules="rules"
          :model="form"
          label-position="right"
        >
          <el-row justify="space-between">
            <el-col :span="10">
              <el-form-item label="名称" prop="formulaName">
                <el-input
                  ref="formRefName"
                  v-model="form.formulaName"
                  :disabled="onlyready"
                  autofocus
                  maxlength="28"
                  show-word-limit
                  @input="capitalize"
                />
              </el-form-item>
              <el-form-item label="报价显示名" prop="formulaDisplayName" height="100px">
                <el-input
                  ref="formRefName"
                  v-model="form.formulaDisplayName"
                  :disabled="onlyready"
                  autofocus
                  maxlength="28"
                  show-word-limit
                />
              </el-form-item>
              <el-form-item label="分类" prop="formulaCateCode">
                <el-tree-select
                  v-model="form.formulaCateCode"
                  class="w-full"
                  :data="categories"
                  clearable
                  placeholder="请选择分类"
                  check-strictly
                  :disabled="onlyready"
                  :render-after-expand="false"
                />
              </el-form-item>
              <el-form-item label="排序" prop="sortNo">
                <el-input v-model="form.sortNo" :disabled="onlyready" />
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="编码" prop="formCode">
                <el-input
                  v-model="form.formulaCode"
                  placeholder="输入名称后自动填充"
                  maxlength="28"
                  show-word-limit
                >
                  <template #prepend> FT- </template>
                </el-input>
              </el-form-item>

              <el-form-item label="说明" prop="formulaDescription">
                <el-input
                  v-model="form.formulaDescription"
                  :disabled="onlyready"
                  type="textarea"
                />
              </el-form-item>
              <el-form-item label="是否启用" prop="curStatus">
                <el-radio-group v-model="form.curStatus" :disabled="onlyready">
                  <el-radio :label="0" size="large"> 启用 </el-radio>
                  <el-radio :label="-1" size="large"> 禁用 </el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item label="重量公式">
                <el-button
                  v-if="selctWeightFormula.length == 0"
                  @click="getref"
                  type="primary"
                  :disabled="onlyready"
                  >选择要关联的重量公式</el-button
                >
                <el-tag v-else class="ml-2" type="success" @click="open">{{
                  selctWeightFormula[0]?.formulaName
                }}</el-tag>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row justify="center">
            <el-col :span="24">
              <el-form-item label-width="">
                <div class="table-operations" />
                <div class="table-wrapper">
                  <el-tabs
                    v-model="activeName"
                    border-card
                    type="card"
                    class="tabmain"
                    @tab-change="handleChange"
                  >
                    <el-tab-pane
                      v-for="item in menuList"
                      :key="item.label"
                      :label="item.label"
                      :name="item.name"
                      :disabled="onlyready"
                    >
                      <div style="width: 100%; height: 350px">
                        <keep-alive>
                          <component
                            :is="item.components"
                            v-if="item.shown"
                            :key="item.label"
                            @addrow="addrow"
                            @addsym="addsym"
                            @delexpression="delexpression"
                            @upActualValue="upActualValue"
                          />
                        </keep-alive>
                      </div>
                    </el-tab-pane>
                  </el-tabs>
                </div>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </el-col>
    </el-row>
    <draggable v-model="formulaExpressList" item-key="id" class="box">
      <template #item="{ element }">
        <el-badge value="!" class="item" :hidden="element.color == null">
          <el-tag
            style="margin-right: 6px; margin-top: 5px"
            :class="element.background"
            :disable-transitions="false"
            @close="handleCloseTag(element, $index)"
            @mouseenter="gettag(element)"
            @mouseleave="deltag"
          >
            <span @dblclick="pushEdit(element)">{{ element.name }}</span>
            <span v-if="element.ActualValue" @dblclick.stop="editInput(element)"
              >({{ element.ActualValue.inputParamGroupName }})</span
            >
            <i v-show="element.flag && !onlyready" @click.stop="handleCloseTag(element)"
              >×</i
            >
          </el-tag>
        </el-badge>
      </template>
    </draggable>
    <el-row justify="center" class="mt-10">
      <el-button type="primary" style="width: 200px" @click="save"
        >提交</el-button
      ></el-row
    >
    <SelectRadioFormula
      v-if="weightFlag"
      :open="weightFlag"
      @save="saveWeight"
      @close="weightFlag = false"
      :defaultCodes="selctWeightFormula.map((i) => i.formulaCode)"
    ></SelectRadioFormula>
  </div>
</template>

<script setup name="addformula">
import { arrayToTree, addPropertyToTree } from "@/utils/dataProcess";
import GlobalAPI from "@/api/__generated__/Global";
import SelectRadioFormula from "@/components/SelectRadioFormula/index.vue";
import { ElMessage, ElButton, ElLink } from "element-plus";
import { useBottomBar, usePinyin } from "@/hooks";
import FormulaCombinationCategoryAPI from "@/api/__generated__/FormulaCombinationCategory";
import { useIndex } from "./use-index";
import { customPinyin, pinyin } from "pinyin-pro";
import { All } from "./components";
import formulaStore from "@/store/modules/formula";
import draggable from "vuedraggable";
import SaveData from "@/components/saveData/index.vue";
import {
  ref,
  reactive,
  defineEmits,
  onMounted,
  onBeforeUnmount,
  onActivated,
  onDeactivated,
} from "vue";
import Log from "@/components/Log";
import { useRoute, useRouter } from "vue-router";
import router from "@/router";
import FormulaTogetherAPI from "@/api/__generated__/FormulaTogether";
import External from "./components/External.vue";
import BoxVariables from "./components/BoxVariables.vue";
import Calculation from "./components/Calculation.vue";
import Customized from "./components/Customized.vue";
import FormEntry from "./components/FormEntry.vue";
import Functions from "./components/Functions.vue";
import PublicVariables from "./components/PublicVariables.vue";
import Formula from "./components/Formula.vue";
import CiteRel from "@/components/CiteRel/index.vue";
const route = useRoute();
const useroute = useRouter();

const { getCombinationById, getCombinationPage, saveCombination } = FormulaTogetherAPI;
const { getCombinationCategoryList } = FormulaCombinationCategoryAPI;

const categories = ref([]);
// 只能查看
const onlyready = ref(false);
const { getGlobalList } = GlobalAPI;
const state = reactive({});
const props = defineProps({});
const selectionFormula = ref([]);
const code = ref();
const { listForm, saveForm } = useIndex(state, props);
const form = reactive({
  formulaCode: "",
  formulaName: "",
  formulaCateCode: "",
  formulaDescription: "",
  formulaLinkAttrCode: "",
  formulaDisplayName: "",
  curStatus: 0,
  sortNo: 1,
  isDel: 0,
  updateVersion: 0,
  togetherWeightRel: {
    formulaCode: "",
    weightFormulaCode: "",
  },
  computationalFormula: "",
  formulaExpress: "",
  itemVOList: [],
});
const num = ref(0);
const selctWeightFormula = ref([]);
const firstEdit = ref(true);
const formulaExpressList = ref([]);
const delObJ = ref();
const weightFlag = ref(false);
const oldData = ref([]);
const parameterList = {
  GC_FP_BOX: {
    code: "intermediateBoxCode",
    list: "BoxVariablesList",
    name: "intermediateBoxName",
    typeName: "中间箱变量入参",
  },
  GC_FP_RANGE: {
    code: "rangeCode",
    list: "CustomizedList",
    name: "rangeName",
    typeName: "自定义区间入参",
    link: "/quotation/formulaStrategy/customInterval/editCustomInterval",
  },
  GC_FP_OUTSIDE: {
    code: "attrCode",
    list: "ExternalList",
    name: "attrName",
    typeName: "外部入参",
  },
  GC_FP_FORMULA: {
    code: "formulaCode",
    list: "FormulaList",
    name: "formulaName",
    typeName: "公式入参",
    link: "/quotation/formulaStrategy/formula/editformula",
  },
  GC_FP_FUNCTION: {
    code: "selfDefineFuncCode",
    list: "CustomFunList",
    name: "selfDefineFuncName",
    typeName: "自定义函数入参",
    link: "/quotation/dataSystem/function",
  },
  GC_FP_VARIABLE: {
    code: "publicVariableCode",
    list: "PublicVariablesList",
    name: "publicVariableName",
    typeName: "公共变量入参",
    link: "/quotation/formulaStrategy/commonVariable/editCommonVariableAppend",
  },
};
const Globl = ref([]);
//根据名称形成编码
const capitalize = (val) => {
  let code = pinyin(val, { pattern: "first", type: "array" }).join("");

  form.formulaCode = pinyin(code, {
    toneType: "none",
  })
    .replace(/\s/g, "")
    .toUpperCase();
};

onBeforeUnmount(() => {
  for (let key in formulaStore().$state) {
    formulaStore().$state[key] = oldData.value[key];
  }
});

const open = async () => {
  if (!onlyready.value) {
    weightFlag.value = true;
  }
};

const saveWeight = (selection) => {
  if (selection.length) {
    selctWeightFormula.value = selection;
  } else {
    selctWeightFormula.value = selection;
  }

  weightFlag.value = false;
};

const getref = () => {
  if (onlyready.value == false) {
    weightFlag.value = true;
  }
};
const gettag = (val) => {
  if (!onlyready.value) {
    delObJ.value = val;
    delObJ.value.flag = true;
    document.addEventListener("keydown", getkeycode);
  }
};
const getkeycode = (event) => {
  if (event.keyCode == 8) {
    if (delObJ.value) {
      handleCloseTag(delObJ.value);
      delObJ.value = null;
    }
  }
};
const deltag = () => {
  delObJ.value.flag = false;
  delObJ.value = null;
  window.removeEventListener("keydown", getkeycode);
};

//将运算字符添加到表达式
const addsym = (sym) => {
  let obj = {
    name: sym,
  };
  if (sym === "(" || sym === ")") {
    obj.background = "brackets";
  } else {
    obj.background = "sym";
  }

  const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
  obj.id = id;
  formulaExpressList.value.push(obj);
};
onMounted(async () => {
  //查看有没有保存的数据
  oldData.value = JSON.parse(JSON.stringify(formulaStore().$state));
  for (let key in formulaStore().$state) {
    formulaStore().$state[key] = [];
  }
});

oldData.value = JSON.parse(JSON.stringify(formulaStore().$state));
for (let key in formulaStore().$state) {
  formulaStore().$state[key] = [];
}

const chageitem = () => {
  formulaStore().CustomizedList.map((item) => {
    item.ActualValue = item.inputParamGroupVOS;
  });
  formulaStore().CalculationList.map((item) => {
    if (item.inputParamGroupVOS.length) {
      item.ActualValue = item.inputParamGroupVOS;
      item.priceFormList[0].attributelist.map((item2) => {
        item2.ActualValue = item.inputParamGroupVOS;
      });
    }
  });
  formulaStore().FormList.map((item) => {
    item.ActualValue = item.inputParamGroupVOS;
    if (item.inputParamGroupVOS.length) {
      item.attributelist.map((item2) => {
        item2.ActualValue = item.inputParamGroupVOS;
      });
    }
  });
  formulaStore().CustomFunList.map((item) => {
    item.ActualValue = item.inputParamGroupVOS;
  });
};
//将公式的表达式中的书名号去除并转成数组
const changearr = (str) => {
  const regex = /《[^《》]*》|\+|\*|\-|\/|\(|\)/g;
  const arr = str.match(regex).map((item) => item.replace(/《|》/g, ""));
  return arr;
};
const getClass = (i) => {
  let name = i.split("~");
  let background = "";
  if (name[0] == "(" || name[0] == ")") {
    background = "brackets";
  } else if (name[0] == "+" || name[0] == "-" || name[0] == "*" || name[0] == "/") {
    background = "sym";
  } else {
    background = name[0];
  }

  return background;
};
//显示入参在表达式中的使用次数
const echoData = (data) => {
  if (data.length > 0) {
    data.map((item) => {
      if (item.togetherItemType == "GC_FP_FORM") {
        formulaStore().FormList.map((i) => {
          if (item.togetherItemCode == i.formCode) {
            item.itemFormParamVOList.map((j) => {
              i.attributelist.map((k) => {
                if (k.attrCode == j.itemFormParamCode) {
                  k.count = j.count;
                }
              });
            });
          }
        });
      } else if (item.togetherItemType == "GC_FP_MODEL") {
        formulaStore().CalculationList.map((i) => {
          if (item.togetherItemCode == i.formModelCode) {
            item.itemFormParamVOList.map((j) => {
              i.priceFormList[0].attributelist.map((k) => {
                if (k.attrCode == j.itemFormParamCode) {
                  k.count = j.count;
                }
              });
            });
          }
        });
      } else {
        formulaStore()[parameterList[item.togetherItemType].list].map((i) => {
          if (item.togetherItemCode == i[parameterList[item.togetherItemType].code]) {
            i.count = item.count;
          }
        });
      }
    });
  }
};
//添加到表达式
const addrow = (row, type) => {
  let obj = {};
  if (type == "GC_FP_FORM") {
    obj.ActualValue = row.selectActualValue;
    obj.name = row.attrName;

    obj.parentCode = row.formCode;
    obj.code = row.attrCode;
    if (row.originMaterialSpuCode) {
      obj.originMaterialSpuCode = row.originMaterialSpuCode;
    }
    let arr = formulaExpressList.value.filter((i) => i.parentCode == row.formCode);

    if (arr.length) {
      if (arr[0].ActualValue) {
        if (row.selectActualValue == undefined) {
          row.count -= 1;

          return ElMessage.error(
            "当前公式存在与当前入参不符的属性项，请先删除之前的数据再添加"
          );
        }
      } else {
        if (row.selectActualValue) {
          row.count -= 1;
          return ElMessage.error(
            "当前公式存在与当前入参不符的属性项，请先删除之前的数据再添加"
          );
        }
      }
    }
  } else if (type == "GC_FP_MODEL") {
    obj.name = row.attrName;
    obj.ActualValue = row.selectActualValue;
    obj.parentCode = row.formModelCode;
    obj.code = row.attrCode;
    let arr = formulaExpressList.value.filter((i) => i.parentCode == row.formModelCode);
    if (arr.length) {
      if (arr[0].ActualValue) {
        if (row.selectActualValue == undefined) {
          row.count -= 1;
          return ElMessage.error(
            "当前公式存在与当前入参不符的属性项，请先删除之前的数据再添加"
          );
        }
      } else {
        if (row.selectActualValue) {
          row.count -= 1;
          return ElMessage.error(
            "当前公式存在与当前入参不符的属性项，请先删除之前的数据再添加"
          );
        }
      }
    }
  } else {
    obj.code = row[parameterList[type].code];
    if (row.selectActualValue) {
      obj.name = row[parameterList[type].name];

      obj.ActualValue = row.selectActualValue;
    } else {
      obj.name = row[parameterList[type].name];
    }
  }

  obj.background = type;
  const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
  obj.id = id;
  obj.flag = false;

  formulaExpressList.value.push(obj);
};

//删除表达式
const handleCloseTag = (element) => {
  formulaExpressList.value = formulaExpressList.value.filter(
    (item) => item.id != element.id
  );

  if (element.background == "GC_FP_FORM") {
    formulaStore().FormList.map((item) => {
      item.attributelist.map((item2) => {
        if (item2.attrCode == element.code) {
          item2.count -= 1;
        }
      });
    });
  } else if (element.background == "GC_FP_MODEL") {
    formulaStore().CalculationList.map((item) => {
      item.priceFormList[0].attributelist.map((item2) => {
        if (item2.attrCode == element.code) {
          item2.count -= 1;
        }
      });
    });
  } else {
    let arr = Object.keys(parameterList);
    let newArr = arr.filter((i) => i == element.background);
    if (newArr.length) {
      formulaStore()[parameterList[element.background].list].map((item) => {
        if (item[parameterList[element.background].code] == element.code) {
          item.count -= 1;
        }
      });
    }
  }
};
//修改实际入参
const upActualValue = (val, type) => {
  let arr = formulaExpressList.value.filter((item) => item.ActualValue != null);
  if (type == "GC_FP_RANGE") {
    arr.map((item) => {
      if (item.code == val.rangeCode) {
        if (val.ActualValue.length == 0) {
          item.color = "red";
        } else if (val.ActualValue.length == 1) {
          item.ActualValue = val.ActualValue[0];
          item.name = item.name.replace(/\([^)]*\)/g, "");
          item.name = item.name + `(${item.ActualValue.inputParamGroupName})`;
          delete item.color;
        } else {
          let newArr = val.ActualValue.filter(
            (i) => i.inputParamGroupCode === item.ActualValue.inputParamGroupCode
          );
          if (newArr.length == 0) {
            item.color = "red";
          } else {
            delete item.color;
          }
        }
      }
    });
  } else if (type == "GC_FP_FUNCTION") {
    arr.map((item) => {
      if (item.code == val.selfDefineFuncCode) {
        if (val.ActualValue.length == 0) {
          item.color = "red";
        } else if (val.ActualValue.length == 1) {
          item.ActualValue = val.ActualValue[0];
          item.name = item.name.replace(/\([^)]*\)/g, "");
          item.name = item.name + `(${item.ActualValue.inputParamGroupName})`;
          delete item.color;
        } else {
          let newArr = val.ActualValue.filter(
            (i) => i.inputParamGroupCode === item.ActualValue.inputParamGroupCode
          );
          if (newArr.length == 0) {
            item.color = "red";
          } else {
            delete item.color;
          }
        }
      }
    });
  } else if (type == "GC_FP_FORM") {
    arr.map((item) => {
      if (item.parentCode == val.formCode) {
        val.attributelist.map((item2) => {
          if (item.code == item2.attrCode) {
            if (item2.ActualValue.length == 0) {
              item.color = "red";
            } else if (item2.ActualValue.length == 1) {
              item.ActualValue = item2.ActualValue[0];
              item.name = item.name.replace(/\([^)]*\)/g, "");
              item.name = item.name + `(${item.ActualValue.inputParamGroupName})`;
              delete item.color;
            } else {
              let newArr = item2.ActualValue.filter(
                (i) => i.inputParamGroupCode === item.ActualValue.inputParamGroupCode
              );
              if (newArr.length == 0) {
                item.color = "red";
              } else {
                delete item.color;
              }
            }
          }
        });
      }
    });
  } else if (type == "GC_FP_MODEL") {
    arr.map((item) => {
      if (item.parentCode == val.formModelCode) {
        val.priceFormList[0].attributelist.map((item2) => {
          if (item.code == item2.attrCode) {
            if (item2.ActualValue.length == 0) {
              item.color = "red";
            } else if (item2.ActualValue.length == 1) {
              item.ActualValue = item2.ActualValue[0];
              item.name = item.name.replace(/\([^)]*\)/g, "");
              item.name = item.name + `(${item.ActualValue.inputParamGroupName})`;
              delete item.color;
            } else {
              let newArr = item2.ActualValue.filter(
                (i) => i.inputParamGroupCode === item.ActualValue.inputParamGroupCode
              );
              if (newArr.length == 0) {
                item.color = "red";
              } else {
                delete item.color;
              }
            }
          }
        });
      }
    });
  }
};

const delexpression = (val, type) => {
  if (type == "GC_FP_FORM") {
    val.map((item) => {
      formulaExpressList.value = formulaExpressList.value.filter(
        (i) => i.parentCode != item.formCode
      );
    });
  } else if (type == "GC_FP_MODEL") {
    val.map((item) => {
      formulaExpressList.value = formulaExpressList.value.filter(
        (i) => i.parentCode != item.formModelCode
      );
    });
  } else {
    val.map((item) => {
      formulaExpressList.value = formulaExpressList.value.filter(
        (i) => i.code != item[parameterList[type].code]
      );
    });
  }
};

//将表达式转成后端需要的样子
const getComputa = () => {
  let str = "";

  formulaExpressList.value.map((item) => {
    if (item.background == "GC_FP_FORM") {
      if (item.ActualValue) {
        str =
          str +
          `《GC_FP_FORM~${item.parentCode}~${item.code}~${item.ActualValue.inputParamGroupCode}》`;
      } else {
        str = str + `《GC_FP_FORM~${item.parentCode}~${item.code}》`;
      }
    } else if (item.background == "GC_FP_MODEL") {
      if (item.ActualValue) {
        str =
          str +
          `《GC_FP_MODEL~${item.parentCode}~${item.code}~${item.ActualValue.inputParamGroupCode}》`;
      } else {
        str = str + `《GC_FP_MODEL~${item.parentCode}~${item.code}}》`;
      }
    } else if (item.background == "sym" || item.background == "brackets") {
      str = str + `${item.name}`;
    } else {
      if (item.ActualValue) {
        str =
          str +
          `《${item.background}~${item.code}~${item.ActualValue.inputParamGroupCode}》`;
      } else {
        str = str + `《${item.background}~${item.code}》`;
      }
    }
  });

  return str;
};
async function init() {
  const res = await getCombinationCategoryList();
  const tree = arrayToTree(res.data, "cateCode");
  addPropertyToTree(tree, "cateName", "cateCode");
  categories.value = tree;
}

const rules = reactive({
  formulaName: [
    {
      required: true,
      message: "缺少名称",
      trigger: "blur",
    },
  ],
  formulaCateCode: [
    {
      required: true,
      message: "缺少分类",
      trigger: "blur",
    },
  ],
  formulaCode: [
    {
      required: true,
      message: "缺少编码",
      trigger: "blur",
    },
  ],
});
//将入参数据处理成后端需要的样子
const processingData = (data, form) => {
  let arr = [];
  for (let key in data) {
    if (data[key].length > 0) {
      if (key == "FormList") {
        data[key].map((item, index) => {
          let data = {
            formulaCode: form.formulaCode,
            togetherItemCode: item.formCode,
            togetherItemType: "GC_FP_FORM",
            count: 0,
            togetherItemName: item.formName,
            togetherItemTypeName: "表单入参",
            itemFormParamVOList: [],
            itemInputParamVOList: [],
          };

          if (item.ActualValue) {
            item.ActualValue.map((i) => {
              let obj = {
                formulaCode: form.formulaCode,
                togetherItemCode: item.formCode,
                togetherItemType: "GC_FP_FORM",
                itemInputParamCode: i.inputParamGroupCode,
                itemInputParamName: i.inputParamGroupName,
                formulaName: form.formulaName,
                togetherItemName: item.formName,
                inputParamGroupVO: i,
                togetherItemTypeName: "表单入参",
              };
              data.itemInputParamVOList.push(obj);
            });
          }
          item?.attributelist.map((i) => {
            let datalie = {
              formulaCode: form.formulaCode,
              togetherItemCode: item.formCode,
              togetherItemType: "GC_FP_FORM",
              itemFormParamCode: i.attrCode,
              count: i.count ? i.count : 0,
              togetherItemName: form.formulaCode,
              listOfChildItems: i.attrName,
              togetherItemTypeName: "表单入参",
            };
            data.itemFormParamVOList.push(datalie);
          });
          arr.push(data);
        });
      } else if (key == "CalculationList") {
        data[key].map((item) => {
          let data = {
            formulaCode: form.formulaCode,
            togetherItemCode: item.formModelCode,
            togetherItemType: "GC_FP_MODEL",
            count: 0,
            togetherItemName: item.formModelName,
            togetherItemTypeName: "计算模型",
            itemFormParamVOList: [],
            itemInputParamVOList: [],
          };
          if (item.ActualValue?.length > 0) {
            item.ActualValue.map((i) => {
              let obj = {
                formulaCode: form.formulaCode,
                togetherItemCode: item.formModelCode,
                togetherItemType: "GC_FP_MODEL",
                itemInputParamCode: i.inputParamGroupCode,
                itemInputParamName: i.inputParamGroupName,
                formulaName: form.formulaName,
                togetherItemName: item.formModelName,
                inputParamGroupVO: i,
                togetherItemTypeName: "计算模型",
              };
              data.itemInputParamVOList.push(obj);
            });
          }
          item?.priceFormList[0].attributelist.map((k) => {
            let datalie = {
              formulaCode: form.formulaCode,
              togetherItemCode: item.formModelCode,
              togetherItemType: "GC_FP_MODEL",
              itemFormParamCode: k.attrCode,
              count: k.count ? k.count : 0,
              togetherItemName: item.formModelName,
              listOfChildItems: k.attrName,
              togetherItemTypeName: "计算模型",
            };
            data.itemFormParamVOList.push(datalie);
          });
          arr.push(data);
        });
      } else {
        Object.keys(parameterList).forEach(function (q) {
          if (key == parameterList[q].list) {
            data[key].map((item) => {
              let data = {
                formulaCode: form.formulaCode,
                togetherItemCode: item[parameterList[q].code],
                togetherItemType: q,
                count: item.count ? item.count : 0,
                togetherItemName: item[parameterList[q].name],
                togetherItemTypeName: parameterList[q].typeName,
                itemFormParamVOList: [],
                itemInputParamVOList: [],
              };
              if (item.ActualValue?.length > 0) {
                item.ActualValue.map((i) => {
                  let obj = {
                    formulaCode: form.formulaCode,
                    togetherItemCode: item[parameterList[q].code],
                    togetherItemType: q,
                    itemInputParamCode: i.inputParamGroupCode,
                    itemInputParamName: i.inputParamGroupName,
                    formulaName: form.formulaName,
                    togetherItemName: item[parameterList[q].name],
                    inputParamGroupVO: i,
                    togetherItemTypeName: parameterList[q].typeName,
                  };
                  data.itemInputParamVOList.push(obj);
                });
              }
              arr.push(data);
            });
          }
        });
      }
    }
  }
  return arr;
};

const getGloba = async () => {
  const data = await getGlobalList([6]);
  Globl.value = data;
};

getGloba();
const menuList = reactive([
  { label: "全部", name: "ALL", components: markRaw(All), shown: true },
  {
    label: "外部入参",
    name: "External",
    components: markRaw(External),
    shown: false,
  },
  {
    label: "表单入参",
    name: "FormEntry",
    components: markRaw(FormEntry),
    shown: false,
  },
  {
    label: "计算模型 ",
    name: "Calculation",
    components: markRaw(Calculation),
    shown: false,
  },
  {
    label: "公式入参",
    name: "Formula",
    components: markRaw(Formula),
    shown: false,
  },
  {
    label: "公共变量",
    name: "Public",
    components: markRaw(PublicVariables),
    shown: false,
  },
  {
    label: "自定义区间",
    name: "Custom",
    components: markRaw(Customized),
    shown: false,
  },
  {
    label: "中间箱变量",
    name: "Middle",
    components: markRaw(BoxVariables),
    shown: false,
  },
  {
    label: "自定义函数",
    name: "CustomFun",
    components: markRaw(Functions),
    shown: false,
  },
]);
const activeName = ref("ALL");
const formRef = ref(null);
const loadSetupDialog = ref(false);
const submitLoading = ref(false);

// 表单名称
const formRefName = ref();

const handleChange = (val) => {
  menuList.forEach((item) => {
    item.shown = item.name === val;
  });
};

// 当页面为详情的状况下 下面的按钮不给它

const isAdd = ref(false);

const formStore = ref();
const editStore = ref();
onDeactivated(() => {
  if (isAdd.value) {
    formStore.value = JSON.parse(JSON.stringify(formulaStore().$state));
    for (let key in formulaStore().$state) {
      formulaStore()[key] = [];
    }
  } else {
    editStore.value = JSON.parse(JSON.stringify(formulaStore().$state));
    for (let key in formulaStore().$state) {
      formulaStore()[key] = [];
    }
  }
});
const emit = defineEmits(["on-submit"]);

function saveSetup() {
  form.selctWeightFormula = selctWeightFormula.value;
  form.data = formulaStore().$state;
  form.box = formulaExpressList.value;
  localStorage.setItem("formula", JSON.stringify(form));
  ElMessage({
    showClose: true,
    message: "保存成功",
    type: "success",
  });
}

async function save() {
  const valid = await formRef.value.validate();

  if (!valid) return false;
  let arr = formulaExpressList.value.filter((i) => i.color != null);
  if (arr.length) return ElMessage.error("请确保公式表达式中的实际入参有效");
  let body = deepClone(form);
  if (body.formulaCode.includes("FT-")) {
  } else {
    body.formulaCode = "FT-" + body.formulaCode;
  }
  body.itemVOList = [];
  body.formulaExpress = getComputa();
  body.computationalFormula = "";
  if (selctWeightFormula.value.length) {
    body.togetherWeightRel = {};
    body.togetherWeightRel.formulaCode = body.formulaCode;
    body.togetherWeightRel.weightFormulaCode = selctWeightFormula.value[0].formulaCode;
  } else {
    body.togetherWeightRel = null;
  }

  body.itemVOList = processingData(formulaStore().$state, body);

  const res = await saveCombination(body);
  if (res.code == 200) {
    ElMessage.success("添加成功");
    emit("close", body);
  }
}

//提取保存的数据
function loadSetup(data) {
  selctWeightFormula.value = data.selctWeightFormula;
  formulaExpressList.value = data.box;
  formulaStore().$state = data.data;
  form.formulaCode = data.formulaCode;
  form.formulaName = data.formulaName;
  form.formulaCateCode = data.formulaCateCode;
  form.formulaDescription = data.formulaDescription;
  form.formulaDisplayName = data.formulaDisplayName;
  form.curStatus = data.curStatus;
  form.sortNo = data.sortNo;
  form.togetherWeightRel = data.togetherWeightRel;
  form.isDel = data.isDel;
  form.updateVersion = data.updateVersion;
  // localStorage.removeItem('formula')
  loadSetupDialog.value = false;
}
function deepClone(obj) {
  // 首先检查如果 obj 是 null 或不是对象，则直接返回它本身
  if (obj === null || typeof obj !== "object") {
    return obj;
  }

  // 根据 obj 的类型创建一个新的空对象或数组
  const clone = Array.isArray(obj) ? [] : {};

  // 遍历原始对象的所有属性
  for (const key in obj) {
    if (Object.hasOwnProperty.call(obj, key)) {
      // 递归调用 deepClone 来复制属性值
      clone[key] = deepClone(obj[key]);
    }
  }

  return clone;
}
const pushEdit = async (val) => {
  let arr = ["GC_FP_OUTSIDE", "GC_FP_BOX"];
  if (arr.indexOf(val.background) != -1) return false;
  if (val.background == "GC_FP_MODEL") {
    window.open(
      "/quotation/formulaStrategy/formCalculationModel/modelseditAppend?code=" +
        val.parentCode
    );
  } else if (val.background == "GC_FP_FORM") {
    if (val.originMaterialSpuCode) {
      window.open(
        "/quotation/priceParameter/addMaterial?row=" + val.originMaterialSpuCode
      );
    } else {
      window.open("/quotation/formulaStrategy/form/editform?code=" + val.parentCode);
    }
  } else if (val.background == "GC_FP_VARIABLE") {
    const body = {
      page: 1,
      pageSize: 20,
      conditions: val.code,
      code: "",
      category: [],
      type: "",
      togetherType: "",
      orgCode: "",
    };
    const res = await FormulaTogetherAPI.getVariable(body);
    window.open(
      "/quotation/formulaStrategy/commonVariable/editCommonVariableAppend?row=" +
        JSON.stringify(res.data.records[0])
    );
  } else {
    window.open(parameterList[val.background].link + "?code=" + val.code);
  }
};
const editInput = (val) => {
  window.open(
    "/quotation/formulaStrategy/actualInput/actualInputEdit?code=" +
      val.ActualValue.inputParamGroupCode
  );
};
init();
</script>

<style lang="scss" scoped>
:root {
  --my-cursor: pointer;
}

.append-header {
  display: flex;
  align-items: center;

  .el-icon {
    font-size: 1.3rem;
    margin-right: 8px;
    cursor: pointer;
  }
}

.form-content {
  display: flex;
}
.attribute-type-container {
  // border: 1px solid #cccccc;
  // padding: 14px 40px;
}
.table-operations {
  width: 100%;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin-bottom: 8px;
  > * {
    margin-left: 10px;
  }
}
.row-operations {
  > * {
    margin-right: 8px;
  }
}
:deep(.el-form-item__content) {
  margin-left: 0px !important;
}

.multi-default {
  border: 1px solid #cccccc;
  padding: 4px 12px;
  border-radius: 4px;
  width: 100%;
  min-height: 32px;
  > * {
    margin-right: 6px;
  }
}
:deep(.el-table__header) {
  width: 100% !important;
}
.table-wrapper {
  width: 100%;
  .tabmain {
    :deep(.el-tabs__item:first-child) {
      width: 150px;
      text-align: center;
    }
  }
}
.el-tag.is-closable {
  padding-right: 5px;
  margin-bottom: 10px;
  margin-right: 10px;
}
.cell .el-tag {
  margin-right: 5px;
  margin-bottom: 5px;
}
:deep(.el-main) {
  padding: 0;
}

:deep(.el-tabs__nav) {
  display: flex;
  white-space: nowrap;
  position: relative;
  transition: transform var(--el-transition-duration);
  float: left;
  justify-content: space-around;
  width: 100%;
  z-index: calc(var(--el-index-normal) + 1);
}
:deep(.el-tabs__item) {
  width: 134px !important;
}

.box {
  width: 100%;
  height: 150px;
  border: 1px solid rgba(209, 213, 219, 0.7);

  position: relative;
  overflow: auto;

  .el-tag {
    font-size: 18px;
  }
  .GC_FP_FORMULA {
    background-color: #00b271;
    color: #fff;
  }
  .GC_FP_RANGE {
    background-color: #8080c0;
    color: #fff;
  }
  .GC_FP_VARIABLE {
    background-color: #e8d098;
    color: #fff;
  }
  .GC_FP_BOX {
    background-color: #336699;
    color: #fff;
  }
  .GC_FP_FUNCTION {
    background-color: #6699cc;
    color: #fff;
  }
  .GC_FP_FORM {
    background-color: #66cccc;
    color: #fff;
  }
  .GC_FP_MODEL {
    background-color: #479ac7;
    color: #fff;
  }
  .GC_FP_OUTSIDE {
    background-color: #adbac4;

    color: #fff;
  }
  .sym {
    width: 30px;
    color: #333;
    background-color: #d591a4;
  }
  .brackets {
    width: 30px;
    color: #333;
    background: #88ada6;
  }
  .span {
    padding: 3px 10px;
    display: inline-block;
    height: 30px;
    border-radius: 5px;
    color: #fff;
    margin: 5px 10px;
    white-space: nowrap;
    font-size: 12px;
    line-height: 27px;
    text-align: center;
    overflow: visible;
    position: relative;
    .icon {
      width: 12px;
      height: 12px;
      font-size: 20px;
      position: absolute;
      top: -12px;
      right: -3px;
      color: #333;
      cursor: pointer;
      display: none;
    }
  }
  .span:hover {
    cursor: --my-cursor;
    .icon {
      display: inline-block;
    }
  }
}

.selected-attrs {
  display: flex;
  span {
    font-weight: bold;
  }
  div {
    margin-left: 10px;
  }
}

:deep(.checkbox) {
  .el-checkbox {
    display: none;
  }
}
.btn {
  cursor: pointer;
}
.el-tag {
  cursor: pointer;
  height: 24px;
  line-height: 24px;
  position: relative;
  padding: 0 24px;
  i {
    position: absolute;
    color: red;
    font-size: -16px;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    line-height: 16px;
    margin-left: 4px;
    margin-top: 4px;
    padding-left: 1px;
  }
}
.el-tag i:hover {
  background-color: #165dff;
}
</style>
