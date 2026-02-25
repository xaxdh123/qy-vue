<template>
  <div>
    <div>
      <h3>机器信息</h3>
    </div>
    <el-form
      ref="formRef"
      :label-width="120"
      :rules="rules"
      :model="form"
      label-position="right"
    >
      <div class="grid grid-cols-2 gap-x-20 items-start">
        <el-form-item label="产出（每小时）" prop="outputNumEachHour">
          <el-input
            v-model.number="form.outputNumEachHour"
            :disabled="isDetail"
            placeholder="请输入每小时产出"
          />
        </el-form-item>
        <el-form-item label="咬口" prop="reservedSpaceWidth">
          <el-input
            v-model.number="form.reservedSpaceWidth"
            :disabled="isDetail"
            placeholder="请输入咬口"
          />
        </el-form-item>
        <el-form-item label="最大进纸宽度" prop="maxUseWidth">
          <el-input
            v-model.number="form.maxUseWidth"
            :disabled="isDetail"
            placeholder="请输入最大进纸宽度"
          />
        </el-form-item>
        <el-form-item label="最小进纸宽度" prop="minUseWidth">
          <el-input
            v-model.number="form.minUseWidth"
            :disabled="isDetail"
            placeholder="请输入最小进纸宽度"
          />
        </el-form-item>
        <el-form-item label="最大进纸长度" prop="maxUseLength">
          <el-input
            v-model.number="form.maxUseLength"
            :disabled="isDetail"
            placeholder="请输入最大进纸长度"
          />
        </el-form-item>
        <el-form-item label="最小进纸长度" prop="minUseLength">
          <el-input
            v-model.number="form.minUseLength"
            :disabled="isDetail"
            placeholder="请输入最小进纸长度"
          />
        </el-form-item>
        <el-form-item label="关联工序" prop="processCodeList">
          <div
            class="w-9/12 border border-solid px-2 border-gray-300 rounded grow min-h-[200px]"
          >
            <el-tag
              v-for="i in processCodeList"
              :key="i.craftProcessName"
              :closable="!isDetail"
              class="mr-2 mb-1"
              @close="handleDeleteProcess(i)"
            >
              {{ i.craftProcessName }}
            </el-tag>
            <el-button
              v-if="!isDetail"
              size="small"
              type="success"
              link
              @click="dialog.process = true"
            >
              添加工序
            </el-button>
          </div>
        </el-form-item>
        <el-form-item label="适配材质" prop="processCodeList">
          <div
            class="w-9/12 border border-solid p-2.5 border-gray-300 rounded grow min-h-[200px]"
          >
            <el-popover
              v-for="spu in form.skuCodeList"
              :key="spu.originMaterialSpuCode"
              placement="top"
              title="已选择SKU"
              trigger="click"
              popper-class="material-popper"
            >
              <div>
                <el-tag
                  v-for="i in spu.selectSkus"
                  :key="i.originMaterialSkuCode"
                  size="small"
                  style="margin: 0 4px 2px 0"
                  :closable="!isDetail"
                  @close="handleTagClose(spu, i)"
                >
                  <span :class="[i.isDel === -1 ? 'line-through' : '']">
                    {{ i.materialSkuName }}[{{ i.originMaterialSkuCode }}]
                  </span>
                </el-tag>
              </div>
              <template #reference>
                <el-badge
                  :value="`${spu.selectSkus.length}/${spu.allSkus.length}`"
                  class="mr-6 mb-3"
                >
                  <el-tag class="cursor-pointer">
                    {{ spu.materialSpuName }}
                  </el-tag>
                </el-badge>
              </template>
            </el-popover>
            <el-button
              v-if="!isDetail"
              size="small"
              type="success"
              link
              @click="dialog.material = true"
            >
              添加材质
            </el-button>
          </div>
        </el-form-item>
        <el-form-item label="适配属性值" prop="valueRelList">
          <div
            class="w-9/12 border border-solid px-2 border-gray-300 rounded grow min-h-[200px]"
          >
            <el-tag
              v-for="i in form.valueRelList"
              :key="i.developValue"
              :closable="!isDetail"
              class="mr-2 mb-1"
              @close="handleDeleteAttribute(i)"
            >
              {{ i.displayValue }}
            </el-tag>
            <el-button
              v-if="!isDetail"
              size="small"
              type="success"
              link
              @click="dialog.attribute = true"
            >
              添加属性
            </el-button>
          </div>
        </el-form-item>
      </div>
    </el-form>
    <div>
      <h3>报价参数</h3>
      <el-form
        ref="formRef"
        :label-width="120"
        :rules="rules"
        :model="form"
        label-position="right"
      >
        <div class="grid grid-cols-3 gap-x-10 items-start">
          <el-form-item label="洗车费" prop="washMachineFee">
            <el-input
              v-model.number="form.washMachineFee"
              :disabled="isDetail"
              placeholder="请输入洗车费"
            />
          </el-form-item>
          <el-form-item label="专色费" prop="spotColorFee">
            <el-input
              v-model.number="form.spotColorFee"
              :disabled="isDetail"
              placeholder="请输入专色费"
            />
          </el-form-item>
          <el-form-item label="最大专色数" prop="spotColorNumEach">
            <el-input
              v-model.number="form.spotColorNumEach"
              :disabled="isDetail"
              placeholder="请输入最大专色数"
            />
          </el-form-item>
        </div>
      </el-form>
    </div>
    <select-process
      v-if="dialog.process"
      :open="dialog.process"
      :default-codes="
        processCodeList.map((process) => process.craftProcessCode)
      "
      @add="handleAddProcess"
      @close="dialog.process = false"
    />
    <select-material
      v-if="dialog.material"
      :open="dialog.material"
      :sku-arr="form.skuCodeList"
      title="选择材质"
      @close="dialog.material = false"
      @add-material="handleAddMaterial"
    />
    <select-process-attribute
      v-if="dialog.attribute"
      :open="dialog.attribute"
      :process="processCodeList.map((process) => process.craftProcessCode)"
      @close="dialog.attribute = false"
      @add="handleAddAttribute"
    />
  </div>
</template>
<script setup>
import selectProcess from '@/components/SelectProcess'
import selectMaterial from '@/components/SubstituteMaterial'
import SelectProcessAttribute from '@/components/SelectProcessAttribute'
import { useRoute } from 'vue-router'
import { omit } from 'lodash-es'
const route = useRoute()
const props = defineProps({
  detail: {
    type: Object,
    default: null
  },
  detailSetup: {
    type: Object,
    default: null
  }
})

const { isEdit, isDetail } = inject('pageState')
const emit = defineEmits(['set-attr'])
const formRef = ref(null)
const form = reactive({
  outputNumEachHour: '',
  reservedSpaceWidth: '',
  maxUseWidth: '',
  minUseWidth: '',
  maxUseLength: '',
  minUseLength: '',
  washMachineFee: '',
  spotColorFee: '',
  spotColorNumEach: '',
  skuCodeList: [],
  valueRelList: []
})
const processCodeList = ref([])
const dialog = reactive({
  process: false,
  material: false,
  attribute: false
})

const rules = reactive({
  washMachineFee: [
    {
      required: true,
      message: '缺少洗车费',
      trigger: 'blur'
    }
  ],
  spotColorFee: [
    {
      required: true,
      message: '缺少专色费',
      trigger: 'blur'
    }
  ],
  spotColorNumEach: [
    {
      required: true,
      message: '缺少最大专色数',
      trigger: 'blur'
    }
  ]
})
defineExpose({
  valid: async () => {
    return formRef.value?.validate()
  },
  getForm: () => {
    return {
      ...form,
      washMachineFee: form.washMachineFee * 100,
      spotColorFee: form.spotColorFee * 100,
      skuCodeList: form.skuCodeList
        .map((i) => i.selectSkus.map((sku) => sku.originMaterialSkuCode))
        .flat(1),
      valueRelList: form.valueRelList.map((attr) => {
        return {
          machineId: props.detail?.machineSuitable.machineId,
          machineSuitableId: props.detail?.machineSuitable.machineSuitableId,
          machineAttrDisplayValue: attr.displayValue,
          machineAttrDevelopValue: attr.developValue,
          craftProcessCode: attr.processCode,
          attrCode: attr.process.mainAttr.attrCode
        }
      })
    }
  },
  getProcess() {
    return processCodeList.value.map((process) => process.craftProcessCode)
  },
  getSetup() {
    return {
      form: {
        ...form,
        valueRelList: form.valueRelList.map((element) => {
          return omit(element, 'relId')
        })
      },
      processCodeList: processCodeList.value
    }
  }
})

function handleDeleteProcess(process) {
  processCodeList.value = processCodeList.value.filter((i) => i !== process)
}

function handleAddProcess(val) {
  processCodeList.value = val
  dialog.process = false
}

function handleAddMaterial(val) {
  form.skuCodeList = val
  dialog.material = false
}

function handleTagClose(spu, sku) {
  const index = form.skuCodeList.findIndex(
    (s) => s.originMaterialSpuCode === spu.originMaterialSpuCode
  )
  if (index <= -1) return
  const target = form.skuCodeList[index]
  target.selectSkus = target.selectSkus.filter(
    (i) => i.originMaterialSkuCode !== sku.originMaterialSkuCode
  )
  if (!target.selectSkus.length) form.skuCodeList.splice(index, 1)
}

function handleAddAttribute(val) {
  form.valueRelList = val
  dialog.attribute = false
  emit('set-attr', val)
}

function handleDeleteAttribute(attr) {
  form.valueRelList = form.valueRelList.filter((i) => i !== attr)
}
function format(list) {
  return list.map((attr) => ({
    relId: attr?.relId,
    machineId: props.detail?.machineSuitable.machineId,
    machineSuitableId: props.detail?.machineSuitable.machineSuitableId,
    displayValue: attr.machineAttrDisplayValue,
    developValue: attr.machineAttrDevelopValue,
    processCode: attr.craftProcessCode,
    process: {
      mainAttr: {
        attrCode: attr.attrCode
      }
    }
  }))
}

function init() {
  if (isEdit.value || isDetail.value || route.query?.workshopMachineId) {
    for (const key in form) {
      form[key] = props.detail.machineSuitable[key]
    }
    form.washMachineFee = form.washMachineFee / 100
    ;(form.spotColorFee = form.spotColorFee / 100),
      (form.valueRelList = format(form.valueRelList))
    form.skuCodeList = props.detail.machineSuitable?.spuList ?? []
    processCodeList.value = props.detail?.processList ?? []
  }
  if (props.detailSetup) {
    Object.assign(form, props.detailSetup.table.form)
    processCodeList.value = JSON.parse(
      JSON.stringify(props.detailSetup.table.processCodeList)
    )
  }
}

if (isDetail.value || isEdit.value) {
  watch(
    () => props.detail.workshopMachineNo,
    () => {
      init()
    }
  )
}

init()
</script>
