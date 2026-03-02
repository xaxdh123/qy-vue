<template>
  <div>
    <div v-compute class="flex justify-between">
      <el-form class="flex flex-wrap" size="small">
        <form-items class="mr-2" @keydown.enter="handleFilter()" />
        <el-button type="primary" @click="handleFilter" class="mr-2"
          >查询
        </el-button>
        <el-button @click="resetQuery" class="mr-6">重置</el-button>
      </el-form>
      <el-button
        plain
        @click="handleCreate(false)"
        v-hasPermi="['production:orders:append']"
        >新建采购规则</el-button
      >
    </div>
    <wrapper>
      <el-table
        ref="tableRef"
        v-compute.target
        v-loading="loading"
        row-key="arrangeSourceId"
        class="[&_.el-table\_\_expanded-cell]:bg-gray-100"
        :data="orders"
        height="100%"
        border
      >
        <cols />
      </el-table>
    </wrapper>
    <Pagination
      v-show="total > 0"
      v-model:page="query.page"
      v-model:limit="query.pageSize"
      v-compute
      :total="total"
      @pagination="handleQuery"
    />

    <select-staff
      v-if="dialogOpen"
      :open="dialogOpen"
      @close="dialogOpen = false"
      :default-codes="tagValue.map((item) => Number(item.userId))"
      @add="handleAdd"
    />
  </div>
</template>
<script setup lang="jsx" name="PurchaseOrderList">
import { useCol, useCreateInstance, useFormItem, useHeight } from '@qiyin/hooks'
import { timeFormat, YYYYMMDD } from '@qiyin/utils'
import { PermissionApiAPI } from '@qiyin/api/__generated__/index'
import {
  ElForm,
  ElFormItem,
  ElButton,
  ElTable,
  ElMessage,
  ElMessageBox
} from 'element-plus'
import { ArrangeAPI, OutgoAPI, RequestAPI, SourceAPI } from '@api/index'
import { useRequest } from 'vue-request'
import Pagination from '@qiyin/components/Pagination'
import { ref, reactive, getCurrentInstance, computed } from 'vue'
import QyDialog from '@qiyin/components/qyDialog'
import to from 'await-to-js'

import SelectStaffByRole from '@qiyin/components/SelectStaffByRole/index.vue'
import selectStaff from '@qiyin/components/SelectStaff'

const records = ref([])
const orders = ref([])
const total = ref(0)
const tableRef = ref(null)
const applyFilter = ref(false)
const outgoMerchant = ref([])
const dialogOpen = ref(false)
const tagValue = ref([])
const CreateUser = ref([])
const allUser = ref([])

const { wrapper, vCompute } = useHeight()
const { run, loading, error } = useRequest(SourceAPI.getSourceRuleList)
const createInstance = useCreateInstance()

const { formItems, modelForm, reset, formItem, getFormProps } = useFormItem(
  computed(() => {
    return [
      {
        type: 'string',
        label: '材料名称:',
        key: 'belongSourceNameList'
      },
      {
        type: 'string',
        label: '创建人:',
        render(h, { modelForm, Component }) {
          return (
            <SelectStaffByRole
              v-model={CreateUser.value}
              onDone={handleQuery}
            ></SelectStaffByRole>
          )
        }
      },
      {
        type: 'select',
        label: '匹配人员:',
        key: 'matchUserList',
        options: computed(() =>
          allUser.value.map((val) => {
            return {
              label: val.userName,
              value: val.userId
            }
          })
        )
      },
      {
        label: '创建时间:',
        key: 'createTime',
        type: 'date',
        props: {
          type: 'datetimerange'
          // defaultTime: [
          //   new Date(2000, 1, 1, 0, 0, 0),
          //   new Date(2000, 1, 1, 23, 59, 59)
          // ]
        }
      }
    ]
  }),
  { syncQuery: true }
)

async function getoutgoMerchant() {
  const [err, res] = await to(
    OutgoAPI.getMerchantMainList({
      merchantType: 1
    })
  )
  if (!err) {
    outgoMerchant.value = res.data
  }
}

const { cols } = useCol(
  [
    {
      type: 'selection',
      reserveSelection: true
    },
    {
      label: '材料名称',
      prop: 'belongSourceNameList'
    },
    {
      label: '材料品类',
      prop: 'belongCateList'
    },
    {
      label: '匹配人员',
      prop: 'matchUserList',
      type: 'profile',
      profiles({ row }) {
        return row.matchUserList.split(',').map((val, index) => {
          return { label: row.matchUserListName.split(',')[index], value: val }
        })
      }
    },
    {
      label: '创建人',
      prop: 'createUser',
      type: 'profile',
      width: '80',
      profiles({ row }) {
        return [{ label: row.createUserName, value: row.createUser }]
      }
    },

    {
      label: '创建时间',
      prop: 'createTime',
      formatter: timeFormat,
      width: '160'
    },
    {
      label: '操作',
      type: 'menu',
      menus: [
        {
          label: '修改',
          async function({ row }) {
            handleCreate(true, row)
          }
        },
        {
          label: '删除',
          async function({ row }) {
            ElMessageBox({
              title: '删除规则',
              message: '确认要删除该规则吗？',
              type: 'warning',
              showCancelButton: true,
              confirmButtonText: '确认',
              cancelButtonText: '取消',
              beforeClose: async (action, instance, done) => {
                if (action === 'confirm') {
                  instance.confirmButtonLoading = true
                  instance.confirmButtonText = '删除中...'
                  const res = await SourceAPI.deleteSourceRule([row.ruleId])
                  if (res.code === 200) {
                    instance.confirmButtonLoading = false
                    ElMessage.success('删除成功')
                    handleQuery()
                    done()
                  } else {
                    ElMessage.error(res.msg)
                  }
                } else {
                  done()
                }
              }
            })
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true
  }
)

const query = reactive({
  page: 1,
  pageSize: 20
})

async function handleQuery(pagination) {
  query.page = pagination?.page || query.page
  const res = await run({
    ...query,
    ...modelForm,
    createStartTime: modelForm.createTime?.length
      ? YYYYMMDD(modelForm.createTime[0])
      : '',
    createEndTime: modelForm.createTime?.length
      ? YYYYMMDD(modelForm.createTime[1])
      : '',
    createTime: '',
    createUser: CreateUser.value.length ? CreateUser.value.join(',') : ''
  })

  if (error.value) return
  if (res?.data) {
    orders.value = res.data.records
    records.value = res.data.records
    total.value = res.data.total
  }
}

function handleAdd(data, isAuto) {
  tagValue.value = data
  dialogOpen.value = false
}

function handleCreate(tag, row) {
  const formRef = ref(null)
  tagValue.value = []
  const compeleteRef = ref({
    belongCateList: {
      required: true,
      message: '请填写材料品类',
      trigger: 'blur'
    },
    belongSourceNameList: {
      required: true,
      message: '请填写材料名称',
      trigger: 'blur'
    },
    matchUserList: {
      required: true,
      message: '请填写匹配人员',
      trigger: 'blur'
    }
  })

  const compeleteOrderLoading = ref(false)
  const form = reactive({
    belongCateList: [],
    belongCateListsingle: '',
    belongSourceNameList: '',
    matchUserList: '',
    matchUserListName: ''
  })
  if (tag) {
    for (const key in row) {
      form[key] = row[key]
    }
    form.belongCateList = form.belongCateList.split(',')
    tagValue.value = form.matchUserList.split(',').map((val, index) => {
      return { userName: form.matchUserListName.split(',')[index], userId: val }
    })
  }
  watch(
    () => tagValue.value,
    () => {
      form.matchUserList = tagValue.value.map((item) => item.userId).join(',')
    }
  )

  const { destroy } = createInstance(
    <QyDialog
      title={tag ? '修改采购规则' : '创建采购规则'}
      confirmProps={computed(() => {
        return {
          loading: compeleteOrderLoading.value
        }
      })}
      show-fullscreen
      width={1200}
      onConfirm={async () => {
        const valid = await formRef.value.validate()
        if (!valid) return
        compeleteOrderLoading.value = true
        const runSubmit = tag
          ? SourceAPI.updateSourceRule
          : SourceAPI.addSourceRule
        const [err, res] = await to(
          runSubmit({
            ...form,
            belongCateList: form.belongCateList.map((val) => val).join(',')
          })
        )
        if (!err) {
          ElMessage.success('操作成功')
          handleQuery()
          destroy()
        } else {
          ElMessage.error(err)
        }
        compeleteOrderLoading.value = false
      }}
      onCancel={() => destroy()}
    >
      <ElForm model={form} rules={compeleteRef} ref={formRef}>
        <ElFormItem label="材料名称" prop="belongSourceNameList">
          <ElInput
            modelValue={form.belongSourceNameList}
            onUpdate:modelValue={(data) => {
              form.belongSourceNameList = data
            }}
          />
        </ElFormItem>
        <ElFormItem label="材料品类" prop="belongCateList">
          <div class="border border-solid border-gray-300 w-full min-h-[50px] p-4 gap-2 flex flex-wrap">
            {' '}
            {form.belongCateList.map((item) => (
              <ElTag
                closable
                onClose={() => {
                  form.belongCateList.splice(
                    form.belongCateList.findIndex((val) => val === item),
                    1
                  )
                }}
              >
                {item}
              </ElTag>
            ))}
            <ElInput
              class="w-[200px] ml-2"
              modelValue={form.belongCateListsingle}
              placeholder="输入品类后，按回车确认"
              onUpdate:modelValue={(data) => {
                form.belongCateListsingle = data
              }}
              onKeydown={(e) => {
                if (e.keyCode == 13) {
                  form.belongCateList.push(form.belongCateListsingle)
                  form.belongCateListsingle = ''
                }
              }}
            />
          </div>
        </ElFormItem>
        <ElFormItem label="匹配人员" prop="matchUserList">
          <div class="border border-solid border-gray-300 w-full min-h-[100px] p-4 flex flex-wrap gap-2">
            {tagValue.value.map((item) => (
              <ElTag
                closable
                onClose={() => {
                  tagValue.value.splice(
                    tagValue.value.findIndex(
                      (val) => val.userId === item.userId
                    ),
                    1
                  )
                  form.matchUserList = tagValue.value
                    .map((item) => item.userId)
                    .join(',')
                }}
              >
                {item.userName}
              </ElTag>
            ))}
            <ElButton
              type="success"
              size="small"
              class="ml-2"
              onClick={() => (dialogOpen.value = true)}
            >
              选择人员
            </ElButton>
          </div>
        </ElFormItem>
      </ElForm>
    </QyDialog>
  )

  // const selections = tableRef.value?.getSelectionRows()
  // router.push({
  //   name: 'CreatePurchaseOrder'
  // })
}

function handleFilter() {
  applyFilter.value = true
  query.page = 1
  handleQuery()
}

function resetQuery() {
  reset()
  applyFilter.value = false
  query.page = 1
  handleQuery()
}

/** 查询用户列表 */
async function getList(userName) {
  const [err, res] = await to(PermissionApiAPI.listUsingGET4({}))
  if (!err) {
    allUser.value = res.rows.map((val) => {
      return {
        ...val,
        value: val.userName + ':' + val.userId
      }
    })
  }
}
getList()

handleQuery()
getoutgoMerchant()
</script>
