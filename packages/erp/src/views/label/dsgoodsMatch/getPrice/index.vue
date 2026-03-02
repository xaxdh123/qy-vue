<template>
  <div
    class="mt-20 w-full flex flex-col items-center justify-center select-none"
  >
    <!-- 表单区域 -->
    <el-form label-width="110px" class="w-[800px]">
      <!-- 第一行 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="长度">
            <el-input
              v-model="form.length"
              placeholder="请输入"
              @input="onNumberInput('length')"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="宽度">
            <el-input
              v-model="form.width"
              placeholder="请输入"
              @input="onNumberInput('width')"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 第二行 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="起始数量">
            <el-input
              v-model="form.startNum"
              placeholder="请输入"
              @input="onNumberInput('startNum')"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="结束数量">
            <el-input
              v-model="form.endNum"
              placeholder="请输入"
              @input="onNumberInput('endNum')"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 第三行 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="款数">
            <el-input
              v-model="form.styleNum"
              placeholder="请输入"
              @input="onNumberInput('styleNum')"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="进制">
            <el-input
              v-model="form.radix"
              placeholder="请输入"
              @input="onNumberInput('radix')"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 第四行 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="产品">
            <el-select
              filterable
              default-first-option
              v-model="form.paper"
              placeholder="请选择产品"
            >
              <el-option
                v-for="item in paperList"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="7">
          <el-form-item label="是否覆膜">
            <el-radio-group v-model="form.isFuMo">
              <el-radio :value="1">是</el-radio>
              <el-radio :value="0">否</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="5" class="flex items-center">
          <el-button type="primary" @click="handleSubmit">获取报价</el-button>
        </el-col>
      </el-row>
    </el-form>

    <!-- 表格区域 -->
    <qy-table
      class="mt-8"
      border
      ref="tableRef"
      :data="tableData"
      style="width: 800px"
      v-loading="loading"
      highlight-current-row
    >
      <el-table-column prop="num">
        <template #header>
          <div class="flex items-center">
            <span>数量</span>
            <el-button
              class="ml-4"
              type="primary"
              size="small"
              @click.stop="copyColumn('num')"
              >复制列</el-button
            >
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="price">
        <template #header>
          <div class="flex items-center">
            <span>价格</span>
            <el-button
              class="ml-4"
              type="primary"
              size="small"
              @click.stop="copyColumn('price')"
              >复制列</el-button
            >
          </div>
        </template>
      </el-table-column>
    </qy-table>
  </div>
</template>

<script setup lang="ts">
import { RequestAPI } from '@api/index'
import { ref } from 'vue'
import to from 'await-to-js'
import { ElMessage } from 'element-plus'
import { copy } from '@qiyin/utils'

const loading = ref(false)

const form = ref({
  length: 0,
  width: 0,
  startNum: 0,
  endNum: 0,
  isFuMo: 1,
  styleNum: 1,
  radix: null,
  paper: '铜版纸不干胶'
})

const paperList = [
  {
    value: '铜版纸不干胶',
    label: '铜版纸不干胶'
  },
  {
    value: '书写纸不干胶',
    label: '书写纸不干胶'
  },
  {
    value: '牛皮纸不干胶',
    label: '牛皮纸不干胶'
  },
  {
    value: '厚底PP合成纸',
    label: '厚底PP合成纸'
  },

  {
    value: '8丝光白PVC',
    label: '8丝光白PVC'
  },
  {
    value: '8丝光白PVC油胶',
    label: '8丝光白PVC油胶'
  },
  {
    value: '5丝透明',
    label: '5丝透明'
  },
  {
    value: '5丝哑银',
    label: '5丝哑银'
  },
  {
    value: '10丝静电膜',
    label: '10丝静电膜'
  },
  {
    value: '拉丝金',
    label: '拉丝金'
  },
  {
    value: '拉丝银',
    label: '拉丝银'
  },
  {
    value: '金涤纶',
    label: '金涤纶'
  },
  {
    value: '银涤纶',
    label: '银涤纶'
  },
  {
    value: '2.5丝哑银',
    label: '2.5丝哑银'
  },
  {
    value: '铜版纸面轮胎胶',
    label: '铜版纸面轮胎胶'
  }
]

const tableData = ref([])

function onNumberInput(key: string) {
  let val = (form.value as any)[key]
  if (typeof val !== 'string') val = String(val ?? '')
  // 去掉非数字字符
  val = val.replace(/\D/g, '')

  // 多位数去掉开头0
  if (val.length > 1) {
    val = val.replace(/^0+/, '')
  }

  ;(form.value as any)[key] = val
}

/**
 * 校验表单数据是否合法
 * 必填且必须为合法数字
 * @returns {boolean} true 表示校验通过，false 表示不通过
 */
function validateForm(): boolean {
  // 校验数值字段列表
  const numericFields = [
    { key: 'length', label: '长度' },
    { key: 'width', label: '宽度' },
    { key: 'startNum', label: '起始数量' },
    { key: 'endNum', label: '结束数量' },
    { key: 'styleNum', label: '款数' },
    { key: 'radix', label: '进制' }
  ]

  // 遍历校验必填 & 数值合法性
  for (const field of numericFields) {
    const value = (form.value as any)[field.key]

    // 必填校验（不能是 null/undefined/空字符串）
    if (value === null || value === undefined || value === '') {
      if (field.key != 'radix') {
        ElMessage.error(`请输入${field.label}`)
        return false
      }
    }

    // 业务值范围校验（数值必须 > 0）
    if (value <= 0) {
      if (field.key != 'radix') {
        ElMessage.error(`${field.label}必须大于 0`)
        return false
      }
    }
  }

  // 起始数量 <= 结束数量，注意转换成数值再比较
  const startNum = Number(form.value.startNum)
  const endNum = Number(form.value.endNum)
  if (endNum < startNum) {
    ElMessage.error('结束数量不能小于起始数量')
    return false
  }

  // 覆膜值必须是 0 或 1
  if (![0, 1].includes(form.value.isFuMo)) {
    ElMessage.error('请选择是否覆膜')
    return false
  }

  return true
}

/**
 * 提交表单
 */
async function handleSubmit() {
  // 校验未通过，直接 return
  if (!validateForm()) return
  loading.value = true
  const [err, res] = await to(
    RequestAPI.getSdQuote({
      length: form.value.length,
      width: form.value.width,
      startNum: form.value.startNum,
      endNum: form.value.endNum,
      isFuMo: form.value.isFuMo,
      styleNum: form.value.styleNum,
      radix: form.value.radix,
      paper: form.value.paper
    })
  )

  if (!err) {
    ElMessage.success('获取报价成功')
    console.log(res)
    tableData.value = res.data.sdQuote
    loading.value = false
    return
  }

  loading.value = false
}

const copyColumn = (column: string) => {
  if (tableData.value.length === 0) {
    ElMessage.error('请先获取数据')
    return
  }
  copy(tableData.value.map((item: any) => item[column]).join('\n'))
}
</script>
