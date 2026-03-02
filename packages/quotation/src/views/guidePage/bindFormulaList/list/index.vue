<template>
  <el-table
    ref="tableRef"
    row-key="finishedProductCode"
    border
    :data="data"
    style="max-width: 1500px"
    :expand-row-keys="expands"
    lazy
  >
    <el-table-column
      align="center"
      :label="props.depth === 0 ? '产品' : '部件'"
      prop="finishedProductName"
      show-overflow-tooltip
    >
    </el-table-column>
    <el-table-column
      align="center"
      label="编号"
      prop="finishedProductCode"
      show-overflow-tooltip
    >
    </el-table-column>
    <el-table-column align="center" label="展开方式" v-if="props.nowStep == 0">
      <template #default="{ row }">
        <div class="flex flex-col justify-center items-center">
          <el-select
            v-for="(item, index) in row.expansionList"
            :key="item?.expansionCode || `extra-${index}`"
            v-model="row.expansionList[index]"
            filterable
            clearable
            remote
            default-first-option
            class="m-1 w-[80%] select-wrapper"
            fit-input-width
            reserve-keyword
            value-key="expansionCode"
            placeholder="方式名称/编号"
            :value-on-clear="() => null"
            :remote-method="(val) => queryData(val, 'expansion', row)"
            :loading="loading"
            @change="
              (val) => handleSelectUpdateAttr(val, 'expansion', row, index)
            "
          >
            <template #label>
              {{ item.expansionName + '(' + item.expansionCode + ')' }}
            </template>
            <el-option
              v-for="item in expansionList"
              :key="item.expansionCode"
              :label="item.expansionName + '(' + item.expansionCode + ')'"
              :value="item"
            />
          </el-select>
          <el-select
            v-model="expansionCodeAppend"
            filterable
            clearable
            remote
            class="m-1 w-[80%]"
            default-first-option
            fit-input-width
            reserve-keyword
            value-key="expansionCode"
            placeholder="方式名称/编号"
            :value-on-clear="() => null"
            :remote-method="(val) => queryData(val, 'expansion', row)"
            :loading="loading"
            @change="(val) => handleSelectUpdateAttr(val, 'expansion', row)"
          >
            <template #label>
              {{
                expansionCodeAppend.expansionName +
                '(' +
                expansionCodeAppend.expansionCode +
                ')'
              }}
            </template>
            <el-option
              v-for="item in expansionList"
              :key="item.expansionCode"
              :label="item.expansionName + '(' + item.expansionCode + ')'"
              :value="item"
            />
          </el-select>
        </div>
      </template>
    </el-table-column>
    <el-table-column align="center" label="重量公式" v-if="props.nowStep == 1">
      <template #default="{ row }">
        <el-select
          v-model="row.weightFormulaRelVO"
          filterable
          clearable
          remote
          class="m-1 w-[80%]"
          default-first-option
          fit-input-width
          reserve-keyword
          value-key="weightFormulaCode"
          placeholder="公式名称/编号"
          :value-on-clear="() => null"
          :remote-method="(val) => queryData(val, 'combination')"
          :loading="loading"
          @change="(val) => handleSelectUpdateAttr(val, 'weight', row)"
        >
          <template #label>
            {{
              row.weightFormulaRelVO.weightFormulaName
                ? row.weightFormulaRelVO.weightFormulaName +
                  '(' +
                  row.weightFormulaRelVO.weightFormulaCode +
                  ')'
                : row.weightFormulaRelVO.formulaCode
                  ? row.weightFormulaRelVO.formulaName +
                    '(' +
                    row.weightFormulaRelVO.formulaCode +
                    ')'
                  : null
            }}
          </template>
          <el-option
            v-for="item in combinationList"
            :key="item.formulaCode"
            :label="item.formulaName + '(' + item.formulaCode + ')'"
            :value="item"
          />
        </el-select>
      </template>
    </el-table-column>
    <el-table-column align="center" label="体积公式" v-if="props.nowStep == 2">
      <template #default="{ row }">
        <el-select
          v-model="row.volumeFormulaRelVO"
          filterable
          clearable
          remote
          class="m-1 w-[80%]"
          default-first-option
          fit-input-width
          reserve-keyword
          value-key="volumeFormulaCode"
          placeholder="公式名称/编号"
          :value-on-clear="() => null"
          :remote-method="(val) => queryData(val, 'combination')"
          :loading="loading"
          @change="(val) => handleSelectUpdateAttr(val, 'volume', row)"
        >
          <template #label>
            {{
              row.volumeFormulaRelVO.volumeFormulaName
                ? row.volumeFormulaRelVO.volumeFormulaName +
                  '(' +
                  row.volumeFormulaRelVO.volumeFormulaCode +
                  ')'
                : row.volumeFormulaRelVO.formulaCode
                  ? row.volumeFormulaRelVO.formulaName +
                    '(' +
                    row.volumeFormulaRelVO.formulaCode +
                    ')'
                  : null
            }}
          </template>
          <el-option
            v-for="item in combinationList"
            :key="item.formulaCode"
            :label="item.formulaName + '(' + item.formulaCode + ')'"
            :value="item"
          />
        </el-select>
      </template>
    </el-table-column>
    <el-table-column align="center" label="面积公式" v-if="props.nowStep == 3">
      <template #default="{ row }">
        <el-select
          v-model="row.areaFormulaRelVO"
          filterable
          clearable
          remote
          class="m-1 w-[80%]"
          default-first-option
          fit-input-width
          reserve-keyword
          value-key="areaFormulaCode"
          placeholder="公式名称/编号"
          :value-on-clear="() => null"
          :remote-method="(val) => queryData(val, 'combination')"
          :loading="loading"
          @change="(val) => handleSelectUpdateAttr(val, 'area', row)"
        >
          <template #label>
            {{
              row.areaFormulaRelVO.areaFormulaName
                ? row.areaFormulaRelVO.areaFormulaName +
                  '(' +
                  row.areaFormulaRelVO.areaFormulaCode +
                  ')'
                : row.areaFormulaRelVO.formulaCode
                  ? row.areaFormulaRelVO.formulaName +
                    '(' +
                    row.areaFormulaRelVO.formulaCode +
                    ')'
                  : null
            }}
          </template>
          <el-option
            v-for="item in combinationList"
            :key="item.formulaCode"
            :label="item.formulaName + '(' + item.formulaCode + ')'"
            :value="item"
          />
        </el-select>
      </template>
    </el-table-column>
    <el-table-column align="center" label="策略" v-if="props.nowStep == 4">
      <template #default="{ row }">
        <el-select
          v-model="row.strategyVO"
          filterable
          clearable
          remote
          class="m-1 w-[80%]"
          default-first-option
          fit-input-width
          value-key="strategyCode"
          reserve-keyword
          placeholder="名称/编号"
          :value-on-clear="() => null"
          :remote-method="(val) => queryData(val, 'strategy')"
          :loading="loading"
          @change="(val) => handleSelectUpdateAttr(val, 'strategy', row)"
        >
          <template #label>
            {{
              row.strategyVO.strategyName
                ? row.strategyVO.strategyName +
                  '(' +
                  row.strategyVO.strategyCode +
                  ')'
                : null
            }}
          </template>
          <el-option
            v-for="item in strategyList"
            :key="item.strategyCode"
            :label="item.strategyName + '(' + item.strategyCode + ')'"
            :value="item"
          />
        </el-select>
      </template>
    </el-table-column>
    <el-table-column
      align="center"
      width="150"
      label="操作"
      v-if="props.nowStep == 4"
    >
      <template #default="{ row }">
        <div class="flex flex-col justify-center items-center">
          <div class="m-1">
            <el-button
              size="small"
              @click="handleAddStrategy(row)"
              class="hover:text-[#165DFF]"
              >添加策略
            </el-button>
          </div>
          <div class="m-1">
            <el-button
              size="small"
              :disabled="!row.strategyVO?.strategyCode"
              @click="handleEditStrategy(row)"
              class="hover:text-[#165DFF]"
              >编辑策略
            </el-button>
          </div>
        </div>
      </template>
    </el-table-column>
  </el-table>
</template>

<script setup name="ProductList">
import { defineProps, onMounted } from 'vue'
import {
  ProductAPI,
  ExpansionAPI,
  FormulaTogetherAPI,
  AbstractStrategyAPI
} from '@/api/__generated__'

import to from 'await-to-js'
import router from '@/router'

const { saveSaleFinishProductExpansionRel } = ProductAPI

const { expansionPage, getUnusedExpansion } = ExpansionAPI
const { getCombinationPage } = FormulaTogetherAPI
const { strategyList: getStrategyList } = AbstractStrategyAPI

const props = defineProps({
  data: {
    type: [Array, Object]
  },
  depth: {
    type: Number,
    default: 0
  },
  nowStep: {
    type: Number,
    default: 0
  },
  anotherData: {
    type: [Array, Object]
  }
})

const loading = ref(false)
const expands = ref()
const tableRef = ref(null)
const expansionCodeAppend = ref('')

const needsUpdateDataEmit = defineEmits(['needsUpdateData'])

const handleSelectUpdateAttr = async (value, type, row, index) => {
  console.log('1232131232', value, type, row, index)

  switch (type) {
    case 'expansion':
      // 如果有值，把 row 和 始终保留+1的输入框 的值拼接起来，拆掉空值，让始终保留空值的input 继续为空

      if (expansionCodeAppend.value) {
        row.expansionList.push(expansionCodeAppend.value)
        expansionCodeAppend.value = null
      }

      row.expansionList = row.expansionList.filter((item) => item)

      break
    case 'combination':
      break
    case 'strategy':
      break
    default:
      break
  }
}

const handleAddStrategy = (row) => {
  router.push({
    name: 'AddStrategy',
    query: {
      type: 'add',
      product: JSON.stringify(row)
    }
  })
}

const handleEditStrategy = (row) => {
  router.push({
    name: 'AddStrategy',
    query: {
      type: 'edit',
      code: row.strategyVO.strategyCode
    }
  })
}

const expansionList = ref([])
const combinationList = ref([])
const strategyList = ref([])

const queryData = async (queryString, type, row) => {
  loading.value = true

  const body = {
    category: [],
    code: '',
    conditions: '',
    orgCode: '',
    page: 1,
    pageSize: 100,
    required: '',
    togetherType: '',
    type: ''
  }
  if (queryString) {
    body.conditions = queryString
  }
  switch (type) {
    case 'expansion':
      const [error, response] = await to(getUnusedExpansion(body))
      if (!error) {
        const existingCodes = [
          ...props.data.flatMap(
            (item) => item.expansionList?.map((exp) => exp.expansionCode) || []
          ),
          ...props.anotherData.flatMap(
            (item) => item.expansionList?.map((exp) => exp.expansionCode) || []
          )
        ]

        expansionList.value = response.data.records.filter(
          (item) => !existingCodes.includes(item.expansionCode)
        )
      }
      break
    case 'combination':
      const [error1, response1] = await to(getCombinationPage(body))
      if (!error1) {
        combinationList.value = response1.data.records.map((item) => ({
          ...item,
          weightFormulaCode: item.formulaCode,
          volumeFormulaCode: item.formulaCode,
          areaFormulaCode: item.formulaCode
        }))
      }
      break
    case 'strategy':
      const [error2, response2] = await to(getStrategyList(body))
      if (!error2) {
        strategyList.value = response2.data.records
      }
      break
    default:
      break
  }
  loading.value = false
}

onMounted(() => {
  // getData()
  // console.log('props.data', props.data)
  // saveSaleFinishProductExpansionRel({
  //   finishedProductCode: 'FP- ZGDH',
  //   formulaCode: ['PE-CTHWH-DBFK-ZKFS-DP1']
  // })
})
</script>

<style lang="scss" scoped>
.select-wrapper {
  :deep(.el-select__wrapper) {
    font-size: 12px;
  }
}
</style>
