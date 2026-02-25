<template>
  <div>
    <el-form-item label="必选工艺" prop="craftRequired">
      <div>
        <el-radio-group v-model="form.craftRequired" :disabled="isReadOnly">
          <el-radio :label="1" size="large"> 是 </el-radio>
          <el-radio :label="0" size="large"> 否 </el-radio>
        </el-radio-group>
      </div>
    </el-form-item>
    <span v-if="form.craftRequired === 1">
      <el-form-item label="必选属性" prop="requiredAttrRel.craftAttrCode">
        <el-input
          v-model="form.requiredAttrRel.craftAttrName"
          placeholder="无"
          style="width: 200px; margin-right: 5px"
          readonly
          :disabled="isReadOnly"
        />
        <el-button
          v-if="!isReadOnly"
          type="primary"
          @click="dialogOpen.requiredAttribute = true"
          >选择</el-button
        >
      </el-form-item>
      <el-form-item
        label="属性选值"
        prop="requiredAttrRel.effectCraftAttrValue"
      >
        <span v-if="!form.requiredAttrRel?.effectCraftAttrValue?.length">
          <el-tag
            type="info"
            style="width: 50px"
            @click="handleSetDefaultValue(i)"
            >无</el-tag
          >
        </span>
        <span v-else>
          <el-tag
            v-for="i in form.requiredAttrRel.effectCraftAttrValue"
            :key="i.attrLimitDevelopValue"
            style="margin-right: 6px; margin-bottom: 4px; cursor: pointer"
            :type="
              defaultValues.includes(i.attrLimitDevelopValue) ? 'danger' : ''
            "
            @click="handleSetDefaultValue(i)"
            @close="handleCloseEffectCraftAttrValue(i)"
          >
            {{ i.attrLimitDisplayValue }}
            <linkImage
              :attr-limit="i"
              :key="i.attrLimitImage"
              :color="
                defaultValues.includes(i.attrLimitDevelopValue) ? 'danger' : ''
              "
              @delete="handleCloseEffectCraftAttrValue(i)"
            />
          </el-tag>
          <el-button
            v-if="!isReadOnly"
            type="success"
            size="small"
            @click="dialogOpen.appendLimit = true"
            >添加</el-button
          >
        </span>
      </el-form-item>
      <el-form-item
        label="属性默认值"
        prop="requiredAttrRel.craftAttrDefaultValue"
      >
        <el-input
          v-if="!tableAttrType.includes(form.requiredAttrRel.craftAttrType)"
          v-model="form.requiredAttrRel.craftAttrDefaultValue"
          placeholder="无"
          :disabled="isReadOnly"
        />
        <div v-else class="multi-default">
          <el-tag
            v-for="value in multiDefaultValue"
            :key="value.attrLimitDevelopValue"
            :closable="!isReadOnly"
            @close="handleCloseDefaultTag(value)"
          >
            {{ value.attrLimitDisplayValue }}
          </el-tag>
        </div>
      </el-form-item>
    </span>
  </div>
  <append-limit
    v-if="dialogOpen.appendLimit"
    :open="dialogOpen.appendLimit"
    @close="dialogOpen.appendLimit = false"
    @add="handleAddRequiredAttributeLimit"
  />
  <select-attribute
    v-if="dialogOpen.requiredAttribute"
    :open="dialogOpen.requiredAttribute"
    title="来源表单-属性"
    single
    :default-codes="
      form.requiredAttrRel.craftAttrCode
        ? [form.requiredAttrRel.craftAttrCode]
        : []
    "
    @close="dialogOpen.requiredAttribute = false"
    @add-attribute="handleAddRequiredAttributes"
  />
</template>
<script setup>
import selectAttribute from '@/components/SelectAttribute'
import appendLimit from '@/components/AppendLimit'
import { usePinyin } from '@/hooks'
import { ElButton } from 'element-plus'
import { tableSelectAttrType } from '@const'
import { ROUTE_NAME_ENUM } from '@/utils/enum'

import linkImage from '@/components/linkImage'
const props = defineProps({
  detail: {
    type: Object,
    default: null
  }
})
const route = useRoute()
const emptyValue = ref('$$_EMPTY')
const dialogOpen = reactive({
  mutexCraft: false,
  requiredAttribute: false
})
const tableAttrType = ref(tableSelectAttrType)
const form = props.detail ? props.detail : []

const emit = defineEmits(['change'])
function emitData() {
  emit('change', form)
}
const firstLetter = usePinyin(toRef(form, 'effectCraftName'))
watch(firstLetter, () => {
  if (route.name !== ROUTE_NAME_ENUM.CRAFT_EDIT_ROUTE || props.showSubmit) {
    form.effectCraftCode = firstLetter.value
  }
})

watch(
  () => form.craftRequired,
  () => {
    if (form.craftRequired && !form.requiredAttrRel) {
      form.requiredAttrRel = {
        craftAttrCode: '',
        craftAttrName: '',
        craftAttrType: '',
        attrIsMulti: 0,
        craftAttrDefaultValue: '',
        sortNo: 0,
        effectCraftAttrValue: []
      }
    }
  }
)
const isReadOnly = computed(
  () => route.name === ROUTE_NAME_ENUM.CRAFT_DETAIL_ROUTE
)

const multiDefaultValue = computed(() => {
  if (!form.requiredAttrRel.craftAttrDefaultValue) return []
  return defaultValues.value.map((i) =>
    form.requiredAttrRel.effectCraftAttrValue.find(
      (j) => j.attrLimitDevelopValue === i
    )
  )
})

const defaultValues = computed(() => {
  if (!form.requiredAttrRel?.craftAttrDefaultValue?.length) return []
  return form.requiredAttrRel.craftAttrDefaultValue.split(',')
})

function hasEmpty(values) {
  return values.some((attr) => attr.attrLimitDevelopValue === emptyValue.value)
}

function withEmpty(form) {
  if (!form.craftRequired) return form.requiredAttrRel
  const values = hasEmpty(form.requiredAttrRel.effectCraftAttrValue)
    ? form.requiredAttrRel.effectCraftAttrValue
    : [
        {
          attrLimitDevelopValue: emptyValue.value,
          attrLimitDisplayValue: '无',
          sortNo: 0
        },
        ...form.requiredAttrRel.effectCraftAttrValue
      ]
  return {
    ...form.requiredAttrRel,
    effectCraftAttrValue: values
  }
}
function handleAddRequiredAttributeLimit(value) {
  form.requiredAttrRel.effectCraftAttrValue.push({
    attrLimitDisplayValue: value.label,
    attrLimitDevelopValue: value.value
  })
  emitData()
  dialogOpen.appendLimit = false
}

function handleCloseEffectCraftAttrValue(attr) {
  form.requiredAttrRel.effectCraftAttrValue =
    form.requiredAttrRel.effectCraftAttrValue.filter(
      (i) => i.attrLimitDevelopValue !== attr.attrLimitDevelopValue
    )
  form.requiredAttrRel.craftAttrDefaultValue = defaultValues.value
    .filter((i) => i !== attr.attrLimitDevelopValue)
    .join(',')
  emitData()
}

function handleCloseDefaultTag(value) {
  form.requiredAttrRel.craftAttrDefaultValue = defaultValues.value
    .filter((i) => i !== value.attrLimitDevelopValue)
    .join(',')
  emitData()
}

function handleSetDefaultValue(attr) {
  if (isReadOnly.value) return
  if (form.requiredAttrRel.attrIsMulti > 0) {
    const values = [...defaultValues.value]
    const index = values.findIndex((i) => i === attr.attrLimitDevelopValue)
    if (index > -1) values.splice(index, 1)
    values.push(attr.attrLimitDevelopValue)
    form.requiredAttrRel.craftAttrDefaultValue = values.join(',')
  } else {
    const values = [attr.attrLimitDevelopValue]
    form.requiredAttrRel.craftAttrDefaultValue = values.join('')
  }
  emitData()
}

function handleAddRequiredAttributes([value]) {
  if (value) {
    form.requiredAttrRel = {
      craftAttrCode: value.attrCode,
      craftAttrName: value.attrName,
      craftAttrType: value.attrKeyType,
      craftAttrDefaultValue: value.attrValueDefault,
      attrIsMulti: value.attrIsMulti,
      sortNo: value.sortNo,
      effectCraftAttrValue: value.basicAttributeLimitList.map((limit) => {
        return {
          attrLimitDisplayValue: limit.attrLimitDisplayValue,
          attrLimitDevelopValue: limit.attrLimitDevelopValue,
          attrLimitImage: limit.image,
          sortNo: limit.sortNo,
          curStatus: limit.curStatus
        }
      })
    }
    form.requiredAttrRel = withEmpty(form)
  } else {
    form.requiredAttrRel = []
  }
  emitData()
  dialogOpen.requiredAttribute = false
}
emitData()
</script>
<style lang="scss" scoped>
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
.append-header {
  display: flex;
  align-items: center;
  h2 {
    margin-left: 6px;
  }
}
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 100%;
  border-radius: 4px;
  padding: 0px 8px 3px;
}
.table-btn {
  width: 100%;
  text-align: right;
  margin-bottom: 6px;
}
</style>
