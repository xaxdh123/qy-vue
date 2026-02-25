<template>
  <el-dialog
    :model-value="props.open"
    :title="objvalue.rowId !== undefined ? '编辑' : '新增'"
    destroy-on-close
    draggable
    @closed="emit('close')"
  >
    <Fragment>
      <el-form
        v-for="item in allList"
        :key="item"
        :label-width="120"
        :model="item"
        class="formtableborder"
      >
        <el-row :gutter="20">
          <el-col :span="10">
            <el-form-item label="选择参数" prop="rangeFormParam">
              <el-select
                v-model="item.rangeFormParam"
                style="width: 100%"
                placeholder="请选择参数"
              >
                <el-option
                  v-for="cate in selectArr"
                  :key="cate"
                  :label="cate"
                  :value="cate"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item label="条件判断类型" prop="condType">
              <el-select
                v-model="item.condType"
                style="width: 100%"
                placeholder="请选择条件类型"
                @change="(value) => restfromvalue(value, item)"
              >
                <el-option
                  v-for="cate in conditionType"
                  :key="cate.globalKey"
                  :label="cate.globalValue"
                  :value="cate.globalKey"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- 文本匹配 -->
        <el-row v-if="item.condType === 'GC_COND_TEXT'" :gutter="20">
          <el-col :span="12">
            <el-form-item label="匹配值" prop="matchText">
              <el-input v-model="item.matchText" />
            </el-form-item>
          </el-col>
        </el-row>
        <!-- 属性匹配 -->
        <el-row v-show="item.condType === 'GC_COND_ATTR'" :gutter="20">
          <el-col :span="12">
            <el-form-item label="匹配值" prop="matchAttrCode">
              <!-- <el-link
                type="primary"
                @click="openMatchAttrCodeDialog(item, true)"
              >
                {{ item.matchAttrCode ? item.matchAttrCodeName : '添加' }}
              </el-link> -->
              <div class="content-wrapper">
                <span v-if="item.matchAttrCode">
                  <el-tag style="margin-right: 4px">
                    {{ item.matchAttrCodeName }}
                  </el-tag>
                  <el-button
                    size="small"
                    type="primary"
                    @click="openMatchAttrCodeDialog(item, true)"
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
                    @click="openMatchAttrCodeDialog(item, true)"
                    class="ml-1"
                  >
                    添加
                  </el-button>
                </span>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- 数字区间 -->
        <el-row v-show="item.condType === 'GC_COND_RANGE'" :gutter="20">
          <el-form-item label="范围值" prop="matchRangeStart">
            <el-col :span="11" class="pl-0">
              <el-input-number
                v-model="item.matchRangeStart"
                :span="11"
                style="width: 100%"
                label="匹配的起步数字"
                placeholder="输入匹配的起步数字"
                :controls="false"
                :precision="5"
                type="number"
              />
            </el-col>
            <el-col class="line text-center" :span="2"> - </el-col>
            <el-col :span="11">
              <el-input-number
                v-model="item.matchRangeStop"
                style="width: 100%"
                label="匹配的结束数字"
                placeholder="输入匹配的结束数字"
                :controls="false"
                :precision="5"
                type="number"
              />
            </el-col>
          </el-form-item>
        </el-row>
        <!-- 属性数值 -->
        <el-row v-show="item.condType === 'GC_COND_VALUE'" :gutter="20">
          <el-form-item label="匹配值" prop="matchAttrValue">
            <div class="content-wrapper">
              <span v-if="item.matchAttrValue">
                <el-tag style="margin-right: 4px">
                  {{ item.matchAttrValueName }}
                </el-tag>
                <el-button
                  size="small"
                  type="primary"
                  @click="openMatchAttrCodeDialog(item, false)"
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
                  @click="openMatchAttrCodeDialog(item, false)"
                  class="ml-1"
                >
                  添加
                </el-button>
              </span>
            </div>
          </el-form-item>
        </el-row>
        <el-row v-show="item.condType === 'GC_COND_PARAM'" :gutter="20">
          <el-row style="width: 100%"
            ><el-form-item
              label="选择符号"
              prop="rangeFormSymbol"
              style="margin-left: 20px"
            >
              <el-select
                v-model="item.rangeFormSymbol"
                class="m-2"
                placeholder="请选择符号"
              >
                <el-option
                  v-for="item in symbolList"
                  :key="item.globalKey"
                  :label="item.globalValue"
                  :value="item.globalKey"
                />
              </el-select> </el-form-item
          ></el-row>
          <el-row>
            <el-form-item
              label="选择参数"
              prop="rangeFromOtherParam"
              style="margin-left: 20px"
            >
              <el-select
                v-model="item.rangeFromOtherParam"
                placeholder="请选择参数"
                @change="changesym(item)"
              >
                <el-option
                  v-for="cate in selectArr"
                  :key="cate"
                  :label="cate"
                  :value="cate"
                /> </el-select></el-form-item
          ></el-row>
        </el-row>
        <el-button
          class="buttonPosition"
          type="danger"
          :icon="Delete"
          circle
          @click="delthis(item)"
        />
      </el-form>
      <el-form-item>
        <el-button
          class="order-last"
          type="primary"
          @click="addform"
          style="margin: 0 20px"
        >
          新增
        </el-button>
        <div />
      </el-form-item>

      <el-row style="margin-left: 20px">
        <el-col :span="5">
          <el-form-item label="结果" prop="resultType" class="label">
            <el-select
              v-model="state.resultType"
              class="m-2"
              placeholder="选择分类"
              @change="(value) => restfromType(value)"
            >
              <el-option
                v-for="cate in resType"
                :key="cate.globalKey"
                :label="cate.globalValue"
                :value="cate.globalKey"
                :disabled="cate.flag"
              />
            </el-select>
          </el-form-item>
        </el-col>

        <el-col :span="7" v-if="state.resultType == 'GC_RT_VALUE'">
          <el-form-item label="固定值" prop="resultValue">
            <el-input-number
              v-model="state.resultValue"
              :controls="false"
              :precision="2"
              type="number"
            />
          </el-form-item>
        </el-col>
        <el-col :span="15" v-if="tableFlag">
          <el-select
            v-model="formulaType"
            class="m-2"
            placeholder="请选择类型"
            size="default"
            v-if="tableFlag"
          >
            <el-option
              v-for="item in formulaTypeList"
              :key="item.globalKey"
              :label="item.globalValue"
              :value="item.globalKey"
            />
          </el-select>
          <el-button style="float: right" type="danger" @click="delList"
            >批量删除</el-button
          >
          <el-button
            type="primary"
            @click="openResCodeDialog()"
            style="float: right; margin-right: 20px"
            >选择公式</el-button
          >
        </el-col>
      </el-row>
      <el-table
        ref="multipleTableRef"
        :data="tableData"
        style="width: 90%; margin: 0 auto; margin-bottom: 20px"
        v-if="tableFlag"
        @selection-change="handleSelectionChange"
        border
      >
        <el-table-column type="selection" width="55" />
        <el-table-column label="编码" width="120" property="formulaCode" />

        <el-table-column property="formulaName" label="名称" width="120" />
        <el-table-column
          property="formulaDescription"
          label="说明"
          show-overflow-tooltip
        />
        <el-table-column property="address" label="操作"
          ><template #default="{ row }">
            <span @click="edit(row)" class="btn">编辑</span>
          </template></el-table-column
        >
      </el-table>

      <el-row class="flex justify-between">
        <div class="order-last">
          <el-button type="primary" @click="confirm"> 确定 </el-button>
          <el-button @click="emit('close')"> 取消 </el-button>
        </div>
        <div />
      </el-row>
    </Fragment>
  </el-dialog>
  <SelectAttribute
    v-if="setAttributeOpen"
    :open="setAttributeOpen"
    :selection1="[]"
    :attobj="attobj"
    :none-select="selectmode"
    @add-attribute="handleAddAttributes"
    @close="setAttributeOpen = false"
  />
  <Dialog
    v-if="setResOpen"
    :open="setResOpen"
    :category="FormulaCombinationCategoryAPI.getCombinationCategoryList"
    :categoryFormatter="['cateName', 'cateCode']"
    :query="FormulaTogetherAPI.getCombinationPage"
    :tagName="'formulaName'"
    :mainKey="'formulaCode'"
    :selection="'multi'"
    :title="'选择公式'"
    @close="setResOpen = false"
    @submit="handleAddSet"
    :selected="tableData"
    :append="true"
  >
    <template v-slot:cols>
      <el-table-column label="编码" property="formulaCode" />

      <el-table-column property="formulaName" label="名称" />
      <el-table-column property="formulaDescription" label="说明" />

      <el-table-column label="操作">
        <template #default="{ row }"
          ><span @click="editFormula(row)" class="btn">编辑</span></template
        >
      </el-table-column>
    </template>
    <template #dialog="{ state, getData }">
      <el-dialog
        v-model="state.dialogOpen"
        @close="state.dialogOpen = false"
        width="1200px"
        titel="新增公式"
        append-to-body="true"
        ><Addformula
          v-if="state.dialogOpen"
          @close="
            () => {
              state.dialogOpen = false;
              getData;
            }
          "
        ></Addformula
      ></el-dialog>
    </template>
  </Dialog>
</template>

<script setup>
import { Delete } from "@element-plus/icons-vue";
import {
  FormulaCombinationCategoryAPI,
  FormulaTogetherAPI,
} from "@/api/__generated__/index.ts";
import { useIndex } from "./use-index";
import SelectAttribute from "./SelectAttribute.vue";
import SelectRes from "./SelectRes.vue";

import { useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import Addformula from "@/components/AddFormula/addformula.vue";
import Dialog from "@qiyin/components/Dialog";
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  objvalue: {
    type: Object,
  },
  selectArr: {
    type: Array,
  },
  copyFlag: {
    type: Boolean,
    default: false,
  },
});
const router = useRouter();
const emit = defineEmits(["close", "add-table"]);

// eslint-disable-next-line prefer-const
let state = reactive({
  resultType: "GC_RT_VALUE", // 条件的结果类型
  resultCode: "", // 匹配结果的关联编码
  resultName: "", // 匹配结果的关联编码名称
  resultValue: "", // 匹配结果的固定值
  sortNo: 1, // 排序
});
const { GlobalAPI, RangeFormAPI } = useIndex(state, props);
const setAttributeOpen = ref(false);
const setResOpen = ref(false);
const restfromvalue = (value, item) => {
  switch (value) {
    case "GC_COND_ATTR": // 如果值为属性匹配 清空其他的值
      item.matchRangeStart = "";
      item.matchRangeStop = "";
      item.matchText = "";
      item.matchAttrValue = "";
      item.rangeFromOtherParam = "";
      item.rangeFormSymbol = "";
      // item.matchAttrCodeList = []
      break;
    case "GC_COND_TEXT": // 如果值为文本匹配 清空其他的值
      item.matchRangeStart = "";
      item.matchRangeStop = "";
      item.matchAttrCode = "";
      item.matchAttrValue = "";
      item.rangeFromOtherParam = "";
      item.rangeFormSymbol = "";
      break;
    case "GC_COND_RANGE": // 如果值为数字区间 清空其他的值
      item.matchText = "";
      item.matchAttrCode = "";
      item.matchAttrValue = "";
      item.rangeFromOtherParam = "";
      item.rangeFormSymbol = "";
      break;
    case "GC_COND_VALUE": // 如果值为属性数值 清空其他的值
      item.matchText = "";
      item.matchAttrCode = "";
      item.matchRangeStart = "";
      item.matchRangeStop = "";
      item.rangeFromOtherParam = "";
      item.rangeFormSymbol = "";
      break;
    case "GC_COND_PARAM": // 如果值为入参比较 清空其他的值
      item.matchText = "";
      item.matchAttrCode = "";
      item.matchRangeStart = "";
      item.matchRangeStop = "";
      item.matchAttrValue = "";
      break;
    default:
      item.matchText = "";
      item.matchAttrCode = "";
      item.matchRangeStart = "";
      item.matchRangeStop = "";
      item.matchAttrValue = "";
      item.rangeFromOtherParam = "";
      item.rangeFormSymbol = "";
  }
};

// 属性匹配或者属性数组的值
const attobj = ref({});
// 切换表格框为选择框的模式 还是 关闭表格选择框 右侧内容列表的checkbook的模式
const selectmode = ref(true);
// 传入当前条件的表单的id
const selectid = ref("");
const selection = ref([]);
const form = reactive({
  // attrLimitDisplayValue: '',
  // attrLimitDevelopValue: '',
  sortNo: 1,
});
const tableFlag = ref(false);
// 只能输入两位小数
const validateInput = (value) => {
  value = value.replace(/[^0-9]/g, "");
  if (value.indexOf(0) === 0) {
    value = "";
  }
};
const tableData = ref([]);
const formulaTypeList = ref([]);
const formulaType = ref("");
const allList = reactive([]);
const symbolList = ref([]);
// 条件判断类型
const conditionType = ref([]);
// 结果的字典
const resType = ref([]);
const rules = reactive({
  attrLimitDisplayValue: [{ type: "string", required: true, message: "显示值不能为空" }],
  attrLimitDevelopValue: [{ type: "string", required: true, message: "出参值不能为空" }],
  sortNo: [{ type: "number", required: true, message: "请输入分类排序" }],
});

function addform() {
  allList.push({
    // attrLimitDisplayValue: 1
  });
  addListidFun();
}

function delthis(data) {
  const index = allList.findIndex((item) => item.fid === data.fid);
  if (index !== -1) {
    allList.splice(index, 1);
    addListidFun();
  }
}
const handleSelectionChange = (val) => {
  selection.value = val;
};
const delList = () => {
  tableData.value = tableData.value.filter(
    (item1) => !selection.value.some((item2) => item1.formulaCode === item2.formulaCode)
  );
};
const getFormulaType = async () => {
  const { data } = await GlobalAPI.getGlobalList([1]);
  formulaTypeList.value = data;
  formulaType.value = "GC_RULE_MIN";
};
const getsymbol = async () => {
  const { data } = await GlobalAPI.getGlobalList([14]);
  symbolList.value = data;
};
getsymbol();
getFormulaType();
const intitList = async () => {
  let data = JSON.parse(JSON.stringify(props.objvalue));
  if (props.objvalue) {
    Object.assign(allList, data.rangeFormConditionListVO);
    Object.assign(state, data);
  }
  if (props.selectArr) {
    allList.value = props.selectArr;
  }
  if (props.objvalue.formulaTogetherList?.length > 0) {
    tableData.value = data.formulaTogetherList;
    formulaType.value = data.formulaType;
    tableFlag.value = true;
  }

  const res = await GlobalAPI.getGlobalList([4]);
  conditionType.value = res.data;
  const resTypeList = await GlobalAPI.getGlobalList([5]);
  resType.value = resTypeList.data;
};
const edit = (row) => {
  router.push({
    path: "/formulaStrategy/formula/editformula",
    query: {
      id: row.formulaCode,
      title: "公式编辑",
    },
  });
};
// 点击打开匹配的值
const openMatchAttrCodeDialog = (row, flag) => {
  selectmode.value = flag;
  selectid.value = row.fid;
  attobj.value = row;
  setAttributeOpen.value = true;
};
// 点击打开结果的对话框
const openResCodeDialog = () => {
  setResOpen.value = true;
};
// 接收由匹配的对话的表格回传的数据
const handleAddAttributes = (data) => {
  const form = allList.find((item) => item.fid === selectid.value);

  // 判断true为匹配的属性编码  false为匹配的属性数值
  if (selectmode.value) {
    if (data.length == 0) {
      form.matchAttrCodeName = "";
      form.matchAttrCode = "";
    } else {
      form.matchAttrCodeName = data[0].attrName;
      form.matchAttrCode = data[0].attrCode;
    }
  } else {
    if (data.length == 0) {
      form.matchAttrValueName = "";
      form.matchAttrValue = "";
    } else {
      form.matchAttrValueName = data[0].attrName;
      form.matchAttrValue = data[0].value;
    }
  }

  return false;
};
// 接受结果公式的值
const handleAddSet = ({ selection }) => {
  tableData.value = selection;
  setResOpen.value = false;
  // state.resultCode = data[0].formulaCode
  // state.resultName = data[0].formulaName
};

// 结果类型改变触发函数
const restfromType = (val) => {
  switch (val) {
    case "GC_RT_VALUE": // 如果值固定值
      state.resultCode = "";
      state.resultName = "";
      tableFlag.value = false;
      break;
    default:
      state.resultValue = "";
      tableFlag.value = true;
  }
};

const addListidFun = () => {
  allList.forEach((item, index) => {
    item.fid = index;
  });
};
const confirm = async () => {
  const res = {
    ...state,
    rangeFormConditionListVO: allList,
  };

  let flag = true;

  if (res.rangeFormConditionListVO.length == 0) {
    flag = false;
    ElMessage.error("必须至少有一个条件");
  }
  res.rangeFormConditionListVO.map((item) => {
    if (item.rangeFormParam == null) {
      flag = false;
      ElMessage.error("请选择参数");
    } else if (item.condType == null) {
      flag = false;
      ElMessage.error("请选择条件判断类型");
    } else if (item.condType != "GC_COND_DEFAULT") {
      if (item.matchText == null || item.matchText == "") {
        if (item.matchAttrCode == null || item.matchAttrCode == "") {
          if (
            item.matchRangeStart === "" ||
            (item.matchRangeStart === "") == null ||
            item.matchRangeStop === "" ||
            item.matchRangeStop == null
          ) {
            if (item.matchAttrValue == null || item.matchAttrValue == "") {
              if (item.rangeFormSymbol == "" || item.rangeFromOtherParam == "") {
                flag = false;
                ElMessage.error("请选择匹配值或范围值");
              }
            }
          }
        }
      }
    }
    if (item.condType == "GC_COND_PARAM") {
      symbolList.value.map((item2) => {
        if (item.rangeFormSymbol == item2.globalKey) {
          item.rangeFormSymbolValue = item2.globalValue;
        }
      });
    }
    if (props.copyFlag) {
      delete item.id;
      delete item.formId;
    }
  });
  if (res.resultValue < 0) {
    flag = false;
    ElMessage.error("结果值不能小于0");
  }

  if (flag) {
    if (props.copyFlag) {
      delete res.id;
      delete res.rangeCode;
      delete res.isDel;
      delete res.rowId;
      delete res.sortNo;
    }
    const row = await RangeFormAPI.generateName(res);
    row.data.rowId = res?.rowId;
    row.data.formulaTogetherList = tableData.value;
    row.data.formulaType = formulaType.value;
    emit("add-table", row.data);
    emit("close");
  } else {
  }
};
const changesym = (val) => {
  allList.map((item) => {
    if (item.condType == "GC_COND_PARAM") {
      if (item.rangeFormParam == item.rangeFromOtherParam) {
        ElMessage.error("不能选择相同的参数");
        item.rangeFromOtherParam = "";
      }
    }
  });
};
intitList();
</script>

<style scoped lang="scss">
:deep(.el-input-number .el-input__inner) {
  text-align: left;
}
.formtableborder {
  border: 1px solid #cccccc;
  padding-top: 20px;
  margin: 0 20px;
  position: relative;
  margin-bottom: 10px;
  .buttonPosition {
    position: absolute;
    right: 30px;
    top: 20px;
  }
}
.m-2 {
  margin: 0;
  width: 150px;
}
.btn {
  cursor: pointer;
  color: #165dff;
}
.el-dialog__body {
  padding-left: 0px;
}
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 100%;
  border-radius: 4px;
  padding: 0px 8px 3px;
}
:deep(.label) {
  label {
    width: 40px !important;
  }
}
</style>
