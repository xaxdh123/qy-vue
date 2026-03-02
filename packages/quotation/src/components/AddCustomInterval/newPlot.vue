<template>
  <el-dialog
    :model-value="props.open"
    :title="objvalue.rowId !== undefined ? '编辑' : '新增'"
    destroy-on-close
    draggable
    @closed="emit('close')"
    align-center
    append-to-body
    z-index="2000"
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
                    {{ item.matchAttrName }}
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
                <el-tag style="margin-right: 4px" v-for="i in item.matchAttrValueName">
                  {{ i }}
                </el-tag>
                <el-button
                  size="small"
                  type="primary"
                  @click="openDialog(item, 'sxsz')"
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
                  @click="openDialog(item, 'sxsz')"
                  class="ml-1"
                >
                  添加
                </el-button>
              </span>
            </div>
          </el-form-item>
        </el-row>
        <!-- 属性筛选 -->
        <el-row v-show="item.condType === 'GC_COND_FILTER'" :gutter="20">
          <el-form-item label="匹配值" prop="matchAttrValue">
            <div class="content-wrapper">
              <span v-if="item.filterAttr">
                <el-tag style="margin-right: 4px" v-for="i in item.filterAttrName">
                  {{ i }}
                </el-tag>
                <el-button
                  size="small"
                  type="primary"
                  @click="openDialog(item, 'sxlx')"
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
                  @click="openDialog(item, 'sxlx')"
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
        <el-col :span="24">
          <div class="flex w-full justify-between">
            <div class="flex items-start min-h-[40px]">
              <el-form-item label="结果" prop="resultType" class="label">
                <el-select
                  v-model="state.resultType"
                  class="m-2"
                  placeholder="选择分类"
                  @change="(value) => restfromType(value)"
                  style="margin-right: 10px"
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
              <el-form-item
                label="固定值"
                prop="resultValue"
                v-if="state.resultType == 'GC_RT_VALUE'"
              >
                <el-input-number
                  v-model="state.resultValue"
                  :controls="false"
                  :precision="2"
                  type="number"
                />
              </el-form-item>
              <el-form-item
                label="属性"
                style="margin-right: 10px"
                v-if="state.resultType == 'GC_RT_CYCLE'"
              >
                <div class="content-wrapper">
                  <span v-if="attrList.length">
                    <el-tag style="margin-right: 4px">
                      {{ attrList[0].attrName }}
                    </el-tag>
                    <el-button
                      size="small"
                      type="primary"
                      @click="dialogOpen = true"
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
                      @click="dialogOpen = true"
                      class="ml-1"
                    >
                      添加
                    </el-button>
                  </span>
                </div></el-form-item
              >
              <el-form-item
                style="margin-right: 10px"
                v-if="state.resultType == 'GC_RT_ERROR'"
                label="错误提示"
              >
                <el-input
                  v-model="errorMessage"
                  type="textarea"
                  :autosize="{ minRows: 5 }"
                  style="width: 400px"
                />
              </el-form-item>
              <el-select
                v-model="formulaType"
                class="m-2"
                placeholder="请选择类型"
                v-if="state.resultType == 'GC_RT_FORMULA'"
              >
                <el-option
                  v-for="item in formulaTypeList"
                  :key="item.globalKey"
                  :label="item.globalValue"
                  :value="item.globalKey"
                />
              </el-select>
            </div>

            <div class="float-right" v-if="tableFlag">
              <el-button style="float: right" type="danger" @click="delList"
                >批量删除</el-button
              >
              <el-button
                type="primary"
                @click="openResCodeDialog()"
                style="float: right; margin-right: 20px"
                >选择公式</el-button
              >
            </div>
            <div class="float-right" v-if="state.resultType == 'GC_RT_SECTION'">
              <el-button style="float: right" type="danger" @click="delList2"
                >批量删除</el-button
              >
              <el-button
                type="primary"
                @click="addprofitList"
                style="float: right; margin-right: 20px"
                >新增</el-button
              >
            </div>
          </div>
        </el-col>
      </el-row>
      <el-table
        ref="multipleTableRef"
        :data="tableData"
        style="width: 96%; margin: 0 auto; margin-bottom: 20px"
        v-if="tableFlag"
        @selection-change="handleSelectionChange"
        border
      >
        <el-table-column type="selection" width="55" />
        <el-table-column label="编码" property="formulaCode" />

        <el-table-column property="formulaName" label="名称" />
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
      <div class="mt-3">
        <el-table
          ref="multipleTableRef"
          :data="profitList"
          style="width: 100%"
          @selection-change="handleSelectionChange2"
          :border="true"
          v-if="state.resultType == 'GC_RT_SECTION'"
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
          <el-table-column label="结果处理类型" property="dealTypeValue">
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
        </el-table>
      </div>

      <el-row class="flex justify-between mt-10">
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

  <SelectRadioFormula
    v-if="setResOpen"
    :open="setResOpen"
    @save="handleAddSet"
    @close="setResOpen = false"
    selection="multi"
    :defaultCodes="tableData.map((i) => i.formulaCode)"
  ></SelectRadioFormula>

  <SelectAttribute2
    v-if="attributeFlag"
    :open="attributeFlag"
    @close="attributeFlag = false"
    :listStyle="false"
    @add-attribute="saveAttribute"
    :selecData="attributeData"
    :type="type"
  >
  </SelectAttribute2>
  <SelectAttribute3
    v-if="dialogOpen"
    :open="dialogOpen"
    @close="dialogOpen = false"
    @save="saveAttrList"
    :defaultCodes="attrList.map((i) => i.attrCode)"
  >
  </SelectAttribute3>
</template>

<script setup>
import { Delete } from "@element-plus/icons-vue";
import { useIndex } from "./use-index";
import SelectAttribute from "./SelectAttribute.vue";
import SelectAttribute2 from "./SelectAttribute2.vue";
import SelectAttribute3 from "./SelectAttribute3.vue";
import qyDialog from "@qiyin/components/qyDialog";
import { useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import SelectRadioFormula from "@/components/SelectRadioFormula/index.vue";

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
const attributeFlag = ref(false);
const attributeData = ref();
const errorMessage = ref("");
const profitList = ref([]);
const selection2 = ref([]);
const type = ref("");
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
const attrList = ref([]);
const dialogOpen = ref(false);
const restfromvalue = (value, item) => {
  switch (value) {
    case "GC_COND_ATTR": // 如果值为属性匹配 清空其他的值
      item.matchRangeStart = "";
      item.matchRangeStop = "";
      item.matchText = "";
      item.matchAttrValue = "";
      item.rangeFromOtherParam = "";
      item.rangeFormSymbol = "";
      item.matchAttrValueName = [];
      item.filterAttr = "";
      item.filterAttrName = [];
      // item.matchAttrCodeList = []
      break;
    case "GC_COND_TEXT": // 如果值为文本匹配 清空其他的值
      item.matchRangeStart = "";
      item.matchRangeStop = "";
      item.matchAttrCode = "";
      item.matchAttrValue = "";
      item.rangeFromOtherParam = "";
      item.rangeFormSymbol = "";
      item.matchAttrValueName = [];
      item.filterAttr = "";
      item.filterAttrName = [];
      break;
    case "GC_COND_RANGE": // 如果值为数字区间 清空其他的值
      item.matchText = "";
      item.matchAttrCode = "";
      item.matchAttrValue = "";
      item.rangeFromOtherParam = "";
      item.rangeFormSymbol = "";
      item.matchAttrValueName = [];
      item.filterAttr = "";
      item.filterAttrName = [];
      break;
    case "GC_COND_VALUE": // 如果值为属性数值 清空其他的值
      item.matchText = "";
      item.matchAttrCode = "";
      item.matchRangeStart = "";
      item.matchRangeStop = "";
      item.rangeFromOtherParam = "";
      item.rangeFormSymbol = "";
      item.filterAttr = "";
      item.filterAttrName = [];
      break;

    case "GC_COND_PARAM": // 如果值为入参比较 清空其他的值
      item.matchText = "";
      item.matchAttrCode = "";
      item.matchRangeStart = "";
      item.matchRangeStop = "";
      item.matchAttrValue = "";
      item.matchAttrValueName = [];
      item.filterAttr = "";
      item.filterAttrName = [];
    case "GC_COND_FILTER": // 如果值为属性筛选 清空其他的值
      item.matchRangeStart = "";
      item.matchRangeStop = "";
      item.matchAttrCode = "";
      item.matchAttrValue = "";
      item.rangeFromOtherParam = "";
      item.rangeFormSymbol = "";
      item.matchAttrValueName = [];

      break;
    default:
      item.matchText = "";
      item.matchAttrCode = "";
      item.matchRangeStart = "";
      item.matchRangeStop = "";
      item.matchAttrValue = "";
      item.rangeFromOtherParam = "";
      item.rangeFormSymbol = "";
      item.matchAttrValueName = [];
      item.filterAttr = "";
      item.filterAttrName = [];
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
const formulaType = ref("GC_RULE_MIN");
const allList = reactive([]);
const symbolList = ref([]);
// 条件判断类型
const conditionType = ref([]);
// 结果的字典
const resType = ref([]);

function addform() {
  allList.push({
    // attrLimitDisplayValue: 1
    matchText: "",
    matchAttrCode: "",
    matchRangeStart: "",
    matchRangeStop: "",
    matchAttrValue: "",
    rangeFromOtherParam: "",
    rangeFormSymbol: "",
    matchAttrValueName: [],
    filterAttr: "",
    filterAttrName: [],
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
};
const getsymbol = async () => {
  const { data } = await GlobalAPI.getGlobalList([14]);
  symbolList.value = data;
};
getsymbol();

const intitList = async () => {
  getFormulaType();
  await getTypeList();
  let data = JSON.parse(JSON.stringify(props.objvalue));
  if (props.objvalue) {
    console.log(props.objvalue, 111);
    Object.assign(allList, data.rangeFormConditionListVO);
    Object.assign(state, data);
    if (state.resultType === "GC_RT_CYCLE") {
      attrList.value.push({
        attrCode: state.cycleAttr,
        attrName: state.cycleAttrName,
      });
    }
    if (state.resultType === "GC_RT_ERROR") {
      errorMessage.value = state.resultValue;
    }
    if (state.resultType === "GC_RT_SECTION") {
      profitList.value = data.profitItemList;
      profitList.value.map((item) => {
        const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
        item.code = id;

        if (item.endNum === 2147483647) {
          item.endNum = "";
        }
        typeList.value.forEach((i) => {
          if (i.globalKey == item.dealTypeValue) {
            item.typeName = i.globalValue;
          }
        });
      });
    }
  }
  if (props.selectArr) {
    allList.value = data;
  }
  if (data.formulaTogetherList?.length) {
    tableData.value = data.formulaTogetherList;
    formulaType.value = data.formulaType;
    tableFlag.value = true;
  }
  console.log(state, 222);
  const res = await GlobalAPI.getGlobalList([4]);
  conditionType.value = res.data;
  const resTypeList = await GlobalAPI.getGlobalList([5]);
  resType.value = resTypeList.data;
};
const edit = (row) => {
  window.open(
    `/quotation/formulaStrategy/formula/Editformula?code=${row.formulaCode}&title=编辑公式`
  );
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
      form.matchAttrName = "";
      form.matchAttrCode = "";
    } else {
      form.matchAttrName = data[0].attrName;
      form.matchAttrCode = data[0].attrCode;
    }
  } else {
    if (data.length == 0) {
      form.matchAttrValueName = [];
      form.matchAttrValue = "";
    } else {
      form.matchAttrValueName = data[0].attrName;
      form.matchAttrValue = data[0].value;
    }
  }
  console.log(allList);
  return false;
};
// 接受结果公式的值
const handleAddSet = (selection) => {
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
      attrList.value = [];
      profitList.value = [];
      break;
    case "GC_RT_CYCLE": // 如果值固定值
      state.cycleAttr = "";
      tableFlag.value = true;
      break;
    case "GC_RT_ERROR": // 如果值固定值
      state.cycleAttr = "";
      state.resultCode = "";
      state.resultName = "";
      tableFlag.value = false;
      attrList.value = [];
      profitList.value = [];

      break;
    case "GC_RT_SECTION": // 如果值固定值
      state.cycleAttr = "";
      state.resultCode = "";
      state.resultName = "";
      tableFlag.value = false;
      attrList.value = [];

      break;
    default:
      state.resultValue = "";
      tableFlag.value = true;
      attrList.value = [];
      errorMessage.value = "";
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
      if (item.condType !== "GC_COND_RANGE") {
        item.matchRangeStart = "";
        item.matchRangeStop = "";
      }
      if (item.filterAttr == "") {
        if (item.matchText == null || item.matchText == "") {
          if (item.matchAttrCode == null || item.matchAttrCode == "") {
            if (
              item.matchRangeStop == "" ||
              item.matchRangeStart == null ||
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
  if (res.resultType === "GC_RT_ERROR") {
    res.resultValue = errorMessage.value;
  }
  if (res.resultType === "GC_RT_SECTION") {
    console.log(profitList.value, 333);
    res.profitItemList = profitList.value;
    res.profitItemList.forEach((item) => {
      if (item.endNum === 2147483647) {
        item.endNum = "";
      }
      item.linkType = "RANGE";
    });
  }
  if (res.resultType === "GC_RT_CYCLE") {
    if (attrList.value.length) {
      res.cycleAttr = attrList.value[0].attrCode;
    } else {
      return ElMessage.error("请选择属性");
    }
    if (tableData.value.length === 0) {
      return ElMessage.error("请选择公式");
    }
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
    emit("close");
    emit("add-table", row.data);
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
const openDialog = (val, val2) => {
  console.log(val, 333);
  type.value = val2;
  selectid.value = val.fid;
  attributeData.value = val;
  attributeFlag.value = true;
};
const saveAttribute = (val) => {
  const form = allList.find((item) => item.fid === selectid.value);
  if (val.length && val[0].selectList.length) {
    let str = val[0].attrCode;
    val[0].selectList.map((item) => {});

    form.filterAttrName = [];
    val[0].basicAttributeLimitList.map((item) => {
      val[0].selectList.map((item2) => {
        if (item.attrLimitDisplayValue == item2) {
          str += "," + item.attrLimitDevelopValue;
          form.filterAttrName.push(item2);
        }
      });
    });
    form.filterAttr = str;
    if (type.value === "sxsz") {
      form.matchAttrValue = form.filterAttr;
      form.matchAttrValueName = form.filterAttrName;
      form.filterAttrName = [];
      form.filterAttr = "";
    }
  } else {
    form.filterAttr = "";
    form.filterAttrName = [];
    form.matchAttrValue = "";
    form.matchAttrValueName = [];
  }

  attributeFlag.value = false;
};
const saveAttrList = (val) => {
  attrList.value = val;
  dialogOpen.value = false;
};
const addprofitList = () => {
  const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
  if (profitList.value.length) {
    let obj = {
      startNum: profitList.value[profitList.value.length - 1].endNum,
      num1: profitList.value[profitList.value.length - 1].endNum,
      endNum: profitList.value[profitList.value.length - 1].endNum,
      num2: profitList.value[profitList.value.length - 1].endNum,
      resultValue: profitList.value[profitList.value.length - 1].resultValue,
      num3: profitList.value[profitList.value.length - 1].resultValue,
      fixedNum: profitList.value[profitList.value.length - 1].fixedNum,
      num4: profitList.value[profitList.value.length - 1].fixedNum,
      dealTypeValue: profitList.value[profitList.value.length - 1].dealTypeValue,
      num5: profitList.value[profitList.value.length - 1].dealTypeValue,
      typeName: profitList.value[profitList.value.length - 1].typeName,
      num6: profitList.value[profitList.value.length - 1].typeName,
      flag: true,
      code: id,
    };

    profitList.value.push(obj);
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
    profitList.value.push(obj);
  }
};
const editTable = (val, i) => {
  val.isEdit = true;
  val.flag = true;
  val.num1 = val.startNum;
  val.num2 = val.endNum;
  val.num3 = val.resultValue;
  val.num4 = val.fixedNum;
  val.num5 = val.dealTypeValue;
  val.num6 = val.typeName;
};
const handleSelectionChange2 = (val) => {
  selection2.value = val;
};

const delList2 = () => {
  selection2.value.map((item) => {
    profitList.value = profitList.value.filter((i) => i.code != item.code);
  });
};

const cancel = (val, i) => {
  if (val.isEdit) {
    val.flag = false;
  } else {
    profitList.value.splice(i, 1);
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
  profitList.value = profitList.value.filter((i) => i.code != val.code);
};

const copyTable = (val, i) => {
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
  profitList.value.splice(i + 1, 0, obj);
};
const typeList = ref([]);
const getTypeList = async () => {
  const res = await GlobalAPI.getGlobalList([16]);
  typeList.value = res.data;
};
const changeType = (val, row) => {
  typeList.value.forEach((i) => {
    if (i.globalKey === val) {
      row.num6 = i.globalValue;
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
</style>
