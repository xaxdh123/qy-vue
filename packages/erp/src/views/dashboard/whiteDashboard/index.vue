<template>
  <div class="app-container home p-0 typeset-dashboard">
    <div>
      <div class="mb-4">
        <div
          class="flex items-center justify-end space-x-1 text-2xl font-bold mb-2 text-black"
        >

          <div>
            <el-button
              class="w-[100px]"
              type="primary"
              @click="
                router.push({
                  name: 'WhiteAppend'
                })
              "
            >
              新建</el-button
            >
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
          @pagination="getList"
        />
      </div>
    </div>
    <!-- <add-attribute
      v-if="add"
      :open="add"
      :startTime="startTime"
      title="添加属性"
      @close="add = false"
      @add="
        () => {
          add = false
          getUnListType()
        }
      "
    />
    <typeset
      v-if="typesetStoreName"
      :store-name="typesetStoreName"
      @close="typesetStoreName = null"
    /> -->
  </div>
</template>

<script setup name="WhiteDashboard" lang="jsx">
import { useRouter } from 'vue-router'
import { BoardAPI } from '@api/index'
import addAttribute from '@/components/addUrgent'
import { MMDD } from '@qiyin/utils'
import to from 'await-to-js'
import { dayjs, ElMessage, ElMessageBox, ElDialog } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import typeset from '../../label/shops/typeset'
import { useCol, useHeight,useAfterSubmit } from '@qiyin/hooks'

useAfterSubmit(getList)

const total = ref()
const list = ref()
const router = useRouter()
const loading = ref(false)
const { wrapper, vCompute } = useHeight({
  defaultHeight: '210px'
})

const query = reactive({
  page: 1,
  pageSize: 20
})

const { cols } = useCol(
  [
  {
        type: 'setup'
      },
    {
      label: '名称',
      prop: 'boardName',
      render(h,{row}){
        return (
          <RouterLink 
           class="text-primary underline"
            to={{
              name: 'WhiteDetail',
              query: {
                boardId: row.boardId
              }
            }}
          >
             {row.boardName}
          </RouterLink>
        )
      }
    },
    {
      label: '状态集',
      prop: 'stateList',
      render(h, { row }) {
        return row.stateNameList.map((val) => val.name).join(',')
      }
    },
    {
      label: '使用人员',
      prop: 'visibleIds',
      type: 'profile',
      showOverflowTooltip: false,
      profiles: ({ row }) => {
        return row.visibleNames.map(i => ({
          label: i.name,
          value: i.id
        }))
      },
     
    },
    {
      label: '常规白板',
      prop: 'isNormal',
      render(h, { row }) {
        return row.isNormal === 0 ? '否' : '是'
      }
    },
    {
      label: '创建人',
      prop: 'createUserName',
    },
    {
      type: 'menu',
      label: '操作',
      menus: [
        {
          label: '编辑',
          function({ row, col }) {
            edit(row, col.$index)
          }
        },
        {
          label: '删除',
          permission:['erp:whiteDashboard:delete'],
          function({ row, col }) {
            deleteData(row)
          }
        }
      ]
    }
  ],
  { showOverflowTooltip: true, id: 'WhiteDashboardListTable' }
)

function edit(data) {
  router.push({
    name: 'WhiteEdit',
    query: {
      boardId: data.boardId
    }
  })
}


async function getList() {
  // isLoading.value = false
  const res = await BoardAPI.getHurryBoardPage(query)
  list.value = res.data.records
  total.value = res.data.total
  // isLoading.value = true
}

async function deleteData(data){
  const res = await BoardAPI.delErpHurryBoard({
    boardId: data.boardId
  })
  if(res.code === 200){
    ElMessage.success('删除成功')
    getList()
  }
}


getList()
</script>

<style scoped lang="scss">
.home {
  .col-item {
    margin-bottom: 20px;
  }

  .text-big {
    font-family:
      Avenir,
      Helvetica Neue,
      Arial,
      Helvetica,
      sans-serif;
    font-size: 24px;
    font-weight: 900;
  }

  ul {
    padding: 0;
    margin: 0;
  }

  font-family: 'open sans', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  font-size: 13px;
  color: #676a6c;
  overflow-x: hidden;

  ul {
    list-style-type: none;
  }

  h3 {
    font-size: 22px;
    color: #2c73eb;
  }

  p {
    margin-top: 10px;
  }
}
</style>
