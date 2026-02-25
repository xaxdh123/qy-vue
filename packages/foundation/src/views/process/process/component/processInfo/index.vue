<template>
  <div>
    <h3>工序信息</h3>
    <div class="space-y-4">
      <div>
        <relate-craft
          :detail="props.detail"
          :detailSetup="props.detailSetup"
          @change="(val) => (relateCraftsData = val)"
        />
      </div>
      <div class="grid grid-cols-2 gap-x-20">
        <mutex-process
          :detail="props.detail"
          :detailSetup="props.detailSetup"
          @change="getmutex"
        />
        <attr-content
          :detail="props.detail"
          :detailSetup="props.detailSetup"
          :crafts="relateCraftsData"
          @change="handleSetAttrContent"
          @main-attr="getattrsconten"
        />
      </div>
      <!-- <div class="">
        <wastage
          :detail="props.detail"
          :detailSetup="props.detailSetup"
          :limits="limits"
          @change="(val) => (waste = val)"
        />
      </div> -->
      <div>
        <formula
          :detail="props.detail"
          :limits="limits"
          @change="(list) => (quoteList = list)"
        />
      </div>
      <div>
        <timeFormula
          :detail="props.detail"
          :limits="limits"
          @change="(list) => (quoteTimeList = list)"
        />
      </div>
      <div>
        <relate-machine
          :detail="props.detail"
          :detailSetup="props.detailSetup"
          :workshop-machine-type="workshopMachineType"
          @change="getmachine"
        />
      </div>
      <div>
        <relate-workshop
          :detail="props.detail"
          :detailSetup="props.detailSetup"
          @change="getrelate"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import relateCraft from './relateCraft'
import mutexProcess from './mutexProcess'
import attrContent from './attrContent'
import wastage from './wastage'
import relateMachine from './relateMachine'
import relateWorkshop from './relateWorkshop'
import formula from './formula'
import timeFormula from './time'
import { ElMessage } from 'element-plus'
import { resolveInfinity } from '@qiyin/utils'

const props = defineProps({
  detail: {
    type: Object,
    default: null
  },
  detailSetup: {
    type: Object,
    default: null
  },
  workshopMachineType: {
    type: String,
    default: ''
  }
})
const limits = ref([])
const relateCraftsData = ref([])
const waste = ref([])
const machineCodeList = ref([])
const mutexCodeList = ref([])
const workshopCodeList = ref([])
const mainAttrCode = ref('')
const quoteList = ref([])
const quoteTimeList = ref([])
const machineCodeListSetup = ref([])
const mutexCodeListSetup = ref([])
const workshopCodeListSetup = ref([])
const mainAttrs = ref([])

function getmutex(val) {
  mutexCodeList.value = val.map((i) => i.craftProcessCode)
  mutexCodeListSetup.value = val
}

function getmachine(val) {
  machineCodeList.value = val.map((i) => i.workshopMachineId)
  machineCodeListSetup.value = val
}

function getrelate(val) {
  workshopCodeList.value = val.map((i) => i.factoryWorkshopCode)
  workshopCodeListSetup.value = val
}
function getattrsconten(val, attr) {
  mainAttrCode.value = val
  mainAttrs.value = attr
}

function handleSetAttrContent(val) {
  limits.value = [...val]
}

defineExpose({
  valid: () => {
    return true
  },
  getForm() {
    return {
      processValueRelList: limits.value?.map((limit) => ({
        displayValue: limit.attrLimitDisplayValue,
        developValue: limit.attrLimitDevelopValue
      })),
      processWasteList: quoteList.value
        .map((quote) => {
          return quote.formula.map((formula) => ({
            processDisplayValue: quote.processDisplayValue,
            processDevelopValue: quote.processDevelopValue,
            startNum: formula.startNum,
            endNum: resolveInfinity(formula.endNum),
            fromQuoteStartNum: resolveInfinity(formula.fromQuoteStartNum),
            insertLeft: +formula.insertLeft,
            wasteNumEachThousand: formula.wasteNumEachThousand,
            wasteNumEachPlate: formula.wasteNumEachPlate
          }))
        })
        .flat(1),
        processTimeList: quoteTimeList.value
        .map((quote) => {
          return quote.formula.map((formula) => ({
            processDisplayValue: quote.processDisplayValue,
            processDevelopValue: quote.processDevelopValue,
            startNum: formula.startNum,
            endNum: resolveInfinity(formula.endNum),
            fromQuoteStartNum: resolveInfinity(formula.fromQuoteStartNum),
            insertLeft: +formula.insertLeft,
            minuteNumEachThousand: formula.minuteNumEachThousand,
            minuteNumEachPlate: formula.minuteNumEachPlate
          }))
        })
        .flat(1),
      craftCodeList: relateCraftsData.value?.map(
        (craft) => craft.effectCraftCode
      ),
      mutexCodeList: mutexCodeList.value,
      machineCodeList: machineCodeList.value,
      workshopCodeList: workshopCodeList.value,
      mainAttrCode: mainAttrCode.value
    }
  },
  getSetup() {
    return {
      processValueRelList: limits.value,
      processWasteList: waste.value,
      craftCodeList: relateCraftsData.value,

      mutexCodeList: mutexCodeListSetup.value,
      machineCodeList: machineCodeListSetup.value,
      workshopCodeList: workshopCodeListSetup.value,
      mainAttrCode: mainAttrCode.value,
      mainAttrs: mainAttrs.value
    }
  }
})
</script>
