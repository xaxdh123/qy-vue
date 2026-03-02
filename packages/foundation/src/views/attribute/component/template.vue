<template>
  <el-dialog
    :model-value="props.open"
    title="设置模板"
    width="480"
    draggable
    @closed="handleClosed"
  >
    <el-form
      v-loading="loading"
      :label-width="60"
    >
      <el-form-item label="名称">
        <el-input v-model="form.limitModelName" />
      </el-form-item>
      <el-form-item label="编码">
        <el-input
          placeholder="输入名称后自动填充"
          v-model="form.limitModelCode"
        >
          <template #prepend>
            {{ CODE_ENUM.ATTR_TEMPLATE_CODE }}-
          </template>
        </el-input>
      </el-form-item>
      <el-form-item label="分类">
        <el-tree-select
            v-model="form.limitModelCate"
            class="w-full"
            :data="categories"
            placeholder="请选择分类"
            check-strictly
            :render-after-expand="false"
          />
        <!-- <el-cascader
          v-model="form.limitModelCate"
          class="w-full"
          :options="categories"
          :props="{checkStrictly: true,}"
          placeholder="选择分类"
        /> -->
      </el-form-item>
      <el-form-item label="内容">
        <div
          v-if=" !props.tableContentKeys.includes(props.data.attrKeyType) "
          style="min-height: 250px;"
        >
          <span>无</span>
        </div>
        <div
          v-else
          style="width: 100%;"
        >
          <div class="table-wrapper">
            <el-table
              :data="tableData"
              border
              height="250"
              style="width: 100%"
            >
              <el-table-column
                prop="label"
                label="显示值"
              />
              <el-table-column
                prop="value"
                label="出参值"
              />
            </el-table>
          </div>
        </div>
      </el-form-item>
      <el-form-item>
        <el-button
          style="width: 150px; margin:0 auto;"
          type="primary"
          :loading="btnLoading"
          @click="saveModel"
        >
          确定
        </el-button>
      </el-form-item>
    </el-form>
  </el-dialog>
</template>

<script setup>
import { GlobalAPI, BasicModel } from '@/api/system'
import { toRaw } from 'vue'
import { usePinyin } from '@/hooks'
import { ElMessage } from 'element-plus'
import { CODE_ENUM, KEY_TYPE_ENUM } from '@/utils/enum'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'

const props = defineProps({
  data: {
    type: Object,
    default: () => ({})
  },
  open: {
    type: Boolean,
    default: false
  },
  tag: {
    type: Boolean,
    default: false
  },
  tableContentKeys: {
    type: Array,
    default: () => []
  },
  tableData: {
    type: Array,
    default: () => []
  }
})

console.log(props.data)
const form = reactive({
  limitModelCode: '',
  limitModelCate: '',
  limitModelName: '',
  attrUnit: '',
  limitModelType: '',
  limitModelDefault: '',
  sortNo: 0,
  isDel: 0,
  modelLimit: [
    {
      attrLimitDisplayValue: '',
      attrLimitDevelopValue: '',
      sortNo: 0
    }
  ]
})
const categories = ref([])
const keyTypes = ref([])
const loading = ref(false)
const btnLoading = ref(false)
const emit = defineEmits(['close'])

const firstLetter = usePinyin(toRef(form, 'limitModelName'))
watch(firstLetter, () => {
  form.limitModelCode = firstLetter.value
})

function handleClosed () {
  emit('close')
}

async function saveModel () {
  btnLoading.value = true
  if ((props.data.attrKeyType === KEY_TYPE_ENUM.INTEGER) || (props.data.attrKeyType === KEY_TYPE_ENUM.TEXT)) {
    form.limitModelDefault = props.data.attrValueDefault.single.value
  } else if ((props.data.attrIsMulti < 1 && props.data.attrKeyType !== KEY_TYPE_ENUM.INTEGER) || (props.data.attrIsMulti < 1 && props.data.attrKeyType !== KEY_TYPE_ENUM.TEXT)) {
    form.limitModelDefault = props.data.attrValueDefault.forgeMulti.map(i => i.value).join(',')
  } else {
    form.limitModelDefault = props.data.attrValueDefault.multi.map(i => i.value).join(',')
  }
  form.limitModelCode = `${CODE_ENUM.ATTR_TEMPLATE_CODE}-${form.limitModelCode}`
  form.limitModelType = props.data.attrKeyType
  form.attrUnit = props.data.attrUnit
  console.log(':', form)
  const res = await BasicModel.saveModel({
    ...form,
    modelLimit: props.tableData.map(i => ({
      attrCode: form.limitModelCode,
      attrLimitDisplayValue: i.label,
      attrLimitDevelopValue: i.value,
      sortNo: i.sortNo
    }))
  })
  if (res.code === 200) {
    ElMessage.success('保存模板成功')
    emit('close')
  } else {
    ElMessage.error(res.msg)
  }
  btnLoading.value = false
}

async function init () {
  // loading.value = true
  const res = await BasicModel.getModelCategory()
  const { data: keyTypeRes } = await GlobalAPI.getConfig(1)
  props.data.attrValueDefault.forgeMulti = [...(props.data.attrValueDefault.forgeMulti)]
  keyTypes.value = keyTypeRes
  const tree = arrayToTree(res.data, 'limitModelCateCode')
  addPropertyToTree(tree, 'limitModelCateName', 'limitModelCateCode')
  categories.value = tree
  form.limitModelCate = res.data[0].limitModelCateCode
  // loading.value = false
}

const currentKeyType = computed(() => {
  const item = keyTypes.value.find(i => i.globalKey === props.data.attrKeyType)
  return item || {}
})

init()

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
</style>
