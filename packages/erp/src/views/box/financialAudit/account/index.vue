
<template>
    <div>
      <div v-compute>
        <el-form size="small" v-bind="getFormProps()" ref="formRef">
          <div class="flex flex-wrap space-x-4">
            <formItem prop="accountName" @keydown.enter="handleQuery" />
            <el-button type="primary" class="w-15 ml-2" @click="handleQuery">
              查询
            </el-button> 
          </div>
        </el-form>
      </div>
      <div v-compute class="flex justify-end mb-2">
        <div class="flex items-center space-x-2">
          <el-button type="primary" plain @click="handleAdd()"> 新增 </el-button>
        </div>
      </div>
      <wrapper>
        <qy-table
          ref="tableRef"
          v-compute.target
          v-loading="loading"
          :data="list"
          border
          height="100%"
          tooltip-effect="dark"
          row-key="patId"
          @selection-change="handleSelect"
        >
          <cols />
        </qy-table>
      </wrapper>
      <Pagination
        v-show="total > 0"
        v-model:page="query.page"
        v-model:limit="query.pageSize"
        v-compute
        :total="total"
        @pagination="handleQuery"
      />
      <Detail
       @close="backHandle()"
       :open="showDetail"
       />
    </div>
  </template>
  
  <script setup lang="jsx" name="FinancialAccount">
  import qyDialog from '@qiyin/components/qyDialog'
  import Detail from './detail.vue'
  import { useCol, useFormItem, useHeight, useOperateMode, useCreateInstance } from '@qiyin/hooks'
  import { FlowAPI } from '@api/index'
  import Pagination from '@qiyin/components/Pagination'
  import { RouterLink } from 'vue-router'
  import { ElMessageBox, ElMessage } from 'element-plus'
  import { timeFormat } from "@qiyin/utils";
  import { ref, reactive, nextTick } from 'vue'
  import to from 'await-to-js'
  
  const showDetail = ref(false)

  const list = ref([])
  const total = ref(0)
  const tableRef = ref(null)
  const loading = ref(false)
  const btnLoading = ref(false)
  const openPhoto = ref(false)
  const detailData = ref([])

  const router = useRouter()
  const editRef = ref(null)
  const query = reactive({
    page: 1,
    pageSize: 20
  })
  const selection = ref([])
  
  const { wrapper, vCompute } = useHeight()
  
  const { modelForm, formItems, formItem, reset, getFormProps } = useFormItem([
    {
      label: '账户名称',
      key: 'accountName',
      type: 'string',
      clearable: true
    }
  ])
  const { cols } = useCol(
    [
        {
          type: 'selection'
        },
        {
          label: '账户名称',
          prop: 'accountName',
        },
        {
          label: '账户编号',
          prop: 'accountNo',
        },
        {
          label: '银行信息',
          prop: 'accountInfo',
        },
        {
          label: '账户描述',
          prop: 'accountDesc',
        },
        {
            label: '创建时间',
            formatter: timeFormat,
            prop: 'createTime',
        },
        {
            label: '操作',
            type: 'menu',
            width: 80,
            fixed: 'right',
            menus: [
                // {
                //     label: '编辑',
                //     async function({ row }) {
                //     }
                // },
                {
                    label: '删除',
                    async function({ row }) {
                        const [err, res] = await to(FlowAPI.deleteFinanceAccount([row.accountId]))    
                        if(!err) {
                            ElMessage.success("删除成功")
                            handleQuery()
                        }    
                    }
                },
            ]
        }
    ],
    {
      showOverflowTooltip: true
    }
  )
  const createInstance = useCreateInstance()

  async function handleAdd() {  
    showDetail.value = true
  }
  function backHandle() {
    handleQuery()
    showDetail.value = false
  }
  function deletBackHandle() {
    openPhoto.value = false
    handleQuery()
  }
  async function handleQuery(pagination) {
    loading.value = true
    query.page = pagination?.page || query.page
    const [err, res] = await to(
      FlowAPI.getFinanceAccountPage({
        ...query,
        ...modelForm
      })
    )
    console.log('账户 列表 ', res)
    if(res){
        list.value = res?.data?.records || [];
        total.value = res?.data?.total || 0
    }
    loading.value = false
  }
  function init() {
    handleQuery()
  }
  init()
  </script>
  <style scoped>
  </style>
  