<template>
  <qyDialog
    v-model="props.craftFlag"
    title="策略组"
    close-on-press-escape
    align-center
    append-to-body
    draggable
    @opened="open"
    @confirm="save"
    @cancel="clsoeCraft"
    z-index="2000"
  >
    <el-form :model="form" label-width="100px">
      <el-row style="line-height: 32px" justify="center">
        <el-col :span="10">
          <el-form-item label="通用">
            <div class="content-wrapper">
              <span v-if="first.length">
                <el-tag
                  v-for="iitem in first"
                  :key="iitem.strategyTreeCode"
                  style="margin-right: 4px"
                >
                  {{ iitem.strategyTreeName }}
                </el-tag>
                <el-button
                  size="small"
                  type="primary"
                  @click="openFollow('first')"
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
                  @click="openFollow('first')"
                  class="ml-1"
                >
                  添加
                </el-button>
              </span>
            </div>
          </el-form-item>
        </el-col>
        <el-col :span="10">
          <el-form-item label="专版">
            <div class="content-wrapper">
              <span v-if="makeupList.length">
                <el-tag
                  v-for="iitem in makeupList"
                  :key="iitem.strategyTreeCode"
                  style="margin-right: 4px"
                >
                  {{ iitem.strategyTreeName }}
                </el-tag>
                <el-button
                  size="small"
                  type="primary"
                  @click="openFollow('makeup')"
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
                  @click="openFollow('makeup')"
                  class="ml-1"
                >
                  添加
                </el-button>
              </span>
            </div>
          </el-form-item></el-col
        ></el-row
      >
      <el-row style="line-height: 32px" justify="center">
        <el-col :span="10">
          <el-form-item label="合拼">
            <div class="content-wrapper">
              <span v-if="combinationList.length">
                <el-tag
                  v-for="iitem in combinationList"
                  :key="iitem.strategyTreeCode"
                  style="margin-right: 4px"
                >
                  {{ iitem.strategyTreeName }}
                </el-tag>
                <el-button
                  size="small"
                  type="primary"
                  @click="openFollow('combination')"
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
                  @click="openFollow('combination')"
                  class="ml-1"
                >
                  添加
                </el-button>
              </span>
            </div>
          </el-form-item>
        </el-col>
        <el-col :span="10">
          <el-form-item label="打样">
            <div class="content-wrapper">
              <span v-if="proofList.length">
                <el-tag
                  v-for="iitem in proofList"
                  :key="iitem.strategyTreeCode"
                  style="margin-right: 4px"
                >
                  {{ iitem.strategyTreeName }}
                </el-tag>
                <el-button
                  size="small"
                  type="primary"
                  @click="openFollow('proof')"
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
                  @click="openFollow('proof')"
                  class="ml-1"
                >
                  添加
                </el-button>
              </span>
            </div>
          </el-form-item></el-col
        >
        <!-- <el-col :span="10">
          <el-form-item label="首款规则 " class="rule"
            ><el-select
              v-model="globalKey"
              placeholder="请选择规则"
              size="large"
              @change="getRules"
            >
              <el-option
                v-for="item in regulation"
                :key="item.globalKey"
                :label="item.globalValue"
                :value="item.globalKey"
              /> </el-select></el-form-item></el-col
        ><el-col :span="10"></el-col
      > -->
      </el-row>
      <el-row style="line-height: 32px" justify="center">
        <el-col :span="10">
          <el-form-item label="策略类型 ">
            <el-select
              v-model="strategyTypeCode"
              placeholder="请选择类型"
              size="large"
              @change="getType"
            >
              <el-option
                v-for="item in strategyType"
                :key="item.strategyTypeCode"
                :label="item.strategyTypeName"
                :value="item.strategyTypeCode"
                :disabled="item.disabled"
              /> </el-select></el-form-item
        ></el-col>
        <el-col :span="10">
          <!-- <el-form-item label="取值类型 ">
            <el-select v-model="firstValueType" placeholder="请选择类型" size="large">
              <el-option
                v-for="item in valueType"
                :key="item.globalKey"
                :label="item.globalValue"
                :value="item.globalKey"
              /> </el-select
          ></el-form-item> -->
        </el-col>
      </el-row>
    </el-form>

    <!-- <el-row justify="end">
      <el-col :span="6">
        <el-button @click="save" type="primary">确定</el-button
        ><el-button @click="clsoeCraft">取消</el-button></el-col
      > -->
    <!-- </el-row> -->
  </qyDialog>

  <Follow
    v-if="followFlag"
    :open="followFlag"
    @saveFollow="saveFollow"
    @close="followFlag = false"
    :defaultCodes="rowData.map((i) => i.strategyTreeCode)"
    :product="product"
    :selection="selectionType"
  ></Follow>
  <selectProfit
    v-if="profitFlag"
    :open="profitFlag"
    @close="profitFlag = false"
    @save="saveProfit"
    :defaultCodes="profitList.map((i) => i.profitFormCode)"
  />
</template>
<script setup>
import { defineProps, ref, reactive, defineEmits, nextTick } from 'vue'
import RoleStrategyAPI from '@/api/__generated__/RoleStrategy'
import GlobalAPI from '@/api/__generated__/Global'
import selectProfit from '@/components/selectProfit'
import TreeCategoryAPI from '@/api/__generated__/TreeCategory'
import AbstractStrategyTreeAPI from '@/api/__generated__/AbstractStrategyTree'
import { ElMessage, componentSizeMap } from 'element-plus'
import Follow from '@/components/SelectStrategyTree'
import qyDialog from '@qiyin/components/qyDialog'
const { getStrategyTreeList } = AbstractStrategyTreeAPI
const { getStrategyPage } = RoleStrategyAPI
const props = defineProps({
  craftFlag: {
    type: Boolean,
    default: true
  },
  DetailData: {
    type: Object,
    default: {}
  },
  tableData: {
    type: Array,
    default: []
  },
  product: {
    type: Array,
    default: []
  },
  isCopy: {
    type: Boolean,
    default: false
  }
})

const { getGlobalList } = GlobalAPI
const emit = defineEmits()
const first = ref([])
const profitList = ref([])
const strategyFlag = ref(false)
const regulation = ref([])
const processFlag = ref(false)
const profitFlag = ref(false)
const followFlag = ref(false)
const combinationList = ref([])
const proofList = ref([])
const rowData = ref([])
const craftTableData = ref([])
const type = ref()
const selection = ref([])
const strategyTypeCode = ref('')
const strategyMultipleTableRef = ref(null)
const cateList = ref([])
const valueType = ref([])
const makeupList = ref([])
const firstValueType = ref('GC_RULE_MIN')
const nextValueType = ref('GC_RULE_MIN')
const selectionType = ref('multi')
const strategy = reactive({
  tableData: [],
  total: 0
})
const listStrategy = reactive({
  page: 1,
  pageSize: 10,
  conditions: '',
  code: '',
  category: [],
  type: '',
  required: '',
  togetherType: '',
  orgCode: ''
})
const craftForm = reactive({
  rule: {
    globalKey: ''
  },
  type: {
    strategyTypeCode: ''
  }
})
const listForm = reactive({
  page: 1,
  pageSize: 10,
  code: '',
  conditions: '',
  category: [],
  type: '',
  required: ''
})
const storage = reactive({
  craftStorageData: [],
  firstStorageData: []
})

const getCateList = async () => {
  const { data } = await TreeCategoryAPI.getCategoryList()
  cateList.value = data
  let obj = {
    cateName: '未分类',
    strategyTreeCateCode: ''
  }
  cateList.value.unshift(obj)
}
const open = async () => {
  await getGlobal2()
  if (props.DetailData) {
    craftForm.rule = props.DetailData.rules.rule
    // globalKey.value = props.DetailData.rules.rule.globalKey;

    first.value = props.DetailData.first
    if (first.value.length && first.value[0].type) {
      firstValueType.value = props.DetailData.first[0].type.globalKey
    }

    if (!props.isCopy) {
      strategyTypeCode.value = props.DetailData.rules.type.strategyTypeCode
      craftForm.type = props.DetailData.rules.type
    }

    // if (props.DetailData.profit) {
    //   profitList.value[0] = props.DetailData.profit;
    // }
    if (props.DetailData.makeup) {
      makeupList.value[0] = props.DetailData.makeup
    }
    if (props.DetailData.combination) {
      combinationList.value[0] = props.DetailData.combination
    }
    if (props.DetailData.proof) {
      proofList.value[0] = props.DetailData.proof
    }
  }
}

const strategyType = ref([])

const openFollow = (val) => {
  type.value = val
  if (val == 'first') {
    if (first.value.length) {
      rowData.value = first.value
    }
    selectionType.value = 'multi'
  } else if (val === 'makeup') {
    rowData.value = makeupList.value
    selectionType.value = 'single'
  } else if (val === 'combination') {
    rowData.value = combinationList.value
    selectionType.value = 'single'
  } else if (val === 'proof') {
    rowData.value = proofList.value
    selectionType.value = 'single'
  }

  followFlag.value = true
}
const getType = (val) => {
  strategyType.value.map((item) => {
    if (item.strategyTypeCode == val) {
      craftForm.type = item
    }
  })
}

const clsoeCraft = () => {
  craftForm.rule = {
    globalKey: ''
  }
  craftForm.type = {
    strategyTypeCode: ''
  }

  first.value = []

  if (strategyMultipleTableRef.value) {
    strategyMultipleTableRef.value.clearSelection()
  }

  emit('clsoeCraft')
}

const getGlobal2 = async () => {
  const { data } = await getGlobalList([1])
  valueType.value = data
}
const getStrategyType = async () => {
  const { data } = await getStrategyPage(listForm)
  strategyType.value = data.records
  props.tableData.map((item) => {
    strategyType.value.map((item2) => {
      if (item.rules.type.strategyTypeCode == item2.strategyTypeCode) {
        item2.disabled = true
      }
    })
  })
}
getStrategyType()

const saveFollow = (selection) => {
  if (type.value == 'first') {
    first.value = selection
  } else if (type.value == 'makeup') {
    makeupList.value = selection
  } else if (type.value == 'combination') {
    combinationList.value = selection
  } else if (type.value == 'proof') {
    proofList.value = selection
  }
  followFlag.value = false
  rowData.value = []
}

const save = () => {
  if (craftForm.type.strategyTypeCode == '') {
    ElMessage.error('请选择策略类型')
  } else {
    let arr = valueType.value.filter(
      (i) => i.globalKey === firstValueType.value
    )

    first.value.map((item) => {
      item.type = arr[0]
    })

    emit(
      'saveCraft',
      first.value,
      { type: craftForm.type },
      // profitList.value[0],
      makeupList.value[0],
      combinationList.value[0],
      proofList.value[0]
    )
    clsoeCraft()
  }
}

const saveProfit = (val) => {
  profitList.value = val
  profitFlag.value = false
}
</script>
<style scoped lang="scss">
.el-row {
  margin-bottom: 30px;
}

:deep(.checkbox) {
  .el-checkbox {
    display: none;
  }
}
.tag-wrapper {
  display: inline-block;
  margin-bottom: 20px;
}
.btn {
  cursor: pointer;
  margin-right: 5px;
  color: #165dff;
}
.text {
  display: inline-block;
  height: 56px;
  line-height: 56px;
}
.el-select {
  margin: 0;
  width: 80%;
}
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 80%;
  border-radius: 4px;
  padding: 0px 8px 3px;
}
.el-form-item {
  color: #606266;
  font-weight: bold;
}
</style>
