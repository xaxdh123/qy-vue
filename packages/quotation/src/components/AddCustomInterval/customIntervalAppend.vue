<template>
  <div>
    <div class="app-container">
      <el-row justify="center">
        <el-col :span="24">
          <el-form
            ref="formRef"
            :label-width="70"
            :rules="rules"
            :model="selectform"
            label-position="right"
          >
            <el-row justify="space-between">
              <el-col :span="10">
                <el-form-item label="名称" prop="rangeName">
                  <el-input
                    v-model="selectform.rangeName"
                    autofocus
                    maxlength="28"
                    show-word-limit
                    @input="capitalize"
                  />
                </el-form-item>

                <el-form-item label="分类" prop="rangeCateCode">
                  <el-tree-select
                    v-model="selectform.rangeCateCode"
                    class="w-full"
                    :data="categories"
                    clearable
                    placeholder="请选择分类"
                    check-strictly
                    :render-after-expand="false"
                  />
                </el-form-item>
                <el-form-item label="排序" prop="sortNo">
                  <el-input v-model="selectform.sortNo" autofocus />
                </el-form-item>

                <el-form-item label="参数" prop="rangeParams">
                  <ElInputTag
                    v-model:value="selectform.rangeParams"
                    @removeTag="removeTag"
                    :placeholder="
                      selectform.rangeParams.length === 0 ? '请先输入参数再新建情节' : ''
                    "
                  />
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="编码" prop="rangeCode">
                  <el-input
                    v-model="selectform.rangeCode"
                    placeholder="输入名称后自动填充"
                    maxlength="28"
                    show-word-limit
                  >
                    <template #prepend> PR- </template>
                  </el-input>
                </el-form-item>

                <el-form-item label="说明" prop="rangeDescription">
                  <el-input v-model="selectform.rangeDescription" type="textarea" />
                </el-form-item>
                <el-form-item label="状态" prop="curStatus">
                  <el-radio-group v-model="selectform.curStatus">
                    <el-radio :label="0" size="large"> 启用 </el-radio>
                    <el-radio :label="-1" size="large"> 禁用 </el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
            </el-row>
            <div class="attribute-type-container">
              <el-row justify="center">
                <el-col :span="24">
                  <el-form-item label="情形列表" prop="rangeFormList">
                    <div class="table-operations">
                      <el-link type="primary" @click="opennewPlot()"> 新建情节 </el-link>
                    </div>
                    <div class="table-wrapper">
                      <el-table
                        :data="variables.tableData"
                        style="width: 100%"
                        border
                        v-if="variables.tableData.length"
                      >
                        <el-table-column prop="caseName" label="条件" width="180" />
                        <el-table-column label="结果" show-overflow-tooltip
                          ><template #default="{ row }"
                            ><el-tag v-if="row.formulaTogetherList.length == 0">
                              {{ row.resultValue }}
                            </el-tag>
                            <div v-else>
                              <el-tag
                                v-for="item in row.formulaTogetherList"
                                :key="item.formulaCode"
                                >{{ item.formulaName }}</el-tag
                              >
                            </div></template
                          ></el-table-column
                        >

                        <el-table-column label="操作" width="160px"
                          ><template #default="{ row, $index }">
                            <span class="btn" @click="editList(row, $index)">编辑</span>
                            <span class="btn" @click="copyList(row)">复制</span>
                            <span class="btn del" @click="deleteList($index)">删除</span>
                          </template></el-table-column
                        >
                      </el-table>
                      <!-- <TableItem
                        ref="tableItemSelectionRef"
                        class="table"
                        :table-title="followTableTitle"
                        :table-data="variables.tableData"
                        :show-empty-pic="false"
                      /> -->
                    </div>
                  </el-form-item>
                </el-col>
              </el-row>
              <div class="controls mb-2">
                <el-popover placement="bottom" trigger="click">
                  <template #reference>
                    <el-button class="sortNo" type="primary" link> 更改顺序 </el-button>
                  </template>
                  <div v-if="variables.tableData.length" class="tag-wrapper">
                    <draggable
                      v-model="variables.tableData"
                      item-key="id"
                      @start="drag = true"
                      @end="drag = false"
                    >
                      <template #item="{ element }">
                        <el-tag
                          size="large"
                          class="w-full cursor-move mb-1 overflow-hidden"
                          style="justify-content: left"
                        >
                          <div class="flex items-center text-ellipsis">
                            <el-icon class="mr-1">
                              <Menu />
                            </el-icon>
                            <div class="text-ellipsis truncate w-20">
                              {{ element.caseName }}
                            </div>
                          </div>
                        </el-tag>
                      </template>
                    </draggable>
                  </div>
                  <div v-else>
                    <el-empty
                      description="请先添加情形"
                      style="--el-empty-padding: 10px"
                      :image-size="80"
                    />
                  </div>
                </el-popover>
              </div>
            </div>
          </el-form>
        </el-col>
      </el-row>
    </div>
    <el-row justify="center">
      <el-button
        type="primary"
        class="submit"
        @click="saveVariable"
        v-loading="submitLoading"
        >提交</el-button
      ></el-row
    >

    <newPlot
      v-if="dialogOpen.addData"
      :open="dialogOpen.addData"
      :objvalue="objvalue"
      :select-arr="selectform.rangeParams"
      @close="dialogOpen.addData = false"
      @add-table="addTableItem"
      :copyFlag="copyFlag"
    />
  </div>
</template>

<script setup lang="jsx">
import { deepClone } from "@/utils";
import { arrayToTree, addPropertyToTree, tobeinit } from "@/utils/dataProcess";
import { ElMessage, ElButton, ElLink } from "element-plus";
import { useBottomBar, usePinyin } from "@qiyin/hooks";
import { useIndex } from "./use-index";
import TableItem from "@/components/TableItem";
import ElInputTag from "./InputTag.vue";
import newPlot from "./newPlot.vue";
import { customPinyin, pinyin } from "pinyin-pro";
import { RangeCategoryAPI } from "@/api/system/index";
import { useRouter } from "vue-router";
import draggable from "vuedraggable";
const dialogOpen = reactive({
  addData: false,
});
const router = useRouter();
const state = reactive({});
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
});
const emit = defineEmits();
// 存在localStorage的对话框展示
const loadSetupDialog = ref(false);
const submitLoading = ref(false);
const { selectform, variables, RangeAPI, RangeFormAPI } = useIndex(state, props);
const route = useRoute();
const categories = ref([]);
const objvalue = ref();
const isEdit = ref(false);
const editIndex = ref();
const tableData = ref([]);
const parms = ref([]);
const copyFlag = ref(false);
const first = ref(0);
// 只能查看
const onlyready = computed(() => {
  return route.name === "DetailsCustomIntervals";
});
// 表单名称
const formRef = ref();
const rules = {
  rangeName: [
    {
      required: true,
      message: "缺少名称",
      trigger: "blur",
    },
  ],
  rangeCateCode: [
    {
      required: true,
      message: "缺少分类",
      trigger: "blur",
    },
  ],
  rangeCode: [
    {
      required: true,
      message: "缺少编码",
      trigger: "blur",
    },
  ],
  rangeParams: [
    {
      required: true,
      message: "缺少参数",
      trigger: "blur",
    },
  ],
  // rangeFormList: [{
  //   required: true, message: '缺少情形列表', trigger: 'blur'
  // }]
};

// 表格 prop
// const followTableTitle = [
//   { prop: 'caseName', align: 'left', label: '条件' },
//   {
//     prop: 'resultName',
//     label: '结果',
//     render: (row) => {
//       return(

//       )

//     }
//   },
//   { prop: 'sortNo', label: '排序' },
//   {
//     prop: 'setting',
//     label: '操作',
//     render: (row) => {
//       return (
//         <div className={`table-op ${onlyready.value ? 'disabledBtn' : ''}`}>
//           <el-button
//             disabled={onlyready.value}
//             type="success"
//             text
//             onClick={() => {
//               editList(row)
//             }}
//           >
//             {' '}
//             编辑{' '}
//           </el-button>
//           <el-button
//             disabled={onlyready.value}
//             type="danger"
//             text
//             onClick={() => {
//               deleteList(row)
//             }}
//           >
//             {' '}
//             删除
//           </el-button>
//         </div>
//       )
//     }
//   }
// ]
// <a onClick={() => { if (!onlyready.value) { editList(row) } }}>
//     <span class="text-primary" >编辑</span>
//    </a>
//    <span disabled={onlyready} class="text-red-500" onClick={() => { if (!onlyready.value) deleteList(row) }}>删除</span>

const capitalize = (val) => {
  let code = pinyin(val, { pattern: "first", type: "array" }).join("");

  selectform.rangeCode = pinyin(code, {
    toneType: "none",
  })
    .replace(/\s/g, "")
    .toUpperCase();
};
const removeTag = (index) => {
  const regex = /《([^》]+)》/; // 匹配书名号内的内容

  variables.tableData = variables.tableData.filter(
    (item) => item.caseName.match(regex)[1] !== selectform.rangeParams[index]
  );
};
const opennewPlot = () => {
  isEdit.value = false;
  copyFlag.value = false;

  if (selectform.rangeParams.length === 0) {
    ElMessage.info("至少需要一条参数");
    return false;
  }
  dialogOpen.addData = true;
  objvalue.value = {};
};

// 编辑情节数据
const editList = (row, i) => {
  editIndex.value = i;
  copyFlag.value = false;
  isEdit.value = true;

  const processData = row.rangeFormConditionListVO.map((item, index) => {
    // if (item.condType === 'GC_COND_VALUE') {
    //   item.matchAttrValueName = item.attrLimitDisplayValue
    // }
    const obj = {
      ...item,
      fid: index,
    };
    return obj;
  });

  row.rangeFormConditionListVO = processData;

  objvalue.value = row;
  dialogOpen.addData = true;
};
const copyList = (row) => {
  isEdit.value = true;
  copyFlag.value = true;

  const processData = row.rangeFormConditionListVO.map((item, index) => {
    // if (item.condType === 'GC_COND_VALUE') {
    //   item.matchAttrValueName = item.attrLimitDisplayValue
    // }
    const obj = {
      ...item,
      fid: index,
    };
    return obj;
  });

  row.rangeFormConditionListVO = processData;

  objvalue.value = row;
  dialogOpen.addData = true;
};
// 删除情节数据
const deleteList = (i) => {
  if (!onlyready.value) {
    variables.tableData.splice(i, 1);
  }
};
// 初始化分类的树数据
async function init() {
  const res = await RangeCategoryAPI.getRangeCategoryList();
  const tree = arrayToTree(res.data, "rangeCateCode");
  addPropertyToTree(tree, "cateName", "rangeCateCode");
  categories.value = tree;

  // 数据回显
}

// 接受条件的值
const addTableItem = async (data) => {
  if (isEdit.value) {
    if (copyFlag.value) {
      data.sortNo = variables.tableData.length + 1;
      variables.tableData.push(data);
    } else {
      variables.tableData[editIndex.value] = data;
    }
  } else {
    variables.tableData.push(data);
  }

  if (first.value == 0) {
    first.value += 1;
    let obj = {
      resultType: "GC_RT_VALUE",
      resultCode: "",
      resultName: "",
      resultValue: 0,
      sortNo: variables.tableData.length + 1,
      rangeFormConditionListVO: [
        {
          fid: 0,
          rangeFormParam: selectform.rangeParams[0],
          condType: "GC_COND_DEFAULT",
          matchText: "",
          matchAttrCode: "",
          matchRangeStart: "",
          matchRangeStop: "",
          matchAttrValue: "",
          rangeFromOtherParam: "",
          rangeFormSymbol: "",
          matchAttrValueName: [],
        },
      ],
    };
    const res = await RangeFormAPI.generateName(obj);
    variables.tableData.push(res.data);
  }
};

// 新增自定义区间
async function saveVariable() {
  const valid = await formRef.value.validate();
  if (!valid) return false;

  if (variables.tableData.length == 0)
    return ElMessage.error("自定义区间至少需要一条情形");
  submitLoading.value = true;
  const temp = deepClone(variables.tableData);

  const attrangeCode = temp.map((item) => {
    item.profitItemList.forEach((i) => {
      i.resultValue = i.resultValue * 100;
    });
    // 复制的时候不能存在id和formId的值
    if (route.name !== "EditCustomInterval") {
      item.id = "";
    }
    if (item.rangeFormConditionListVO) {
      item.rangeFormConditionListVO.map((o) => {
        // 复制的时候不能存在id和formId的值
        if (route.name !== "EditCustomInterval") {
          o.id = "";
          o.formId = "";
        }
      });
    }
    return {
      ...item,
      rangeCode: `PR-${selectform.rangeCode}`,
    };
  });

  let obj = {
    ...selectform,
    rangeFormList: attrangeCode,
    rangeCateCode:
      typeof selectform.rangeCateCode === "string"
        ? selectform.rangeCateCode
        : selectform.rangeCateCode[selectform.rangeCateCode.length - 1],
    rangeParams: selectform.rangeParams.join(),
    rangeCode: `PR-${selectform.rangeCode}`,
  };
  try {
    const res = await RangeAPI.saveRange(obj);
    submitLoading.value = false;
    ElMessage.success("提交成功");
    emit("close", obj);
  } catch (e) {
    submitLoading.value = false;
  }
}

// 更新定义区间数据

init();
</script>

<style lang="scss" scoped>
.append-container {
  padding: 10px 20px;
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
  border: 1px solid #cccccc;
  padding: 14px 40px;
  position: relative;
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
.table-wrapper {
  width: 100%;
  .disabledBtn {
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
.btn {
  margin-right: 10px;
  cursor: pointer;
}
.del {
  color: red;
}
.submit {
  width: 375px;
  margin-top: 30px;
}
.sortNo {
  position: absolute;
  top: 20px;
  right: 112px;
}
</style>
