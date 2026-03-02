<template>
  <el-dialog
    v-if="props.open"
    width="950px"
    title="新增工序"
    :model-value="props.open"
    align-center
    @closed="emit('close')"
  >
    <el-form
      ref="formRef"
      :label-width="80"
      :rules="rules"
      :model="form"
      label-position="right"
    >
      <div class="grid grid-cols-2 gap-x-20 items-start">
        <el-form-item label="工序名称" prop="processName">
          <el-input v-model="form.processName" placeholder="请输入名称" />
        </el-form-item>
        <el-form-item label="工序分类" prop="processCate">
          <el-input v-model="form.processCate" placeholder="请输入分类" />
        </el-form-item>
        <el-form-item label="工序类型" prop="processType">
          <el-input v-model="form.processType" placeholder="请输入类型" />
        </el-form-item>

        <el-form-item label="关联工艺" prop="relCraft">
          <div class="flex justify-between space-x-2 w-full">
            <el-input
              v-model="form.relCraft.craftName"
              placeholder="请选择关联工艺"
              @click="dialogOpen = true"
              class="w-full"
              readonly
            />
            <el-button type="primary" @click="dialogOpen = true"
              >选择</el-button
            >
          </div>
        </el-form-item>
        <el-form-item label="备注" prop="processRemark">
          <el-input
            type="textarea"
            :rows="5"
            v-model="form.processRemark"
            placeholder="请输入备注"
          />
        </el-form-item>
        <el-form-item label="报价公式" prop="processRemark" class="col-span-2">
          <div
            class="border border-gray-300 rounded border-solid px-2 py-1 w-full"
          >
            <formula :list="form.costList" />
          </div>
        </el-form-item>
      </div>
    </el-form>
    <div class="mt-4 flex justify-center">
      <el-button
        class="w-6/12"
        type="primary"
        :loading="loading"
        @click="handleSubmit"
        >提交</el-button
      >
    </div>
    <el-dialog
      width="950px"
      title="选择工艺"
      v-model="selectCraftDialog"
      align-center
    >
      <qy-table
        ref="tableRef"
        v-loading="loading"
        :data="list"
        border
        height="100%"
        tooltip-effect="dark"
        row-key="craftId"
        @selection-change="handleSelect"
      >
        <cols />
      </qy-table>
    </el-dialog>
    <SelectDiansanCraft
      :open="dialogOpen"
      single
      @add="handleSelectCraft"
      @close="dialogOpen = false"
    />
  </el-dialog>
</template>
<script setup lang="jsx">
import { useCol } from '@qiyin/hooks'
import SelectDiansanCraft from '@/components/SelectDiansanCraft'
import to from 'await-to-js'
import { DianSanAPI } from '@api/index'
import formula from './formula'
import { resolveInfinity } from '@qiyin/utils'
import { ElMessage } from 'element-plus'

const props = defineProps({
  open: Boolean
})

const emit = defineEmits(['close', 'success'])

const formRef = ref()
const tableRef = ref()
const dialogOpen = ref(false)
const loading = ref(false)
const selectCraftDialog = ref(false)
const form = reactive({
  processName: '',
  processCate: '',
  processType: '',
  processRemark: '',
  relCraft: {},
  costList: [
    {
      startNum: 0,
      endNum: 2147483647,
      fromQuoteStartNum: 0,
      insertLeft: 0,
      costEachOne: 0,
      costMustStart: 0,
      needLength: 1,
      needWidth: 1,
      needCount: 1
    }
  ]
})
const rules = reactive({
  processName: [
    {
      required: true,
      message: '缺少名称',
      trigger: ['blur', 'change']
    }
  ],
  processCate: [
    {
      required: true,
      message: '缺少分类',
      trigger: ['blur', 'change']
    }
  ],
  processType: [
    {
      required: true,
      message: '缺少类型',
      trigger: ['blur', 'change']
    }
  ],
  relCraft: [
    {
      required: true,
      message: '缺少关联工艺',
      trigger: ['blur', 'change'],
      validator: (rule, value, cb) => {
        if (!value.craftId) cb(new Error('缺少关联工艺'))
        else cb()
      }
    }
  ]
})

const { cols } = useCol(
  [
    {
      type: 'selection'
    },
    {
      label: 'id',
      prop: 'craftId',
      width: 75
    },
    {
      label: '工艺名称',
      prop: 'craftName'
    },
    {
      label: '工艺编码',
      prop: 'craftCode'
    },
    {
      label: '属性类型',
      prop: 'craftType',
      render(h, { row }) {
        return <CraftTypeComp row={row} />
      }
    }
  ],
  {
    showOverflowTooltip: true
  }
)

function handleSelectCraft([row]) {
  form.relCraft = row
  dialogOpen.value = false
}

async function handleSubmit() {
  const valid = await formRef.value.validate()
  if (!valid) return
  loading.value = true
  const [err, res] = await to(
    DianSanAPI.addDsProcess({
      processName: form.processName,
      processCate: form.processCate,
      processType: form.processType,
      processRemark: form.processRemark,
      relCraft: form.relCraft.craftId,
      processCostList: form.costList.map((formula) => ({
        ...formula,
        costEachOne: Math.round(formula.costEachOne * 100),
        costMustStart: Math.round(formula.costMustStart * 100),
        endNum: resolveInfinity(formula.endNum),
        fromQuoteStartNum: resolveInfinity(formula.endNum),
        insertLeft: +formula.insertLeft
      }))
    })
  )
  if (!err) {
    ElMessage.success('新增成功')
    emit('success')
  }
  loading.value = false
}
</script>
