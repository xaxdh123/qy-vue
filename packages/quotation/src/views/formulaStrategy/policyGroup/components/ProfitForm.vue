<template>
  <el-dialog
    v-model="props.craftFlag"
    title="利润表"
    @close="closeProfitForm"
    @opened="open"
    close-on-press-escape
    align-center
    append-to-body
    draggable
    z-index="2000"
  >
    <el-form :model="form" label-width="100px">
      <el-row style="line-height: 32px" justify="center">
        <el-col :span="10">
          <el-form-item label="通用">
            <div class="content-wrapper">
              <span v-if="first?.length">
                <el-tag
                  v-for="iitem in first"
                  :key="iitem.profitSheetCode"
                  style="margin-right: 4px"
                >
                  {{ iitem.profitSheetName }}
                </el-tag>
                <el-button
                  size="small"
                  type="primary"
                  @click="openProfitForm('first')"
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
                  @click="openProfitForm('first')"
                  class="ml-1"
                >
                  添加
                </el-button>
              </span>
            </div>
          </el-form-item>
        </el-col>
        <el-col :span="10">
          <el-form-item label="合拼">
            <div class="content-wrapper">
              <span v-if="makeupList?.length">
                <el-tag
                  v-for="iitem in makeupList"
                  :key="iitem.profitSheetCode"
                  style="margin-right: 4px"
                >
                  {{ iitem.profitSheetName }}
                </el-tag>
                <el-button
                  size="small"
                  type="primary"
                  @click="openProfitForm('makeup')"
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
                  @click="openProfitForm('makeup')"
                  class="ml-1"
                >
                  添加
                </el-button>
              </span>
            </div>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row style="line-height: 32px" justify="center">
        <el-col :span="10">
          <el-form-item label="专版">
            <div class="content-wrapper">
              <span v-if="combinationList?.length">
                <el-tag
                  v-for="iitem in combinationList"
                  :key="iitem.profitSheetCode"
                  style="margin-right: 4px"
                >
                  {{ iitem.profitSheetName }}
                </el-tag>
                <el-button
                  size="small"
                  type="primary"
                  @click="openProfitForm('combination')"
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
                  @click="openProfitForm('combination')"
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
              <span v-if="proofList?.length">
                <el-tag
                  v-for="iitem in proofList"
                  :key="iitem.profitSheetCode"
                  style="margin-right: 4px"
                >
                  {{ iitem.profitSheetName }}
                </el-tag>
                <el-button
                  size="small"
                  type="primary"
                  @click="openProfitForm('proof')"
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
                  @click="openProfitForm('proof')"
                  class="ml-1"
                >
                  添加
                </el-button>
              </span>
            </div>
          </el-form-item></el-col
        >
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
        <el-col :span="10"> </el-col>
      </el-row>
    </el-form>

    <el-row justify="end">
      <el-col :span="6">
        <el-button @click="save" type="primary">确定</el-button
        ><el-button @click="closeProfitForm">取消</el-button></el-col
      >
    </el-row>
  </el-dialog>

  <selectProfit
    v-if="profitFlag"
    :open="profitFlag"
    @close="profitFlag = false"
    @save="saveProfit"
    :selection="selectionType"
    :defaultCodes="profitList.map((i) => i.profitFormCode)"
  />
</template>
<script setup>
import { defineProps, ref, reactive, defineEmits, nextTick } from 'vue'
import RoleStrategyAPI from '@/api/__generated__/RoleStrategy'
import GlobalAPI from '@/api/__generated__/Global'
import selectProfit from '@/components/selectProfit'
import { ElMessage } from 'element-plus'
const { getStrategyPage } = RoleStrategyAPI
const props = defineProps({
  craftFlag: {
    type: Boolean,
    default: true
  },
  profitDetail: {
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
  isCopyProfit: {
    type: Boolean,
    default: false
  }
})

const { getGlobalList } = GlobalAPI
const emit = defineEmits()
const first = ref([])
const profitList = ref([])
const strategyFlag = ref(false)
const profitFlag = ref(false)
const combinationList = ref([])
const proofList = ref([])
const type = ref()
const selection = ref([])
const strategyTypeCode = ref('')
const strategyMultipleTableRef = ref(null)
const valueType = ref([])
const makeupList = ref([])
const selectionType = ref('multi')
const profitQuoteType = ref()

const listForm = reactive({
  page: 1,
  pageSize: 10,
  code: '',
  conditions: '',
  category: [],
  type: '',
  required: ''
})

const open = async () => {
  await getGlobal2()
  // console.log(props.profitDetail)
  if (props.profitDetail) {
    if (!props.isCopyProfit) {
      type.value = props.profitDetail?.type ?? null
      strategyTypeCode.value =
        props.profitDetail?.type?.strategyTypeCode ?? null
    }

    first.value = props.profitDetail.first // 通用
    combinationList.value = props.profitDetail.comb // 专版
    makeupList.value = props.profitDetail.collect // 合拼
    proofList.value = props.profitDetail.proof // 打样
  }
}

const strategyType = ref([])

const openProfitForm = (val) => {
  profitQuoteType.value = val
  if (val == 'first') {
    selectionType.value = 'single'
  } else if (val === 'makeup') {
    selectionType.value = 'single'
  } else if (val === 'combination') {
    selectionType.value = 'single'
  } else if (val === 'proof') {
    selectionType.value = 'single'
  }
  profitFlag.value = true
}
const getType = (val) => {
  strategyType.value.map((item) => {
    if (item.strategyTypeCode == val) {
      type.value = item
      strategyTypeCode.value = item.strategyTypeCode
    }
  })
}

const closeProfitForm = () => {
  first.value = []
  makeupList.value = []
  combinationList.value = []
  proofList.value = []
  strategyTypeCode.value = '' // 清空策略类型选择框
  type.value = null // 清空策略类型对象
  if (strategyMultipleTableRef.value) {
    strategyMultipleTableRef.value.clearSelection()
  }

  emit('closeProfitForm')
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
      if (item.type.strategyTypeCode == item2.strategyTypeCode) {
        item2.disabled = true
      }
    })
  })
}
getStrategyType()

const saveProfit = (selection) => {
  if (profitQuoteType.value == 'first') {
    first.value = selection
  } else if (profitQuoteType.value == 'makeup') {
    makeupList.value = selection
  } else if (profitQuoteType.value == 'combination') {
    combinationList.value = selection
  } else if (profitQuoteType.value == 'proof') {
    proofList.value = selection
  }
  // closeProfitForm()
  profitFlag.value = false
}

const save = () => {
  if (!type.value) {
    ElMessage.error('请选择策略类型')
  } else {
    emit('saveProfitForm', {
      type: type.value,
      first: first.value, // 通用
      comb: combinationList.value, // 专版
      collect: makeupList.value, // 合拼
      proof: proofList.value // 打样
    })
    closeProfitForm()
  }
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
