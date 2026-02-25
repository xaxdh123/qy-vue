<template>
  <el-table
    ref="tableRef"
    row-key="flowProduceNo"
    class="[&_.el-table\_\_expanded-cell]:bg-gray-100"
    :data="props.data"
    height="100%"
    border
  >
    <cols />
  </el-table>
</template>
<script setup lang="jsx">
import router from '@/router'
import { ArrangeAPI, OutgoAPI, TypesettingNewAPI } from '@api/index'
import { useCol, useCreateInstance } from '@qiyin/hooks'
import { timeFormat } from '@qiyin/utils'
import {
  dayjs,
  ElFormItem,
  ElInput,
  ElMessage,
  ElTableColumn,
  ElTag
} from 'element-plus'
import qyDialog from '@qiyin/components/qyDialog'
import useFileStore from '@/store/modules/file'
import to from 'await-to-js'
import { reactive } from 'vue'

const tableRef = ref()

const createInstance = useCreateInstance()

const fileStore = useFileStore()

const props = defineProps({
  data: {
    type: Array,
    default: () => []
  },
  handleQuery: {
    type: Function,
    default: () => {}
  }
})
const outgoMerchant = ref([])

const { cols } = useCol(
  [
    {
      type: 'setup'
    },
    {
      type: 'selection'
    },
    {
      label: '图片',
      prop: 'timg',
      width: 100,
      type: 'image',
      image: {
        size: 64,
        compressor: {
          w: 64,
          h: 64
        }
      }
    },
    {
      label: '大版版号',
      prop: 'typesetNo',
      width: 180,
      render(h, { row }) {
        return (
          <router-link
            class="text-blue-600 underline cursor-pointer"
            to={{
              name: 'TypesettingDetail',
              query: {
                typesetNo: row.typesetNo
              }
            }}
          >
            {row.typesetNo}
          </router-link>
        )
      }
    },
    {
      label: '长(mm)',
      width: 80,
      prop: 'length'
    },
    {
      label: '宽(mm)',
      width: 80,
      prop: 'width'
    },
    {
      label: '材质',
      prop: 'materialId',
      width: 150
    },
    {
      label: '工艺',
      prop: 'craft',
      width: 150
    },
    {
      label: '部件信息（拼数）',
      prop: 'typesettingWidgetList',
      width: 350,
      render(h, { row }) {
        return (
          <div>
            {row.typesettingWidgetList.map((i) => {
              return (
                <ElTag class="mb-1 ml-1">
                  <span>{i.typesettingWidgetName}</span>:{' '}
                  <span>{i.widgetCountEachTypesetting}</span>
                </ElTag>
              )
            })}
          </div>
        )
      }
    },
    {
      label: '文件名',
      prop: 'typesettingNewFileList',
      width: 250,
      showOverflowTooltip: true,
      render(h, { row }) {
        return row.typesettingNewFileList.map((file) => file.fileName).join(',')
      }
    },
    {
      label: '创建时间',
      width: 160,
      formatter: timeFormat,
      prop: 'createTime'
    },
    {
      label: '创建人',
      width: 160,
      prop: 'createUserName',
      type: 'profile',
      profiles: ({ row }) => [
        {
          label: row.createUserName,
          value: row.createUser
        }
      ]
    },
    {
      label: '备注',
      prop: 'remark',
      width: 500
    },
    {
      label: '订单数量',
      width: 100,
      prop: 'count'
    },
    {
      label: '生产数量',
      width: 100,
      prop: 'total'
    },
    {
      label: '供应商',
      prop: 'supply',
      width: 120,
    },
    {
      label: '大版仓储信息',
      width: 200,
      prop: 'warehouseInfo'
    },

    {
      label: '大版缩略图',
      width: 300,
      type: 'image',
      prop: 'typesettingNewFileList',
      image: {
        formatter(rows) {
          return rows.filter(Boolean).map((row) => row.thumbBase64)
        }
      }
    },

    {
      label: '操作',
      fixed: 'right',
      type: 'menu',
      menus: [
        // {
        //   label: '大版详情',
        //   function({ row }) {
        //     router.push({
        //       name: 'TypesettingDetail',
        //       query: {
        //         typesetNo: row.typesetNo
        //       }
        //     })
        //   }
        // },
        {
          label: '编辑大版',
          function({ row }) {
            router.push({
              name: 'TypesettingEdit',
              query: {
                typesetNo: row.typesetNo
              }
            })
          }
        },
        // {
        //   label: '下载',
        //   async function({ row }, { setLoading, msg }) {
        //     if (!row.typesettingNewFileList[0].fileSrcPath)
        //       return msg('无文件信息', { type: 'warning' })
        //     setLoading(true)
        //     const [Region, Bucket] =
        //       row.typesettingNewFileList[0].filePath.split('/')
        //     const url = await fileStore.readFile({
        //       Region,
        //       Bucket,
        //       Key: row.typesettingNewFileList[0].fileSrcPath
        //     })
        //     window.open(url)
        //     setLoading(false)
        //   }
        // },
        {
          label: '预览',
          async function({ row }, { setLoading, msg }) {
            const { destroy } = createInstance(
              <qyDialog
                title="预览文件"
                onCancel={() => destroy()}
                onOpened={async () => {
                  const [Region, Bucket] =
                    row.typesettingNewFileList[0].filePath.split('/')
                  const url = await fileStore.readFile({
                    Region,
                    Bucket,
                    Key: row.typesettingNewFileList[0].fileSrcPath
                  })
                  const pdfElement = document.createElement('iframe')
                  pdfElement.setAttribute('src', url)
                  pdfElement.classList.add('w-full', 'h-[88vh]')
                  document.querySelector('#pdf-viewer').appendChild(pdfElement)
                }}
                modelValue={true}
                layout={false}
                width="95vw"
              >
                <div id="pdf-viewer"></div>
              </qyDialog>
            )
          }
        },
        {
          label: '删除',
          async function({ row }, { setLoading, msg }) {
            setLoading(true)
            const [err, res] = await to(
              TypesettingNewAPI.delTypesetting({
                typesetId: row.typesetId
              })
            )
            if (!err) {
              ElMessage.success('删除成功')
              props.handleQuery()
            }
            setLoading(false)
          }
        },
        {
          label: '发送邮件',
          async function({ row }, { setLoading, msg }) {
            getoutgoMerchant()
            const emailForm = reactive({
              email: '',
              emailcontent: ''
            })
            const refFrom = ref()
            const { destroy } = createInstance(
              <qyDialog
                modelValue={true}
                width="560px"
                title="发送邮件"
                onCancel={() => destroy()}
                onConfirm={async () => {
                  const valid = await refFrom.value.validate()
                  if (valid) {
                    const [emailerr, emailres] = await to(
                      TypesettingNewAPI.sendEmailRecords({
                        typesettingId: row.typesetId,
                        recvEmail: emailForm.email,
                        sendContent: emailForm.emailcontent
                      })
                    )
                    if (!emailerr) {
                      ElMessage.error('发送成功')
                      destroy()
                    }
                  }
                }}
              >
                <ElForm ref={refFrom} model={emailForm} labelWidth={'80'}>
                  <ElFormItem label="邮件">
                    <ElInput
                      disabled
                      modelValue={emailForm.email}
                      placeholder="自动填充"
                      onUpdate:modelValue={(val) => {
                        emailForm.email = val
                      }}
                    ></ElInput>
                  </ElFormItem>
                  <ElFormItem
                    label="外发商"
                    rules={[
                      {
                        required: true,
                        message: '请选择接收人',
                        trigger: 'change'
                      }
                    ]}
                    prop="email"
                  >
                    {
                      <ElSelect
                        class="mr-2"
                        placeholder="接收人"
                        modelValue={emailForm.email}
                        onUpdate:modelValue={(val) => {
                          emailForm.email = val
                        }}
                      >
                        {outgoMerchant.value.map((i) => (
                          <ElOption
                            key={i.outgoMerchantId}
                            label={i.outgoMerchantName}
                            value={i.merchantContactAreaCode}
                          ></ElOption>
                        ))}
                      </ElSelect>
                    }
                  </ElFormItem>
                  <ElFormItem label="邮件内容">
                    <ElInput
                      type="textarea"
                      modelValue={emailForm.emailcontent}
                      onUpdate:modelValue={(val) => {
                        emailForm.emailcontent = val
                      }}
                      rows={18}
                    ></ElInput>
                  </ElFormItem>
                </ElForm>
              </qyDialog>
            )
          }
        },
        {
          label: '邮件记录',
          async function({ row }, { setLoading, msg }) {
            const emailForm = reactive({
              email: '',
              emailcontent: ''
            })
            const loading = ref(true)
            const [err, res] = await to(
              TypesettingNewAPI.getSendRecordById({
                id: row.typesetId
              })
            )
            if (!err) {
              loading.value = false
            }
            // const res = []
            const refFrom = ref()
            const { destroy } = createInstance(
              <qyDialog
                modelValue={true}
                width="1660px"
                title="邮件记录"
                layout={[]}
              >
                <elTable loading={loading.value} data={res.data}>
                  <ElTableColumn
                    label="邮件名称"
                    prop="sendTitle"
                  ></ElTableColumn>
                  <ElTableColumn
                    label="邮件内容"
                    prop="sendContent"
                    showOverflowTooltip
                  ></ElTableColumn>
                  <ElTableColumn
                    label="邮箱"
                    prop="recvEmail"
                    width={170}
                  ></ElTableColumn>
                  <ElTableColumn
                    label="操作"
                    prop="sendResult"
                    width={120}
                  ></ElTableColumn>
                  <ElTableColumn label="创建时间" prop="createTime" width={160}>
                    {{
                      default({ row }) {
                        return dayjs(new Date(row.createTime)).format(
                          'YYYY-MM-DD HH:mm:ss'
                        )
                      }
                    }}
                  </ElTableColumn>
                </elTable>
              </qyDialog>
            )
          }
        },
         {
          label: '平张大货一键开单',
          async function({ row }, { setLoading, msg }) {
            setLoading(true)
            const [err, res] = await to(
              ArrangeAPI.savePzNormal({
                typesetNo: row.typesetNo
              })
            )
            if (!err) {
              ElMessage.success('开单成功')
              props.handleQuery()
            }
            setLoading(false)
          }
        },
      ]
    }
  ],
  {
    formatter(row, col, value) {
      return value === 'null' ? '' : value
    },
    id: 'typesettingTable'
  }
)

async function getoutgoMerchant() {
  const [err, res] = await to(OutgoAPI.getMerchantMainList({ merchantType: 1 }))
  if (!err) {
    outgoMerchant.value = res.data
  }
}

// getoutgoMerchant()
defineExpose({
  getSelectionRows() {
    return tableRef.value?.getSelectionRows()
  }
})
</script>
