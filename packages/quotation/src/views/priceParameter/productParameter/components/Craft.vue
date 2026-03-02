<template>
  <el-dialog
    v-model="props.craftFlag"
    title="策略组"
    @close="clsoeCraft"
    @opened="open"
    close-on-press-escape
    align-center
    append-to-body
    draggable
    z-index="2000"
    width="1200px"
  >
    <el-form :model="form" label-width="150px">
      <el-form-item label="通用">
        <div class="content-wrapper">
          <span v-if="first.length && !firstDefault">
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
          <span v-else-if="!firstDefault" style="margin-right: 4px">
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
          <el-button
            size="small"
            type="primary"
            v-if="!firstDefault"
            @click="
              () => {
                firstDefault = true
                first = []
                firstTabsList = [
                  {
                    label: '通用默认',
                    value: 'firstDefault',
                    list: []
                  }
                ]
                num1 += 1
                activeName = 'firstDefault'
              }
            "
            class="ml-1"
          >
            默认
          </el-button>
          <el-button
            v-else
            size="small"
            type="primary"
            @click="
              () => {
                firstDefault = false
                firstTabsList = []
                activeName = ''
                if (firstTabsList.length) {
                  activeName = firstTabsList[0].value
                } else if (makeupTabsList.length) {
                  activeName = makeupTabsList[0].value
                } else if (combinationTabsList.length) {
                  activeName = combinationTabsList[0].value
                }
              }
            "
            class="ml-1"
          >
            取消默认
          </el-button>
        </div>
      </el-form-item>

      <div v-if="firstDefault" class="flex w-full">
        <el-form-item label="策略树名称">
          <el-input
            v-model="form.firstStrategyTreeName"
            style="width: 260px"
            @input="
              (val) => {
                form.firstStrategyTreeCode = change(val)
              }
            " /></el-form-item
        ><el-form-item label="策略树编码"
          ><el-input style="width: 260px" v-model="form.firstStrategyTreeCode"
        /></el-form-item>
      </div>

      <el-form-item label="专版">
        <div class="content-wrapper">
          <span v-if="makeupList.length && !makeupDefault">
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
          <span v-else-if="!makeupDefault" style="margin-right: 4px">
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
          <el-button
            size="small"
            type="primary"
            v-if="!makeupDefault"
            @click="
              () => {
                makeupDefault = true
                makeupList = []
                makeupTabsList = [
                  {
                    label: '专版默认',
                    value: 'makeupDefault',
                    list: []
                  }
                ]
                activeName = 'makeupDefault'
                num2 += 1
              }
            "
            class="ml-1"
          >
            默认
          </el-button>
          <el-button
            v-else
            size="small"
            type="primary"
            @click="
              () => {
                makeupDefault = false
                makeupTabsList = []
                activeName = ''
                if (firstTabsList.length) {
                  activeName = firstTabsList[0].value
                } else if (makeupTabsList.length) {
                  activeName = makeupTabsList[0].value
                } else if (combinationTabsList.length) {
                  activeName = combinationTabsList[0].value
                }
              }
            "
            class="ml-1"
          >
            取消默认
          </el-button>
        </div>
      </el-form-item>

      <div v-if="makeupDefault" class="flex w-full">
        <el-form-item label="策略树名称">
          <el-input
            v-model="form.makeupStrategyTreeName"
            style="width: 260px"
            @input="
              (val) => {
                form.makeupStrategyTreeCode = change(val)
              }
            " /></el-form-item
        ><el-form-item label="策略树编码"
          ><el-input style="width: 260px" v-model="form.makeupStrategyTreeCode"
        /></el-form-item>
      </div>

      <el-form-item label="合拼">
        <div class="content-wrapper">
          <span v-if="combinationList.length && !combinationDefault">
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
          <span v-else-if="!combinationDefault" style="margin-right: 4px">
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
          <el-button
            size="small"
            type="primary"
            v-if="!combinationDefault"
            @click="
              () => {
                combinationDefault = true
                combinationList = []
                combinationTabsList = [
                  {
                    label: '合拼默认',
                    value: 'combinationDefault',
                    list: []
                  }
                ]
                activeName = 'combinationDefault'
                num3 += 1
              }
            "
            class="ml-1"
          >
            默认
          </el-button>
          <el-button
            v-else
            size="small"
            type="primary"
            @click="
              () => {
                combinationDefault = false
                combinationTabsList = []
                activeName = ''
                if (firstTabsList.length) {
                  activeName = firstTabsList[0].value
                } else if (makeupTabsList.length) {
                  activeName = makeupTabsList[0].value
                } else if (combinationTabsList.length) {
                  activeName = combinationTabsList[0].value
                }
              }
            "
            class="ml-1"
          >
            取消默认
          </el-button>
        </div>
      </el-form-item>
      <div v-if="combinationDefault" class="flex w-full">
        <el-form-item label="策略树名称">
          <el-input
            v-model="form.combinationStrategyTreeName"
            style="width: 260px"
            @input="
              (val) => {
                form.combinationStrategyTreeCode = change(val)
              }
            " /></el-form-item
        ><el-form-item label="策略树编码"
          ><el-input
            style="width: 260px"
            v-model="form.combinationStrategyTreeCode"
        /></el-form-item>
      </div>
      <el-form-item label="打样">
        <div class="content-wrapper">
          <span v-if="proofList.length && !proofDefault">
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
          <span v-else-if="!proofDefault" style="margin-right: 4px">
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
          <el-button
            size="small"
            type="primary"
            v-if="!proofDefault"
            @click="
              () => {
                proofDefault = true
                proofList = []
                proofTabsList = [
                  {
                    label: '打样默认',
                    value: 'proofDefault',
                    list: []
                  }
                ]
                activeName = 'proofDefault'
                num4 += 1
              }
            "
            class="ml-1"
          >
            默认
          </el-button>
          <el-button
            v-else
            size="small"
            type="primary"
            @click="
              () => {
                proofDefault = false
                proofTabsList = []
                activeName = ''
                if (firstTabsList.length) {
                  activeName = firstTabsList[0].value
                } else if (makeupTabsList.length) {
                  activeName = makeupTabsList[0].value
                } else if (combinationTabsList.length) {
                  activeName = combinationTabsList[0].value
                } else if (proofTabsList.length) {
                  activeName = proofTabsList[0].value
                }
              }
            "
            class="ml-1"
          >
            取消默认
          </el-button>
        </div>
      </el-form-item>
      <div v-if="proofDefault" class="flex w-full">
        <el-form-item label="策略树名称">
          <el-input
            v-model="form.proofStrategyTreeName"
            style="width: 260px"
            @input="
              (val) => {
                form.proofStrategyTreeCode = change(val)
              }
            " /></el-form-item
        ><el-form-item label="策略树编码"
          ><el-input style="width: 260px" v-model="form.proofStrategyTreeCode"
        /></el-form-item>
      </div>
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
          /> </el-select
      ></el-form-item>
      <!-- <el-form-item label="取值类型 ">
        <el-select
          v-model="firstValueType"
          placeholder="请选择类型"
          size="large"
        >
          <el-option
            v-for="item in valueType"
            :key="item.globalKey"
            :label="item.globalValue"
            :value="item.globalKey"
          /> </el-select
      ></el-form-item> -->
    </el-form>
    <div class="mb-5 w-[90%] mx-auto">
      <el-tabs v-model="activeName">
        <el-tab-pane
          v-for="item in firstTabsList"
          :label="item.label"
          :name="item.value"
        >
          <Profit
            :data="item.list"
            :flag="num1"
            :typeList="typeList"
            @change="
              (val) => {
                item.list = val
              }
            "
          />
        </el-tab-pane>
        <el-tab-pane
          v-for="item in makeupTabsList"
          :label="item.label"
          :name="item.value"
        >
          <Profit
            :data="item.list"
            :flag="num2"
            :typeList="typeList"
            @change="
              (val) => {
                item.list = val
              }
            "
          />
        </el-tab-pane>
        <el-tab-pane
          v-for="item in combinationTabsList"
          :label="item.label"
          :name="item.value"
        >
          <Profit
            :data="item.list"
            :flag="num3"
            :typeList="typeList"
            @change="
              (val) => {
                item.list = val
              }
            "
          />
        </el-tab-pane>
        <el-tab-pane
          v-for="item in proofTabsList"
          :label="item.label"
          :name="item.value"
        >
          <Profit
            :data="item.list"
            :flag="num4"
            :typeList="typeList"
            @change="
              (val) => {
                item.list = val
              }
            "
          />
        </el-tab-pane>
      </el-tabs>
    </div>
    <el-row justify="end">
      <el-col :span="4">
        <el-button @click="save" type="primary">确定</el-button
        ><el-button @click="clsoeCraft">取消</el-button></el-col
      >
    </el-row>
  </el-dialog>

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
import Dialog from '@qiyin/components/Dialog'
import AbstractStrategyTreeAPI from '@/api/__generated__/AbstractStrategyTree'
import AddStrategyTree from '@/components/AddStrategyTree/addStrategyTree.vue'
import { ElMessage, componentSizeMap } from 'element-plus'
import Follow from '@/components/SelectStrategyTree'
import draggable from 'vuedraggable'
import { pinyin } from 'pinyin-pro'
import Profit from './profit.vue'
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
const profitFlag = ref(false)
const followFlag = ref(false)
const combinationList = ref([])
const proofList = ref([])
const rowData = ref([])
const type = ref()
const strategyTypeCode = ref('')
const strategyMultipleTableRef = ref(null)
const valueType = ref([])
const makeupList = ref([])
const firstValueType = ref('GC_RULE_MIN')
const firstDefault = ref(false)
const combinationDefault = ref(false)
const proofDefault = ref(false)
const makeupDefault = ref(false)
const selectionType = ref('multi')
const firstTabsList = ref([])
const makeupTabsList = ref([])
const combinationTabsList = ref([])
const proofTabsList = ref([])
const activeName = ref('')
const typeList = ref([])
const num1 = ref(0)
const num2 = ref(0)
const num3 = ref(0)
const num4 = ref(0)
const form = reactive({
  firstStrategyTreeName: '',
  firstStrategyTreeCode: '',
  makeupStrategyTreeName: '',
  makeupStrategyTreeCode: '',
  combinationStrategyTreeName: '',
  combinationStrategyTreeCode: '',
  proofStrategyTreeCode: '',
  proofStrategyTreeName: ''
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

const open = async () => {
  await getGlobal2()
  await getStrategyType()
  await getTypeList()
  let strategyTypeName = craftForm.type.strategyTypeName
    ? craftForm.type.strategyTypeName
    : ''
  strategyTypeName = strategyTypeName.replace(/报价/g, '') + '-'
  form.firstStrategyTreeName =
    strategyTypeName + props.product[0].finishedProductName + '通用策略树'
  form.firstStrategyTreeCode = change(form.firstStrategyTreeName)
  form.makeupStrategyTreeName =
    strategyTypeName + props.product[0].finishedProductName + '专版策略树'
  form.makeupStrategyTreeCode = change(form.makeupStrategyTreeName)
  form.combinationStrategyTreeName =
    strategyTypeName + props.product[0].finishedProductName + '合拼策略树'
  form.combinationStrategyTreeCode = change(form.combinationStrategyTreeName)
  form.proofStrategyTreeName =
    strategyTypeName + props.product[0].finishedProductName + '打样策略树'
  form.proofStrategyTreeCode = change(form.proofStrategyTreeName)
  if (props.DetailData) {
    craftForm.rule = props.DetailData.rules.rule
    // globalKey.value = props.DetailData.rules.rule.globalKey;

    if (props.DetailData.first?.length) {
      if (props.DetailData.first[0].defaultAdd) {
        firstDefault.value = true
        form.firstStrategyTreeName = props.DetailData.first[0].strategyTreeName
        form.firstStrategyTreeCode =
          props.DetailData.first[0].strategyTreeCode.slice(3)

        firstTabsList.value = [
          {
            label: '通用默认',
            value: 'firstDefault',
            list: props.DetailData.first[0].profitItemList
          }
        ]
      } else {
        first.value = props.DetailData.first
        firstTabsList.value = props.DetailData.first.map((item) => {
          return {
            label: item.strategyTreeName,
            value: item.strategyTreeCode,
            list: item.profitItemList
          }
        })
      }
      if (props.DetailData.first[0].type) {
        firstValueType.value = props.DetailData.first[0].type.globalKey
      }
    }

    if (!props.isCopy) {
      strategyTypeCode.value = props.DetailData.rules.type.strategyTypeCode
      craftForm.type = props.DetailData.rules.type
    }

    // if (props.DetailData.profit) {
    //   profitList.value[0] = props.DetailData.profit;
    // }
    if (props.DetailData.makeup) {
      if (props.DetailData.makeup.defaultAdd) {
        makeupDefault.value = true

        form.makeupStrategyTreeName = props.DetailData.makeup.strategyTreeName
        form.makeupStrategyTreeCode =
          props.DetailData.makeup.strategyTreeCode.slice(3)
        makeupTabsList.value = [
          {
            label: '专版默认',
            value: 'makeupDefault',
            list: props.DetailData.makeup.profitItemList
          }
        ]
      } else {
        makeupList.value[0] = props.DetailData.makeup
        makeupTabsList.value = [
          {
            label: props.DetailData.makeup.strategyTreeName + '-专版',
            value: props.DetailData.makeup.strategyTreeCode + '-ZB',
            list: props.DetailData.makeup.profitItemList
          }
        ]
      }
    }
    if (props.DetailData.combination) {
      if (props.DetailData.combination.defaultAdd) {
        combinationDefault.value = true
        form.combinationStrategyTreeName =
          props.DetailData.combination.strategyTreeName
        form.combinationStrategyTreeCode =
          props.DetailData.combination.strategyTreeCode.slice(3)

        combinationTabsList.value = [
          {
            label: '合拼默认',
            value: 'combinationDefault',
            list: props.DetailData.combination.profitItemList
          }
        ]
      } else {
        combinationList.value[0] = props.DetailData.combination
        combinationTabsList.value = [
          {
            label: props.DetailData.combination.strategyTreeName + '-合拼',
            value: props.DetailData.combination.strategyTreeCode + '-HP',
            list: props.DetailData.combination.profitItemList
          }
        ]
      }
    }
    if (props.DetailData.proof) {
      if (props.DetailData.proof.defaultAdd) {
        proofDefault.value = true
        form.proofStrategyTreeName = props.DetailData.proof.strategyTreeName
        form.proofStrategyTreeCode =
          props.DetailData.proof.strategyTreeCode.slice(3)

        proofTabsList.value = [
          {
            label: '打样默认',
            value: 'proofDefault',
            list: props.DetailData.proof.profitItemList
          }
        ]
      } else {
        proofList.value[0] = props.DetailData.proof
        proofTabsList.value = [
          {
            label: props.DetailData.proof.strategyTreeName + '-打样',
            value: props.DetailData.proof.strategyTreeCode + '-DY',
            list: props.DetailData.proof.profitItemList
          }
        ]
      }
    }
  }
  if (firstTabsList.value.length) {
    activeName.value = firstTabsList.value[0].value
  } else if (makeupTabsList.value.length) {
    activeName.value = makeupTabsList.value[0].value
  } else if (combinationTabsList.value.length) {
    activeName.value = combinationTabsList.value[0].value
  } else if (proofTabsList.value.length) {
    activeName.value = proofTabsList.value[0].value
  }
}
const change = (val) => {
  let code = pinyin(val, { pattern: 'first', type: 'array' }).join('')
  let str = pinyin(code, {
    toneType: 'none'
  })
    .replace(/\s/g, '')
    .toUpperCase()

  return str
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
  let str = val.slice(3)
  // if (firstDefault.value) {
  //   form.firstStrategyTreeName = form.firstStrategyTreeName.includes('-')
  //     ? form.firstStrategyTreeName.split('-').slice(1).join('-')
  //     : form.firstStrategyTreeName
  //   form.firstStrategyTreeName =
  //     craftForm.type.strategyTypeName + '-' + form.firstStrategyTreeName

  //    form.firstStrategyTreeCode=  str + form.firstStrategyTreeCode
  // }
  // if (makeupDefault.value) {
  //   form.makeupStrategyTreeName = form.makeupStrategyTreeName.includes('-')
  //     ? form.makeupStrategyTreeName.split('-').slice(1).join('-')
  //     : form.makeupStrategyTreeName
  //   form.makeupStrategyTreeName =
  //     craftForm.type.strategyTypeName + '-' + form.makeupStrategyTreeName
  //   // form.makeupStrategyTreeCode = str + form.makeupStrategyTreeCode
  // }
  // if (combinationDefault.value) {
  //   form.combinationStrategyTreeName =
  //     form.combinationStrategyTreeName.includes('-')
  //       ? form.combinationStrategyTreeName.split('-').slice(1).join('-')
  //       : form.combinationStrategyTreeName
  //   form.combinationStrategyTreeName =
  //     craftForm.type.strategyTypeName + '-' + form.combinationStrategyTreeName
  //   // form.combinationStrategyTreeName = str + form.combinationStrategyTreeName
  // }
  //   if (proofDefault.value) {
  //   form.proofStrategyTreeName =
  //     form.proofStrategyTreeName.includes('-')
  //       ? form.proofStrategyTreeName.split('-').slice(1).join('-')
  //       : form.proofStrategyTreeName
  //   form.proofStrategyTreeName =
  //     craftForm.type.strategyTypeName + '-' + form.proofStrategyTreeName
  //   // form.combinationStrategyTreeName = str + form.combinationStrategyTreeName
  // }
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
  let arr = strategyType.value.filter((i) => !i.disabled)
  if (arr.length) {
    craftForm.type = arr[0]
    strategyTypeCode.value = arr[0].strategyTypeCode
  }
}

const saveFollow = (selection) => {
  selection.forEach((item) => {
    item.profitItemList.forEach((i) => {
      if (i.endNum == 2147483647) {
        i.endNum = ''
      } else {
        i.endNum = Number(i.endNum) / 100
      }
      i.startNum = Number(i.startNum) / 100
      i.fixedNum = Number(i.fixedNum) / 100
      i.resultValue = i.resultValue / 100
      typeList.value.forEach((i2) => {
        if (i2.globalKey == i.dealTypeValue) {
          i.typeName = i2.globalValue
        }
      })
    })
  })
  let arr = []
  if (type.value == 'first') {
    first.value = selection
    arr = selection.map((item) => {
      activeName.value = item.strategyTreeCode
      return {
        label: item.strategyTreeName,
        value: item.strategyTreeCode,
        list: item.profitItemList
      }
    })
    firstTabsList.value = arr
  } else if (type.value == 'makeup') {
    makeupList.value = selection
    arr = selection.map((item) => {
      activeName.value = item.strategyTreeCode + '-ZB'
      return {
        label: item.strategyTreeName + '-专版',
        value: item.strategyTreeCode + '-ZB',
        list: item.profitItemList
      }
    })
    makeupTabsList.value = arr
  } else if (type.value == 'combination') {
    combinationList.value = selection
    arr = selection.map((item) => {
      activeName.value = item.strategyTreeCode + '-HP'
      return {
        label: item.strategyTreeName + '-合拼',
        value: item.strategyTreeCode + '-HP',
        list: item.profitItemList
      }
    })
    combinationTabsList.value = arr
  } else if (type.value == 'proof') {
    proofList.value = selection
    arr = selection.map((item) => {
      activeName.value = item.strategyTreeCode + '-DY'
      return {
        label: item.strategyTreeName + '-打样',
        value: item.strategyTreeCode + '-DY',
        list: item.profitItemList
      }
    })
    proofTabsList.value = arr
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
    if (firstDefault.value) {
      first.value[0] = {
        strategyTreeName: form.firstStrategyTreeName,
        strategyTreeCode: 'SR-' + form.firstStrategyTreeCode,
        defaultAdd: true,
        profitItemList:JSON.parse(JSON.stringify(firstTabsList.value[0].list))
      }

      first.value[0].profitItemList.forEach((item) => {
        item.linkType = 'TREE'
        item.linkCode = first.value[0].strategyTreeCode
      })
    } else {
      first.value.forEach((item, index) => {
        item.defaultAdd = false
        item.profitItemList = JSON.parse(JSON.stringify(firstTabsList.value[index].list))
        
      
      })
    }
    if (makeupDefault.value) {
      makeupList.value[0] = {
        strategyTreeName: form.makeupStrategyTreeName,
        strategyTreeCode: 'SR-' + form.makeupStrategyTreeCode,
        defaultAdd: true,
        profitItemList: JSON.parse(JSON.stringify(makeupTabsList.value[0].list))
      }

      makeupList.value[0].profitItemList.forEach((item) => {
        item.linkType = 'TREE'
        item.linkCode = makeupList.value[0].strategyTreeCode
      })
    } else {
      makeupList.value.forEach((item) => {
        item.defaultAdd = false
        item.profitItemList = JSON.parse(JSON.stringify(makeupTabsList.value[0].list))
       
      })
    }
    if (combinationDefault.value) {
      combinationList.value[0] = {
        strategyTreeName: form.combinationStrategyTreeName,
        strategyTreeCode: 'SR-' + form.combinationStrategyTreeCode,
        defaultAdd: true,
        profitItemList: JSON.parse(JSON.stringify(combinationTabsList.value[0].list))
      }

      combinationList.value[0].profitItemList.forEach((item) => {
        item.linkType = 'TREE'
        item.linkCode = combinationList.value[0].strategyTreeCode
      })
    } else {
      combinationList.value.forEach((item) => {
        item.defaultAdd = false
        item.profitItemList = JSON.parse(JSON.stringify(combinationTabsList.value[0].list))
     
      })
    }
    if (proofDefault.value) {
      proofList.value[0] = {
        strategyTreeName: form.proofStrategyTreeName,
        strategyTreeCode: 'SR-' + form.proofStrategyTreeCode,
        defaultAdd: true,
        profitItemList: JSON.parse(JSON.stringify(proofTabsList.value[0].list))
      }
     
      proofList.value[0].profitItemList.forEach((item) => {
        item.linkType = 'TREE'
        item.linkCode = proofList.value[0].strategyTreeCode
      })
    } else {
      proofList.value.forEach((item) => {
        item.defaultAdd = false
        item.profitItemList = JSON.parse(JSON.stringify(proofTabsList.value[0].list))
     
      })
    }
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

const getTypeList = async () => {
  const res = await GlobalAPI.getGlobalList([16])
  typeList.value = res.data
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
  width: 90%;
}
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 90%;
  border-radius: 4px;
  padding: 0px 8px 3px;
}
.el-form-item {
  color: #606266;
  font-weight: bold;
}
</style>
