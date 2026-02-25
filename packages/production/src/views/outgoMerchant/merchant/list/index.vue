<template>
  <div>
    <div v-compute class="flex justify-between space-x-2 mb-2">
      <div class="text-lg font-normal">厂商列表</div>
    </div>
    <div class="flex justify-between mb-2 items-end">
      <el-form size="small" label-position="top">
        <div class="flex flex-wrap">
          <form-items class="mr-6" @keydown.enter="handleQuery()" />
          <el-button
            type="primary"
            class="w-15 ml-4 mt-6"
            :loading="isLoading"
            @click="handleQuery"
          >
            查询
          </el-button>
        </div>
      </el-form>
      <el-button
        plain
        type="primary"
        @click="appendOutgoMerchantDialog = true"
        v-hasPermi="['production:outgoMerchant:append']"
        >新建外发商</el-button
      >
    </div>
    <wrapper>
      <el-table
        ref="tableRef"
        v-compute.target
        v-loading="loading"
        row-key="flowProduceNo"
        class="[&_.el-table\_\_expanded-cell]:bg-gray-100"
        :data="orders"
        height="100%"
        border
      >
        <cols />
      </el-table>
    </wrapper>
    <el-dialog
      destroy-on-close
      title="添加外发商"
      v-model="appendOutgoMerchantDialog"
      @closed="appendOutgoMerchantDialog = false"
    >
      <append
        @close="appendOutgoMerchantDialog = false"
        @success="handleAppendSuccess"
      />
    </el-dialog>
    <el-dialog
      destroy-on-close
      title="修改外发商"
      :model-value="currentMerchant"
      @closed="currentMerchant = false"
    >
      <modify
        :merchant="currentMerchant"
        @close="currentMerchant = false"
        @success="handleModifySuccess"
      />
    </el-dialog>
  </div>
</template>
<script setup lang="tsx">
import { useCol, useFormItem, useHeight } from '@qiyin/hooks'
import { ElMessage, ElTable } from 'element-plus'
import { OutgoAPI } from '@api/index'
import { useRequest } from 'vue-request'
import { ref, reactive, getCurrentInstance, computed } from 'vue'
import append from '../append/index.vue'
import modify from '../modify/index.vue'

const orders = ref([])
const currentMerchant = ref(null)
const appendOutgoMerchantDialog = ref(false)
const tableRef = ref<InstanceType<typeof ElTable> | null>(null)
const { wrapper, vCompute } = useHeight()
const { run, loading, error } = useRequest(OutgoAPI.getMerchantMainList)
const isLoading = ref(false)
const outmerchant = {
  '0': '制版外发商',
  '1': '材料供应商',
  '2': '工序外发商'
}

const { modelForm, formItems, formItem, reset } = useFormItem(
  [
    {
      label: '外发商名称',
      key: 'outgoMerchantName',
      type: 'string',
      props: { clearable: true }
    },
    {
      label: '外发商联系人',
      key: 'merchantContactName',
      type: 'string',
      props: { clearable: true }
    },
    {
      label: '外发商联系电话',
      key: 'merchantContactPhone',
      type: 'string',
      props: { clearable: true }
    },
    {
      label: '邮箱',
      key: 'merchantContactAreaCode',
      type: 'string',
      props: { clearable: true }
    },
 
    {
      label: '厂家类型',
      key: 'merchantType',
      type: 'select',
      // value: '生产中',
      options: [
        { label: '制版外发商', value: '0' },
        { label: '材料供应商', value: '1' },
        { label: '工序外发商', value: '2' }
      ],
      props: { clearable: true }
    }
  ],
  { syncQuery: true, compact: true }
)

const { cols } = useCol(
  [
    {
      type: 'selection',
      reserveSelection: true
    },
    {
      label: '编码',
      prop: 'outgoMerchantCode'
    },
    {
      label: '外发商名称',
      prop: 'outgoMerchantName'
    },
    {
      label: '外发商联系人',
      prop: 'merchantContactName'
    },
    {
      label: '厂家类型',
      prop: 'merchantType',
      render(h, { row }) {
        return outmerchant[row.merchantType]
      }
    },
    {
      label: '外发商联系电话',
      prop: 'merchantContactPhone'
    },
    {
      label: '外发商联系地址',
      prop: 'merchantContactArea'
    },
    {
      label: '邮箱',
      prop: 'merchantContactAreaCode'
    },
    {
      label: '外发商联系详细地址',
      prop: 'merchantContactAddress'
    },
    {
      label: '备注',
      prop: 'remark'
    },
    {
      label: '排序',
      prop: 'sortNo'
    },
    {
      label: '状态',
      prop: 'curStatus',
      formatter: (row) => {
        return row.curStatus === 0 ? '启用' : '禁用'
      }
    },
    {
      label: '操作',
      render(h, { row }) {
        return (
          <div>
            <span
              class="text-primary cursor-pointer"
              onClick={() => (currentMerchant.value = row)}
              v-hasPermi={[['production:outgoMerchant:edit']]}
            >
              编辑
            </span>
          </div>
        )
      }
    }
  ],
  {
    showOverflowTooltip: true
  }
)

async function handleQuery() {
  loading.value = true
  const res = await run({ ...modelForm })
  if (error.value) return (loading.value = false)
  if (res?.data) {
    orders.value = res.data
  }
  loading.value = false
}

function handleAppendSuccess() {
  appendOutgoMerchantDialog.value = false
  ElMessage.success('添加成功')
  handleQuery()
}

function handleModifySuccess() {
  currentMerchant.value = false
  ElMessage.success('修改成功')
  handleQuery()
}

handleQuery()
</script>
