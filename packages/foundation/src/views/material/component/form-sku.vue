<template>
  <qy-dialog
    :model-value="props.open"
    :title="isEdit ? '编辑SKU' : '新增SKU'"
    width="1000px"
    destroy-on-close
    draggable
    @opened="init"
    @confirm="handleAddAttribute"
    @cancel="handleClosed"
  >
    <div>
      <el-form :label-width="120" label-position="right" inline>
        <div>
          <div class="grid grid-cols-2 items-start">
            <el-form-item
              label="名称"
              prop="materialSkuName"
              style="width: 100%"
            >
              <el-input v-model="queryForm.materialSkuName" />
            </el-form-item>
            <el-form-item label="排序" style="width: 100%">
              <el-input v-model="queryForm.sortNo" />
            </el-form-item>
            <el-form-item
              class="tag_label"
              label="可替代材质"
              style="width: 100%"
            >
              <template
                v-for="item in standbySku"
                :key="item.originMaterialSpuCode"
              >
                <el-tag
                  v-for="val in item.selectSkus"
                  :key="val.materialSpuCode"
                  class="mx-1"
                  closable
                  :disable-transitions="false"
                  @close="handleCloseTag(item)"
                >
                  {{ val.materialSkuName }}
                </el-tag>
              </template>
              <!-- <el-tag
                v-for="item in standbySku"
                :key="item.originMaterialSpuCode"
                class="mx-1"
                closable
                :disable-transitions="false"
                @close="handleCloseTag(item)"
              >
                {{ item.materialSpuName }}
              </el-tag> -->
              <el-button
                style="margin-bottom: 10px; margin-right: 10px"
                size="small"
                type="success"
                @click="showInput"
              >
                添加
              </el-button>
            </el-form-item>
            <el-form-item label="编码" prop="SkuCode" style="width: 100%">
              <el-input
                v-model="queryForm.originMaterialSkuCode"
                placeholder="输入名称后自动填充"
                :disabled="
                  props.sku?.fixedMode === FIXED_MODE_ENUM.CODE_FIXED
                "
              >
                <template #prepend> {{ CODE_ENUM.SKU_CODE }}- </template>
              </el-input>
            </el-form-item>
            <el-form-item label="状态" prop="curStatus">
              <el-radio-group v-model="queryForm.curStatus">
                <el-radio :label="0" size="large"> 启用 </el-radio>
                <el-radio :label="-1" size="large"> 禁用 </el-radio>
              </el-radio-group>
            </el-form-item>
          </div>
        </div>
      </el-form>
      <div v-if="attrs.length">
        <el-divider>
          <div>可替换材料</div>
        </el-divider>
        <el-form label-position="top">
          <div class="grid grid-cols-2 mt-10 items-start justify-start">
            <div v-for="(item, index) in attrs" class="mr-4" :key="item.value">
              <el-form-item prop="attrCode" :label="item.label">
                <template v-if="item.attrKeyType === KEY_TYPE_ENUM.INTEGER">
                  <el-input
                    v-model="attrValueDevelop[index]"
                    placeholder="请输入数字"
                  />
                </template>
                <template v-else-if="item.attrKeyType === KEY_TYPE_ENUM.TEXT">
                  <el-input
                    v-model="attrValueDevelop[index]"
                    placeholder="请输入文字"
                  />
                </template>
                <template v-else>
                  <el-select
                    v-model="attrValueDevelop[index]"
                    style="width: 100%"
                    placeholder="选择单位"
                  >
                    <el-option
                      v-for="unit in item.basicAttributeLimitList"
                      :key="unit.attrLimitDevelopValue"
                      :label="unit.attrLimitDisplayValue"
                      :value="unit.attrLimitDisplayValue"
                    />
                  </el-select>
                </template>
              </el-form-item>
            </div>
          </div>
        </el-form>
      </div>
    </div>
  </qy-dialog>
  <substitute-material
    :open="dialogOpen.formMaterial"
    :sku-arr="standbySku"
    @close="dialogOpen.formMaterial = false"
    @add-material="handleFormMaterials"
  />
</template>

<script setup>
import { MaterialAPI } from '@/api/system'
import substituteMaterial from '@/components/SubstituteMaterial'
import { usePinyin } from '@/hooks'
import { getFirstLetter } from '@/utils'
import { KEY_TYPE_ENUM, CODE_ENUM } from '@/utils/enum'
import { useRoute } from 'vue-router'
import qyDialog from '@qiyin/components/qyDialog'
import { FIXED_MODE_ENUM } from './utils'
import { nextTick } from 'vue'

const props = defineProps({
  open: {
    type: Boolean,
    default: true
  },
  attrs: {
    type: Array,
    default: () => []
  },
  sku: {
    type: Object,
    default: null
  },
  isEdit: {
    type: Boolean,
    default: false
  }
})
const route = useRoute()
const standbyList = ref([])
const standbySku = ref([])
const attrValueDevelop = ref([])
const dialogOpen = reactive({
  formMaterial: false
})
const queryForm = reactive({
  materialSkuName: '',
  originMaterialSkuCode: '',
  sortNo: 0,
  curStatus: 0
})

const firstLetter = usePinyin(toRef(queryForm, 'materialSkuName'))
watch(firstLetter, () => {
  if (props.sku?.fixedMode !== FIXED_MODE_ENUM.CODE_FIXED) {
    queryForm.originMaterialSkuCode = firstLetter.value
  }
})
function showInput() {
  dialogOpen.formMaterial = true
}

function handleFormMaterials(data) {
  // 清空可替代的展示数据
  standbyList.value = []
  const ret = []
  standbySku.value = data
  for (const item of data) {
    for (const i of item.checked) {
      const target = item.selectSkus.find((j) => j.originMaterialSkuCode === i)
      if (target) {
        ret.push({
          label: target.materialSkuName,
          standbySkuCode: target.originMaterialSkuCode
        })
      }
    }
  }

  standbyList.value = ret
  // 清空
  props.sku.standbyList = []
  dialogOpen.formMaterial = false
}

async function handleCloseTag(value) {
  standbyList.value.splice(standbyList.value.indexOf(value), 1)
  standbySku.value.splice(standbyList.value.indexOf(value), 1)
  if (standbySku.value.length) {
    standbySku.value.forEach((item) => {
      item.isIndeterminate = false
      item.checked = []
      item.checkAll = false
      if (
        item?.allSkus?.length === item?.selectSkus?.length &&
        item?.selectSkus?.length !== 0
      ) {
        item.checkAll = true
        item.checked = item.allSkus.map((citem) => citem.originMaterialSkuCode)
      } else {
        item.isIndeterminate = true
        item.checked = item.selectSkus.map(
          (citem) => citem.originMaterialSkuCode
        )
      }
    })
  }
}

const emit = defineEmits(['close', 'add-sku'])

function handleClosed() {
  emit('close')
}

function handleAddAttribute() {
  const productOriginMaterialSkuAttrValues = []

  const limits = []
  for (const index in props.attrs) {
    const item = props.attrs[index]
    const data = {
      attributeCode: item.attrCode,
      attrValueDisplay: attrValueDevelop.value[index]
    }

    if (item.basicAttributeLimitList !== 'undefined') {
      const attrValueDevelop = item.basicAttributeLimitList.find((i) => {
        return i.attrLimitDisplayValue === data.attrValueDisplay
      })
      if (attrValueDevelop) {
        data.attrValueDevelop = attrValueDevelop.attrLimitDevelopValue
      } else {
        data.attrValueDevelop = data.attrValueDisplay
      }
    }

    productOriginMaterialSkuAttrValues.push(data)
    limits[item.attrCode] = attrValueDevelop.value[index]
  }
  const body = {
    ...queryForm,
    ...limits,
    standbyList: standbyList.value,
    standbySku: standbySku.value,
    productOriginMaterialSkuAttrValues,
    originMaterialSkuCode: props.sku?.fixed
      ? `${CODE_ENUM.SKU_CODE}-${queryForm.originMaterialSkuCode}`
      : `${CODE_ENUM.SKU_CODE}-${queryForm.originMaterialSkuCode}`
  }

  emit('add-sku', body, props.isEdit)
}

function init() {
  if (props.sku) {
    // 可代替材质
    standbySku.value = props.sku?.standbySku ?? []
    standbyList.value = props.sku.standbyList
    queryForm.materialSkuName = props.sku.materialSkuName
    nextTick(() => {
      queryForm.originMaterialSkuCode =
        props.sku.originMaterialSkuCode.split('MK-')[1]
    })
    queryForm.sortNo = props.sku.sortNo
    if (props.sku?.productOriginMaterialSkuAttrValues?.length) {
      props.sku?.productOriginMaterialSkuAttrValues.forEach((item) => {
        attrValueDevelop.value.push(item.attrValueDisplay)
      })
    }
  }
  if (props.isEdit) {
    queryForm.materialSkuName = queryForm.materialSkuName.split('?')[0]
  }
}
</script>

<style lang="scss" scoped>
.selected-attrs {
  display: flex;
  span {
    font-weight: bold;
  }
  div {
    margin-left: 10px;
  }
}
.controls {
  margin-top: 24px;
}
.pagination-wrapper {
  margin-bottom: 30px;
}
.tag-wrapper {
  > * {
    margin-right: 8px;
  }
}
.el-tag.is-closable {
  padding-right: 5px;
  margin-bottom: 10px;
  margin-right: 10px;
}
:deep(.tag_label) {
  .el-form-item__label {
    font-weight: 700;
  }
}
</style>
