<template>
  <div>
    <div class="flex items-center">
      <div class="text-sm w-24">主属性</div>
      <div class="flex grow">
        <el-select
          v-model="form.attrCode"
          no-data-text="请先添加关联工艺"
          class="grow"
          :disabled="isDetail"
        >
          <el-option
            v-for="t in attributes"
            :key="t.attrCode"
            :label="t.attrName"
            :value="t.attrCode"
          />
        </el-select>
        <el-button
          v-if="!isDetail"
          type="primary"
          class="ml-2"
          @click="form.basicAttributeLimitList = []"
        >
          清空
        </el-button>
      </div>
    </div>
    <div class="flex mt-4">
      <div class="text-sm w-24">属性内容</div>
      <div
        v-loading="loading"
        class="w-9/12 border border-solid p-2 border-gray-300 rounded grow min-h-[200px]"
      >
        <el-tag
          v-for="i in form.basicAttributeLimitList"
          :key="i.attrLimitDevelopValue"
          :closable="!isDetail"
          class="mr-2 mb-1"
          @close="handleDeleteValue(i)"
        >
          {{ i.attrLimitDisplayValue }}
        </el-tag>
        <el-button
          v-if="form.attrCode && !isDetail"
          size="small"
          type="success"
          @click="appendDialog = true"
        >
          添加
        </el-button>
      </div>
    </div>
    <append-limit
      :open="appendDialog"
      @close="appendDialog = false"
      @add="handleAddLimit"
    />
  </div>
</template>
<script setup>
import { BasicModel, CraftAPI } from '@/api/system'
import { KEY_TYPE_ENUM } from '@/utils/enum'
import appendLimit from '@/components/AppendLimit'
import { useRequest } from 'vue-request'
import { useRoute } from 'vue-router'
const props = defineProps({
  crafts: {
    type: Array,
    default: () => []
  },
  detail: {
    type: Object,
    default: null
  },
  detailSetup: {
    type: Object,
    default: null
  }
})
const route = useRoute()
const emit = defineEmits(['change', 'main-attr'])
const { isEdit, isDetail } = inject('pageState')
const form = reactive({
  attrCode: props.detailSetup
    ? props.detailSetup.tableList.mainAttrCode
    : props.detail
    ? props.detail.mainAttr
      ? props.detail.mainAttr.attrCode
      : ''
    : '',
  basicAttributeLimitList: props.detailSetup
    ? props.detailSetup.tableList.processValueRelList
    : props.detail
    ? format(props.detail.processValueRelList)
    : []
})

const appendDialog = ref(false)

const cache = reactive({})
const { run, loading, error } = useRequest(CraftAPI.batchDetails)

const attributes = computed(() => {
  // if (props.detailSetup) {
  //   return props.detailSetup.tableList.mainAttrs
  //     ? props.detailSetup.tableList.mainAttrs
  //     : []
  // }
  const ret = []
  for (const code in cache) {
    const target = props.crafts.find((i) => i.effectCraftCode === code)
    if (!target) continue
    const item = cache[code]
    ;[
      'proprietaryCraftAttrRels',
      'materialCraftAttrRels',
      'requiredAttrRel'
    ].forEach((rels) => {
      if (!item[rels]) return
      for (const attr of item[rels]) {
        if (
          [KEY_TYPE_ENUM.INTEGER, KEY_TYPE_ENUM.TEXT].includes(attr.attrKeyType)
        )
          continue
        const index = ret.findIndex((i) => i.attrCode === attr.attrCode)
        if (index <= -1) ret.push(attr)
        else mergeLimits(ret[index], attr)
      }
    })
  }
  return ret
})

watch(
  () => attributes.value,
  () => {
    if (attributes.value.length !== 0) {
      const indexCur = attributes.value.findIndex(
        (val) => val.attrCode === form.attrCode
      )
      if (indexCur <= -1) {
        form.attrCode = ''
      }
    }
  }
)

function mergeLimits(a, b) {
  for (const item of b.basicAttributeLimitList) {
    const index = a.basicAttributeLimitList.findIndex(
      (i) => i.attrLimitDevelopValue === item.attrLimitDevelopValue
    )
    if (index <= -1) a.basicAttributeLimitList.push(item)
  }
}

watch(
  () => props.crafts,
  async () => {
    const codes = props.crafts
      .map((craft) => craft.effectCraftCode)
      .filter((code) => !(code in cache))
    if (!codes.length) return
    const res = await run(codes)
    for (const item of res.data) {
      cache[item.effectCraftCode] = {
        ...item,
        requiredAttrRel: item.requiredAttrRel ? [item.requiredAttrRel] : null
      }
    }
  },
  { deep: true }
)

watch(
  () => form.attrCode,
  () => {
    form.basicAttributeLimitList =
      attributes.value.find((attr) => attr.attrCode === form.attrCode)
        ?.basicAttributeLimitList ?? []
    emit('main-attr', form.attrCode, attributes.value)
  }
)

watch(
  () => form.basicAttributeLimitList,
  () => {
    emit('change', form.basicAttributeLimitList, attributes.value)
  }
)

function handleDeleteValue({ attrLimitDevelopValue }) {
  form.basicAttributeLimitList = form.basicAttributeLimitList.filter(
    (limit) => limit.attrLimitDevelopValue !== attrLimitDevelopValue
  )
}

function handleAddLimit(val) {
  form.basicAttributeLimitList.push({
    attrLimitDevelopValue: val.value,
    attrLimitDisplayValue: val.label,
    sort: val.sortNo
  })
  appendDialog.value = false
}

function format(list) {
  return list.map((attr) => ({
    attrLimitDisplayValue: attr.displayValue,
    attrLimitDevelopValue: attr.developValue
  }))
}

const isAttrvalue = ref()

if (isEdit.value || isDetail.value || route.query?.craftProcessCode) {
  watch(
    () => props.detail.craftProcessCode,
    () => {
      form.attrCode = props.detailSetup
        ? props.detailSetup.tableList.mainAttrCode
        : props.detail
        ? props.detail.mainAttr
          ? props.detail.mainAttr.attrCode
          : ''
        : ''
      isAttrvalue.value = props.detailSetup
        ? props.detailSetup.tableList.processValueRelList
        : props.detail
        ? format(props.detail.processValueRelList)
        : []
      emit(
        'main-attr',
        form.attrCode,
        props.detailSetup
          ? props.detailSetup.tableList.mainAttrs
            ? props.detailSetup.tableList.mainAttrs
            : []
          : []
      )
      emit('change', form.basicAttributeLimitList)
    }
  )
}

// 保存编辑时 工序属性内容初始化不被其他覆盖
watch(
  () => isAttrvalue.value,
  () => {
    form.basicAttributeLimitList = isAttrvalue.value
    emit('change', form.basicAttributeLimitList)
  }
)

emit(
  'main-attr',
  form.attrCode,
  props.detailSetup
    ? props.detailSetup.tableList.mainAttrs
      ? props.detailSetup.tableList.mainAttrs
      : []
    : []
)
emit('change', form.basicAttributeLimitList)
</script>
