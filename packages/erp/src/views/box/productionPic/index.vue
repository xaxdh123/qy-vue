<template>
    <div>
      <div v-compute>
        <el-form size="small" v-bind="getFormProps()" ref="formRef">
          <div class="flex flex-wrap space-x-4">
            <formItem prop="erpFlowNo" @keydown.enter="handleQuery" />
            <formItem prop="erpSystemOrderNo" @keydown.enter="handleQuery" />
            <formItem prop="createTime" @keydown.enter="handleQuery" />
            <el-button type="primary" class="w-15 ml-2" @click="handleQuery">
              查询
            </el-button> 
          </div>
        </el-form>
      </div>
      <div v-compute class="flex justify-end mb-2">
        <div class="flex items-center space-x-2">
          <el-button type="primary" plain @click="handleAdd()"> 新增 </el-button>
          <!-- <el-button
            plain
            type="danger"
            :disabled="selection.length === 0"
            @click="deleteList"
          >
            批量删除
          </el-button> -->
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
      <PhotoComponent 
        :open="openPhoto"
        :dataList="detailData"
        @close="deletBackHandle" />
    </div>
  </template>
  
  <script setup lang="jsx" name="FileDesignPat">
  import qyDialog from '@qiyin/components/qyDialog'
  import Detail from './detail/index.vue'
  import ImageComponent from '@qiyin/components/Image'
  import VideoComponent from './video/index.vue'
  import PhotoComponent from './photoTable/index.vue'
  import SelectStaffByRole from '@qiyin/components/SelectStaffByRole/index.vue'

  import { useCol, useFormItem, useHeight, useOperateMode, useCreateInstance } from '@qiyin/hooks'
  import { PatAPI, OrderAPI } from '@api/index'
  import Pagination from '@qiyin/components/Pagination'
  import { useRouter, useRoute, RouterLink } from 'vue-router'
  import { ElMessageBox, ElMessage } from 'element-plus'
  import { timeFormat, YYYYMMDD } from "@qiyin/utils";
  import { ref, reactive, nextTick } from 'vue'
  import to from 'await-to-js'
  
  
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
      label: '生产大单号',
      key: 'erpFlowNo',
      type: 'string',
      clearable: true
    },
    {
      label: '三方订单号',
      key: 'erpSystemOrderNo',
      type: 'string',
      clearable: true
    },
    {
      label: '创建时间',
      key: 'createTime',
      type: 'date',
      props: {
        type: 'datetimerange'
      }
    },
    {
      label: '创建人',
      type: 'string',
      key: 'createIdList',
      render(h, { modelForm, Component }) {
        return (
          <SelectStaffByRole
            v-model={modelForm.createIdList}
            onDone={handleQuery}
          ></SelectStaffByRole>
        )
      }
    },
  ], { syncQuery: true })
  const { cols } = useCol(
    [
        {
          type: 'selection'
        },
        {
          label: '生产大单号',
          prop: 'flowProduceNo',
          width: 160,
          copy: true,
          fixed: 'left'
        },
        
        {
            label: '图片',
            width: 300,
            type: 'image',
            image: {
                formatter(data = []) {
                    return Array.isArray(data) ? data.filter((i) => !i.prodImg?.endsWith('mp4')).map(item => item.prodImg) : []
                },
                size: 64,
                compressor: {
                    w: 64,
                    h: 64
                },
                placeholder: true
            },
            prop: 'examineList'
        },
        {
          label: '视频',
          width: 120,
          prop: 'examineList',
          render: (h , { row }) => {
            return (
              <div class="flex items-center">
                {row?.examineList?.filter((item) => item.prodImg?.endsWith('mp4')).map(i => {
                  return (
                    <VideoComponent class="mr-2 mt-2 " videoItem={i} /> 
                  )
                })}
              </div>
            )
          }
        },
        {
          label: '产品名',
          width: 200,
          prop: 'flowProductName',
        },
        {
          label: '三方订单号',
          width: 160,
          prop: 'systemOrderNoInfo',
        },
        {
          label: '店铺',
          width: 200,
          prop: 'flowStoreName',
        },
        {
          label: '旺旺号',
          width: 160,
          prop: 'flowTbName',
        },
        {
          label: '产品信息',
          width: 400,
          render: (h , { row }) =>  {
            return (
              <div>
                <div>
                  <span>工艺：</span>
                  <span>{row?.productSimpleCraft}</span>
                </div>
                <div>
                  <span>材质：</span>
                  <span>{row?.productSimpleMaterial}</span>
                </div>
                <div>
                  <span>尺寸：</span>
                  <span>{row?.productSimpleInfo}</span>
                </div>
                <div>
                  
                </div>
              </div>
            )
          }
        },
        {
          label: '工期',
          width: 160,
          prop: 'orderPlanCompleteTime',
          formatter: timeFormat
        },
        {
          label: '跟单人',
          width: 160,
          prop: 'produceUserNickName',
        },
        {
          label: '备注',
          width: 300,
          prop: 'flowProductRemark',
        },
        {
          label: '地址',
          width: 160,
          render: (h , { row }) => {
            return (
              <div>{row?.flowRecvAddress + row?.flowRecvArea || ''}</div>
            )
          }
        },
        {
            label: '创建时间',
            formatter: timeFormat,
            prop: 'createTime',
            width: 160,
        },
        {
            label: '操作',
            type: 'menu',
            width: 80,
            fixed: 'right',
            menus: [
                {
                label: '删除',
                async function({ row }) {
                  let newArr = JSON.parse(JSON.stringify(row.examineList))
                  newArr.map(item => {
                    item.prodList = [item]
                    return item
                  })
                  detailData.value = newArr
                  openPhoto.value = true
                }
                }
            ]
        }
    ],
    {
      showOverflowTooltip: true
    }
  )
  const createInstance = useCreateInstance()

  async function handleAdd() {
    const title = '新增产品图片'
    const { destroy } = createInstance(
    <qyDialog
        width={'1000px'}
        modelValue={true}
        confirmProps={computed(() => ({
            loading: btnLoading.value
        }))}
        show-fullscreen={false}
        title={title}
        onCancel={() => destroy()}
        onConfirm={async () => {
          const validNodes = await editRef?.value.validate()
          
          if(validNodes) {
              btnLoading.value = true
              saveItem(editRef.value.getImgList(), destroy)
          }
        }}
    >
        <Detail ref={editRef} />
    </qyDialog>
    )   
  }
  function deletBackHandle() {
    openPhoto.value = false
    handleQuery()
  }
  //    新增
  async function saveItem(modelForm, destroy) {
    btnLoading.value = false
    const [err1, res1] = await to(OrderAPI.saveErpExamine(modelForm))
    if(!err1) {
        ElMessage.success("新增成功")
        handleQuery()
        destroy()
    } else {
        // ElMessage.error(res1.msg)
    }
  }
  async function handleQuery(pagination) {
    loading.value = true
    query.page = pagination?.page || query.page
    const [err, res] = await to(
      OrderAPI.getErpExaminePage({
        ...query,
        ...modelForm,
        createStartTime: modelForm.createTime?.length
        ? YYYYMMDD(modelForm.createTime[0])
        : "",
        createEndTime: modelForm.createTime?.length ? YYYYMMDD(modelForm.createTime[1]) : "",
        createTime: ''
      })
    )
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
  