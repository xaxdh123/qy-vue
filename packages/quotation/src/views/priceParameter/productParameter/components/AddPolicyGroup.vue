<template>
  <el-dialog
    v-model="props.open"
    title="新增策略组"
    @closed="emit('close')"
    close-on-press-escape
    draggable
    @opened="init"
    width="1200px"
    align-center
    append-to-body
    z-index="2000"
  >
    <el-form
      :model="form"
      label-width="120px"
      ref="formRef"
      :rules="rules"
      v-loading="loading"
    >
      <el-row justify="space-around"
        ><el-col :span="10">
          <el-form-item
            label="策略组名称"
            prop="strategyGroupName"
            v-if="isList"
          >
            <el-input v-model="form.strategyGroupName" @input="change3"
          /></el-form-item>
          <!-- <el-form-item label="通用名称" prop="firstStrategyTreeName" v-if="isList">
            <el-input v-model="form.firstStrategyTreeName" @input="change1"
          /></el-form-item>

          <el-form-item label="取值类型" prop="firstStrategyTreeRule">
            <el-select
              v-model="form.firstStrategyTreeRule"
              class="m-2"
              placeholder="请选择取值类型"
              size="default"
            >
              <el-option
                v-for="item in valueType"
                :key="item.globalKey"
                :label="item.globalValue"
                :value="item.globalKey"
              /> </el-select
          ></el-form-item>
          <el-form-item label="策略类型" prop="strategyTypeCode">
            <el-select
              v-model="form.strategyTypeCode"
              class="m-2"
              placeholder="请选择策略类型"
              size="default"
            >
              <el-option
                v-for="item in strategyType"
                :key="item.strategyTypeCode"
                :label="item.strategyTypeName"
                :value="item.strategyTypeCode"
              /> </el-select
          ></el-form-item> -->
          <!-- <el-form-item label="利润表">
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
                  @click="profitFlag = true"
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
                  @click="profitFlag = true"
                  class="ml-1"
                >
                  添加
                </el-button>
              </span>
            </div>
          </el-form-item>  -->
        </el-col>
        <el-col :span="10">
          <el-form-item
            label="策略组编码"
            prop="strategyGroupCode"
            v-if="isList"
          >
            <el-input v-model="form.strategyGroupCode"
          /></el-form-item>
          <!-- <el-form-item label="通用编码" prop="firstStrategyTreeCode" v-if="isList">
            <el-input v-model="form.firstStrategyTreeCode"
          /></el-form-item> -->

          <!-- <el-form-item label="首款规则" prop="firstStrategyRule">
            <el-select
              v-model="form.firstStrategyRule"
              class="m-2"
              placeholder="请选择首款规则"
              size="default"
            >
              <el-option
                v-for="item in regulation"
                :key="item.globalKey"
                :label="item.globalValue"
                :value="item.globalKey"
              /> </el-select
          ></el-form-item> -->
          <!-- <el-form-item label="专版">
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
                  @click="makeupFlag = true"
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
                  @click="makeupFlag = true"
                  class="ml-1"
                >
                  添加
                </el-button>
              </span>
            </div>
          </el-form-item>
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
                  @click="combinationFlag = true"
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
                  @click="combinationFlag = true"
                  class="ml-1"
                >
                  添加
                </el-button>
              </span>
            </div>
          </el-form-item>--></el-col
        ></el-row
      >
      <el-row justify="space-around"
        ><el-col :span="22">
          <div class="flex justify-end">
            <el-button type="primary" @click="openCraft">新增</el-button>
            <el-button type="danger" @click="batches">批量删除</el-button>
          </div>

          <el-table
            ref="multipleTableRef"
            :data="tableData"
            style="width: 100%; margin-top: 20px"
            @selection-change="handleSelectionChange"
            :border="true"
          >
            <el-table-column type="selection" width="55" />
            <el-table-column
              label="策略类型"
              property="rules.type.strategyTypeName"
              align="center"
              width="100px"
            />

            <el-table-column
              property="first.strategyTreeName"
              label="通用"
              align="center"
            >
              <template #default="{ row }">
                <div>
                  <el-tag v-for="item in row.first">{{
                    item.strategyTreeName
                  }}</el-tag>
                </div>
              </template>
            </el-table-column>

            <el-table-column
              property="combination.strategyTreeName"
              label="合拼"
              align="center"
            />
            <el-table-column
              property="makeup.strategyTreeName"
              label="专版"
              align="center"
            />

            <el-table-column
              property="proof.strategyTreeName"
              label="打样"
              width="200px"
              align="center"
            />
            <el-table-column label="操作" align="center" width="120px">
              <template #default="scope">
                <div class="flex justify-center">
                  <span
                    class="text-blue-500 cursor-pointer mr-2 whitespace-nowrap"
                    @click="edit(scope.row, scope.$index, false)"
                    >编辑</span
                  >
                  <span
                    class="text-blue-500 cursor-pointer mr-2 whitespace-nowrap"
                    @click="edit(scope.row, scope.$index, true)"
                    >复制</span
                  >
                  <span
                    class="cursor-pointer text-red-500 whitespace-nowrap"
                    @click="del(scope.$index)"
                    >删除</span
                  >
                </div>
              </template>
            </el-table-column>
          </el-table>
        </el-col></el-row
      >

      <el-row justify="end">
        <el-button
          type="primary"
          @click="save"
          style="margin-right: 30px; width: 100px; margin-top: 20px"
          >确定</el-button
        ><el-button
          @click="emit('close')"
          style="margin-right: 30px; width: 100px; margin-top: 20px"
          >取消</el-button
        ></el-row
      >
    </el-form>
    <selectProfit
      v-if="profitFlag"
      :open="profitFlag"
      @close="profitFlag = false"
      @save="saveProfit"
      :defaultCodes="profitList.map((i) => i.profitFormCode)"
    />
    <SelectStrategyTree
      v-if="makeupFlag"
      :open="makeupFlag"
      @saveFollow="saveMakeup"
      @close="makeupFlag = false"
      :defaultCodes="makeupList.map((i) => i.strategyTreeCode)"
      selection="single"
    ></SelectStrategyTree>
    <SelectStrategyTree
      v-if="combinationFlag"
      :open="combinationFlag"
      @saveFollow="savecombination"
      @close="combinationFlag = false"
      :defaultCodes="combinationList.map((i) => i.strategyTreeCode)"
      selection="single"
    ></SelectStrategyTree>
    <Craft
      v-if="craftFlag"
      v-model:craftFlag="craftFlag"
      @clsoeCraft="clsoeCraft"
      @saveCraft="saveCraft"
      v-model:DetailData="DetailData"
      :tableData="tableData"
      :product="[props.data]"
      :isCopy="isCopy"
    ></Craft>
  </el-dialog>
</template>
<script setup>
import { reactive, ref, defineEmits, defineProps } from 'vue'
import RoleStrategyAPI from '@/api/__generated__/RoleStrategy'
import GlobalAPI from '@/api/__generated__/Global'
import Product from '@/api/__generated__/Product'
import { customPinyin, pinyin } from 'pinyin-pro'
import { ElMessage } from 'element-plus'
import selectProfit from '@/components/selectProfit'
import SelectStrategyTree from '@/components/SelectStrategyTree'
import Craft from './Craft.vue'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  data: {
    type: Object,
    default: {}
  },
  isList: {
    type: Boolean,
    default: true
  },
  list: {
    type: Array,
    default: []
  }
})
const emit = defineEmits()
const form = reactive({
  strategyGroupName: '',
  strategyGroupCode: ''
})

const product = ref()
const formRef = ref(null)
const strategyType = ref([])
const regulation = ref([])
const loading = ref(false)
const valueType = ref([])
const profitList = ref([])
const profitFlag = ref(false)
const combinationList = ref([])
const proofList = ref([])
const makeupList = ref([])
const makeupFlag = ref(false)
const combinationFlag = ref(false)
const tableData = ref([])
const tableData2 = ref([])
const craftFlag = ref(false)
const isCopy = ref(false)
const DetailData = ref()
const row = ref()
const typeList = ref([])
const listForm = reactive({
  page: 1,
  pageSize: 10,
  code: '',
  conditions: '',
  category: [],
  type: '',
  required: ''
})
const rules = reactive({
  firstStrategyTreeName: [
    {
      required: true,
      message: '缺少首款策略树名称',
      trigger: 'blur'
    }
  ],
  firstStrategyTreeCode: [
    {
      required: true,
      message: '缺少首款策略树编码',
      trigger: 'blur'
    }
  ],
  strategyGroupName: [
    {
      required: true,
      message: '缺少策略组名称',
      trigger: 'blur'
    }
  ],
  strategyGroupCode: [
    {
      required: true,
      message: '缺少策略组编码',
      trigger: 'blur'
    }
  ],
  firstStrategyRule: [
    {
      required: true,
      message: '缺少首款规则',
      trigger: 'blur'
    }
  ],
  strategyTypeCode: [
    {
      required: true,
      message: '缺少策略类型',
      trigger: 'blur'
    }
  ],
  firstStrategyTreeRule: [
    {
      required: true,
      message: '缺少首款取值类型',
      trigger: 'blur'
    }
  ]
})

const init = () => {
  getTypeList()
  if (props.isList) {
    product.value = props.data
    form.firstStrategyTreeName = props.data.finishedProductName + '首款策略树'

    form.strategyGroupName = props.data.finishedProductName + '策略组'
    change1(form.firstStrategyTreeName)

    change3(form.strategyGroupName)
  }

  getStrategyType()

  getGlobal2()
}
const getStrategyType = async () => {
  const { data } = await RoleStrategyAPI.getStrategyPage(listForm)
  strategyType.value = data.records
}

const getGlobal2 = async () => {
  const { data } = await GlobalAPI.getGlobalList([1])
  valueType.value = data
}
const change1 = (val) => {
  let code = pinyin(val, { pattern: 'first', type: 'array' }).join('')
  let str = pinyin(code, {
    toneType: 'none'
  })
    .replace(/\s/g, '')
    .toUpperCase()
  form.firstStrategyTreeCode = str
}

const change3 = (val) => {
  let code = pinyin(val, { pattern: 'first', type: 'array' }).join('')
  let str = pinyin(code, {
    toneType: 'none'
  })
    .replace(/\s/g, '')
    .toUpperCase()
  form.strategyGroupCode = str
}

const typeName = (val) => {
  let arr = strategyType.value.filter((i) => i.strategyTypeCode == val)
  return arr[0].strategyTypeName
}

const saveProfit = (val) => {
  profitList.value = val
  profitFlag.value = false
}
const saveMakeup = (val) => {
  makeupList.value = val
  makeupFlag.value = false
}
const savecombination = (val) => {
  combinationList.value = val
  combinationFlag.value = false
}
const save = async () => {
  const valid = await formRef.value.validate()
  if (!valid) return false

  loading.value = true

  let stor = 'SO-' + form.strategyGroupCode
  const data=JSON.parse(JSON.stringify(tableData.value))
  const body = {
    saleFinishedProductDetailsVo: props.data,
    strategyOrgDTO: {
      strategyGroupName: form.strategyGroupName,
      strategyGroupCode: stor,
      strategyGroupCateCode: 'OC-WFL',
      orgLimitInfoList: data.map((item) => {
        item.first.forEach(i=>{
          i.profitItemList=changearr(i.profitItemList)
        })
        if(item.combination){
        item.combination.profitItemList=changearr(item.combination.profitItemList)
       }
        if(item.makeup){
        item.makeup.profitItemList=changearr(item.makeup.profitItemList)
       }
        if(item.proof){
        item.proof.profitItemList=changearr(item.proof.profitItemList)
       }
        return {
          strategyGroupCode: stor,
          firstTreeInfoList: item.first,
          collectTreeInfoDTO: item.combination,
          combTreeInfoDTO: item.makeup,
          proofTreeInfoDTO: item.proof,
          strategyTypeCode: item.rules.type.strategyTypeCode
        }
      }),

      // [
      //   {
      //     ...form,
      //     strategyGroupCode: stor,
      //     firstStrategyTreeCode: "SR-" + form.firstStrategyTreeCode,

      //     strategyTypeName: typeName(form.strategyTypeCode),
      //   },
      // ]
      orgProductRels: [
        {
          strategyGroupCode: stor,
          finishedProductCode: props.data.finishedProductCode,
          finishedProductName: props.data.finishedProductName
        }
      ]
    }
  }

  // if (profitList.value.length) {
  //   body.strategyOrgVO.orgLimitVOList[0].profitRelCode =
  //     profitList.value[0].profitFormCode;
  // }
  if (makeupList.value.length) {
    body.strategyOrgVO.orgLimitVOList[0].combStrategyTreeCode =
      makeupList.value[0].strategyTreeCode
  }
  if (combinationList.value.length) {
    body.strategyOrgVO.orgLimitVOList[0].collectStrategyTreeCode =
      combinationList.value[0].strategyTreeCode
  }
  if (proofList.value.length) {
    body.strategyOrgVO.orgLimitVOList[0].proofStrategyTreeCode =
      proofList.value[0].strategyTreeCode
  }
  try {
    const res = await Product.saveProductStrategyOrgRel(body)
    if (res.code == 200) {
      ElMessage({
        message: '新增策略组成功',
        type: 'success'
      })
    }
    loading.value = false
    emit('save')
  } catch (err) {
    loading.value = false
  }
}
const clsoeCraft = () => {
  craftFlag.value = false
  DetailData.value = {}
}
const openCraft = () => {
  craftFlag.value = true
  DetailData.value = null
}
const batches = () => {
  tableData.value = tableData.value.filter(
    (item) => !selection.value.includes(item)
  )
}
const saveCraft = (val1, val2, val3, val4, val5) => {
  let obj = {
    first: val1,
    rules: val2,
    makeup: val3,
    combination: val4,
    proof: val5
  }

  if (isCopy.value) {
    tableData.value.push(obj)
  } else {
    if (DetailData.value != null) {
      let i = DetailData.value.index
      tableData.value[i] = obj
    } else {
      tableData.value.push(obj)
    }
  }
  console.log(obj)
  craftFlag.value = false
  DetailData.value = {}
}

const edit = (row, i, flag) => {
  row.index = i
  isCopy.value = flag
  craftFlag.value = true
  DetailData.value = row
}
const del = (index) => {
  tableData.value.splice(index, 1)
}
const changearr = (arr) => {
  arr.forEach((i) => {
    if (i.endNum == '') {
      i.endNum = 2147483647
    } else {
      i.endNum = Number(i.endNum) * 100
    }
    i.startNum = Number(i.startNum) * 100
    i.fixedNum = Number(i.fixedNum) * 100
    i.resultValue = i.resultValue * 100
    typeList.value.forEach((i2) => {
      if (i2.globalKey == i.dealTypeValue) {
        i.typeName = i2.globalValue
      }
    })
  })
  return arr
}
const getTypeList = async () => {
  const res = await GlobalAPI.getGlobalList([16])
  typeList.value = res.data
}
</script>
<style scoped lang="scss">
.el-select {
  margin: 0;
}
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 100%;
  border-radius: 4px;
  padding: 0px 8px 3px;
}
</style>
