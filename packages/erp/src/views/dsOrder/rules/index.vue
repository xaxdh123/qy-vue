<template>
  <div>
    <div v-compute>
      <el-form size="small" v-bind="getFormProps()" ref="formRef">
        <div class="flex flex-wrap space-x-4">
          <formItem prop="ruleName" @keydown.enter="handleQuery" />
          <formItem prop="flagCode" @keydown.enter="handleQuery" />
          <el-button type="primary" class="w-15 ml-2" @click="handleQuery">
            查询
          </el-button>
        </div>
      </el-form>
    </div>
    <div v-compute class="flex justify-end mb-2">
      <div class="flex items-center space-x-2">
        <el-button type="primary" @click="addNew"> 新增 </el-button>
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
        row-key="produceFlowId"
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
  </div>
</template>

<script setup lang="jsx" name="dsOrdersRules">
import to from 'await-to-js'
import { ROUTE_NAME_ENUM } from "@/utils/qiyin/enum";
import { ref, reactive, computed } from 'vue'
import { ElMessageBox, ElMessage, dayjs, ElDatePicker } from 'element-plus'
import Pagination from '@qiyin/components/Pagination'
import { S3API } from '@api/index'
import { useCol, useFormItem, useHeight, useCreateInstance } from '@qiyin/hooks'
import { timeFormat, YYYYMMDD, amountFormatter } from '@qiyin/utils'
import SelectStaffByRole from '@/components/SelectStaffByRole/index.vue'
import useUserStore from '@/store/modules/user'
import { useRouter, useRoute } from "vue-router";
import qyDialog from '@qiyin/components/qyDialog'

const createInstance = useCreateInstance()

const { wrapper, vCompute } = useHeight()
const batchRef = ref(null)
const batchOpen = ref(false)
const orders = ref([])
const list = ref([])
const total = ref(0)
const tableRef = ref(null)
const loading = ref(false)
const btnLoading = ref(false)
const editRef = ref(null)
const router = useRouter();
const selection = ref([])
const query = reactive({
  page: 1,
  pageSize: 20
})

const { modelForm, formItems, formItem, reset, getFormProps } = useFormItem([
  {
    label: "规则名称", 
    key: 'ruleName',
    props: {
      clearable: true,
    }
  },
  {
    label: "命中的标志码", 
    key: 'flagCode',
    type: 'string',
    props: {
    }
  },
])
function addNew() {
    router.push({
        name: 'DsOrdersRulesAppend',
        query: {
            id: ''
        }
    });
}
const { cols } = useCol(
  [
    {
      label: '规则名称',
      prop: 'ruleName'
    },
    {
      label: '命中的标志码',
      prop: 'flagCode',
      width: 160
    },
    {
      label: '优先级',
      prop: 'priority',
      width: 120
    },
    {
      label: '状态', // 1 启用 2 禁用
      prop: 'enabled',
      width: 80,
      render(h, { row }) {
        return (
          <>
            {row.enabled == 1 ? (
              <ElTag type="success">启用</ElTag>
            ) : (
              <ElTag type="info">禁用</ElTag>
            )}
          </>
        )
      }
    },
    // {
    //   label: '是否已删除', //  0=正常，-1=已删除）
    //   prop: 'isDel',
    //   width: 100,
    //   render(h, { row }) {
    //     return (
    //       <>
    //         {row.isDel == -1 ? (
    //           <ElTag type="danger">已删除</ElTag>
    //         ) : (
    //           <ElTag type="success">正常</ElTag>
    //         )}
    //       </>
    //     )
    //   }
    // },
    {
      label: '备注',
      prop: 'remark'
    },
    {
      label: '创建时间',
      formatter: timeFormat,
      prop: 'createdTime',
      width: 160
    },
    {
      label: '操作',
      type: 'menu',
      width: 80,
      fixed: 'right',
      menus: [
        {
          label: '详情',
        //   permission: ['erp:afterSalesStatistics:change'],
          async function({ row }) {
            router.push({
                name: 'DsOrdersRulesDetail',
                query: {
                    id: row.id
                }
            });
          }
        },
        {
          label: '修改',
        //   permission: ['erp:afterSalesStatistics:change'],
          async function({ row }) {
            router.push({
                name: 'DsOrdersRulesEdit',
                query: {
                    id: row.id
                }
            });
          }
        },
        {
          label: '删除',
        //   permission: ['erp:afterSalesStatistics:change'],
          async function({ row }) {
            deleteList(row.id)
          }
        },
      ]
    }
  ],
  {
    showOverflowTooltip: true
  }
)
async function deleteList(id) {
  ElMessageBox.confirm('确定删除此条规则吗?', '删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const [err, res] = await to(S3API.delS3FlagRule(
      [id]
    ))
    console.log(err, res)
    if (!err) {
      ElMessage.success('删除成功')
      query.page = 1
      handleQuery()
      tableRef.value.clearSelection()
    } else ElMessage.error(res.msg)
    loading.value = false
  })
}
async function init() {
  handleQuery()
}
async function handleQuery(pagination) {
  loading.value = true
  query.page = pagination?.page || query.page
  query.pageSize = pagination?.pageSize || query.pageSize

  const [err, res] = await to(
    S3API.getS3FlagRuleList({
      ...query,
      ...modelForm
    })
  )
  if (res) {
    list.value = res.data?.records || []
    total.value = res.data?.total || 0
    tableRef.value.doLayout()
  }
  loading.value = false
}
init()
</script>

<style scoped></style>
