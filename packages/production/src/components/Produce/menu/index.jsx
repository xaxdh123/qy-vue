import { MainAPI, ProduceAPI, TypesettingNewAPI } from '@/api/__generated__'
import { useCol, useCreateInstance, useUserCache } from '@qiyin/hooks'
import to from 'await-to-js'
import {
  ElDatePicker,
  ElForm,
  ElFormItem,
  ElInput,
  ElMessage,
  ElMessageBox
} from 'element-plus'
import { useRoute, useRouter } from 'vue-router'
import QyDialog from '@qiyin/components/qyDialog'
import TablePrint from '@/views/produce/list/tablePrintLand.vue'
import { saveAs } from 'file-saver'
import { getSystem, timeFormat, addressParse } from '@qiyin/utils'
import { reactive } from 'vue'
import permission from '@qiyin/frame/store/modules/permission'
import usePopperMessage from '@qiyin/hooks/usePopperMessage'
import Chaifen from '../chaifen/index.vue'
const form = reactive({
  flowRecvAddress: '',
  flowRecvArea: '',
  flowRecvPhone: '',
  flowRecvName: '',
  orderPlanCompleteTime: ''
})
const router = useRouter()

function orderAddress(router, row) {
  router.push({
    name: 'OrderAddress',
    query: { flowProduceNo: row.flowProduceNo }
  })
}

export function getMenuItems(handleQuery) {
  const createInstance = useCreateInstance()
  const { data, getCache, setCache, loading } = useUserCache('fileServerHost')
  const msg = usePopperMessage()
  const router = useRouter()

  function edit(row) {
    router.push({
      name: 'EditProduceOrder',
      query: { flowProduceNo: row.flowProduceNo }
    })
  }

  function cancelProduct({ flowProduceNo, systemOrderNo }) {
    ElMessageBox.prompt(
      () => {
        return (
          <div>
            <div>确定提交?</div>
            <div class="text-red-500">三方订单号: {systemOrderNo}</div>
            <div class="text-red-500">生产大单号: {flowProduceNo}</div>
          </div>
        )
      },
      '驳回大单' + flowProduceNo,
      {
        confirmButtonText: '确认',
        inputPlaceholder: '请输入备注',
        type: 'warning',
        cancelButtonText: '取消'
      }
    )
      .then(async ({ value }) => {
        const [err, res] = await to(
          ProduceAPI.revertProduce({
            produceFlowNo: flowProduceNo,
            flowRemark: value
          })
        )
        if (err) return
        if (!err) {
          ElMessage.success('提交成功')
          handleQuery()
        }
      })
      .catch(async (val) => {})
  }

  function ProduceRemark(row) {
    const remark = ref(row.productMain.flowProductRemark)
    const newRemark = ref('生产备注：')
    const loading = ref(false)
    const { destroy } = createInstance(
      <QyDialog
        width="500px"
        title="添加备注"
        align-center
        confirmProps={computed(() => ({
          loading: loading.value
        }))}
        modelValue={true}
        onConfirm={async () => {
          loading.value = true
          const [err, res] = await to(
            ProduceAPI.updateFlowOrder({
              flowProduceNo: row.flowProduceNo,
              orderExtra: {
                flowRemark: newRemark.value
              },
              productMain: {
                flowProductRemark: `${remark.value}${
                  remark.value.includes('生产备注')
                    ? newRemark.value.replaceAll('生产备注：', '')
                    : `\n${newRemark.value}`
                }`
              }
            })
          )
          if (!err) {
            destroy()
            ElMessage.success('添加成功')
          }
          loading.value = false
        }}
        onCancel={() => destroy()}
      >
        <h2>原订单备注</h2>
        <ElInput
          readonly
          type="textarea"
          rows={5}
          v-model={remark.value}
        ></ElInput>
        <h2>新增订单备注</h2>
        <ElInput type="textarea" rows={5} v-model={newRemark.value}></ElInput>
      </QyDialog>
    )
  }

  function setType(row) {
    const { destroy } = createInstance(
      <QyDialog
        width="500px"
        title="设置大版号"
        align-center
        confirmProps={computed(() => ({
          loading: loading.value
        }))}
        modelValue={true}
        onConfirm={async () => {
          loading.value = true
          const [err, res] = await to(
            ProduceAPI.addTypesettingNo({
              produceFlowNo: row.flowProduceNo,
              typesettingNo: newType.value
            })
          )
          if (!err) {
            destroy()
            ElMessage.success('设置成功')
          }
          loading.value = false
        }}
        onCancel={() => destroy()}
      >
        <h2>新大版</h2>
        <ElInput type="textarea" rows={5} v-model={newType.value}></ElInput>
      </QyDialog>
    )
  }
  function chaifen(row) {
    const { destroy } = createInstance(
      <Chaifen
        open={true}
        data={row}
        onConfirm={() => {
          destroy()
          handleQuery()
        }}
      />
    )
  }
  function findPDF(files, designList) {
    const { cols: fileCols } = useCol(
      [
        {
          label: '文件名',
          prop: 'designFsPath',
          width: 800,
          render(h, { row }) {
            return row.designFsPath.split('\\').slice(-1)
          }
        },
        {
          label: '图片',
          prop: 'designImage',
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
          label: '美工',
          prop: 'designerName'
        },
        {
          label: '创建时间',
          prop: 'designedTime',
          formatter: timeFormat
        },
        {
          label: '操作',
          type: 'menu-horizontal',
          width: 80,
          menus: [
            {
              label: '下载',
              function: async ({ row }, { setLoading }) => {
                setLoading(true)
                window.open(row.cosUrl)
                setLoading(false)
              }
            }
          ]
        }
      ],
      {
        showOverflowTooltip: true
      }
    )

    const { cols: designCols } = useCol([
      {
        label: '设计编码',
        prop: 'designCode',
        width: '200'
      },
      {
        label: '设计师',
        prop: 'designerName',
        width: '100'
      },
      {
        label: '缩略图',
        prop: 'designImage',
        type: 'image',
        width: '100',
        image: {
          size: 64,
          compressor: {
            w: 64,
            h: 64
          }
        }
      },
      {
        label: '路径',
        copy: true,
        render(h, { row }) {
          return (
            <span>
              {data.value[0]}
              {row.designFsPath}
            </span>
          )
        },
        showOverflowTooltip: true
      },
      {
        label: '设计时间',
        prop: 'designedTime',
        formatter: timeFormat
      }
    ])

    const fileServer = ref(data.value[0] ?? '')
    const { destroy } = createInstance(
      <QyDialog open onCancel={() => destroy()} title="文件列表" width="85vw">
        <div>
          <div class="flex items-center mb-1">
            <div class="text-lg">设计列表</div>
            <div class="flex bg-blue-50 px-3 py-2 rounded items-center whitespace-nowrap ml-4">
              <span>文件服务器地址 </span>
              <ElInput
                class="ml-2 w-[250px]"
                v-model={fileServer.value}
              ></ElInput>
              <ElButton
                class="ml-2"
                type="primary"
                loading={loading.value}
                onClick={async () => {
                  if (!fileServer.value) return
                  const success = await setCache('fileServerHost', [
                    fileServer.value
                  ])
                  if (success) {
                    data.value = [fileServer.value]
                    msg('mouse', '保存成功')
                  }
                }}
              >
                保存
              </ElButton>
            </div>
          </div>
          <ElTable data={designList} border>
            <designCols />
          </ElTable>
        </div>
        <div class="mt-2">
          <div class="text-lg mb-1">文件列表</div>
          <ElTable data={files} border>
            <fileCols />
          </ElTable>
        </div>
      </QyDialog>
    )
  }

  function ERPRemark(row) {
    const remark = ref('')
    const { destroy } = createInstance(
      <QyDialog
        title="更新备注"
        width="550px"
        onCancel={() => destroy()}
        onConfirm={confirmUpdate}
      >
        <ElInput v-model={remark.value} type="textarea" rows={8}></ElInput>
      </QyDialog>
    )

    async function confirmUpdate() {
      const [err, res] = await to(
        ProduceAPI.updateFlowToErp([
          {
            produceFlowNo: row.flowProduceNo,
            flowRemark: remark.value
          }
        ])
      )
      if (!err) {
        ElMessage.success('更新成功')
        destroy()
      }
    }
  }

  function editAddress(row) {
    const remark = ref('')
    for (const key in form) {
      form[key] = row[key]
    }
    const rules = reactive({
      flowRecvName: [
        {
          required: true,
          message: '缺少名称',
          trigger: 'blur'
        }
      ],
      flowRecvPhone: [
        {
          required: true,
          message: '缺少手机号或手机格式错误',
          trigger: 'blur',
          pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/
        }
      ],
      flowRecvAddress: [
        {
          required: true,
          message: '缺少所在地区',
          trigger: 'blur'
        }
      ],
      flowRecvArea: [
        {
          required: true,
          message: '缺少详细地址',
          trigger: 'blur'
        }
      ]
    })
    const formRef = ref(null)
    const { destroy } = createInstance(
      <QyDialog
        title="编辑地址"
        width="750px"
        onCancel={() => destroy()}
        onConfirm={confirmUpdate}
      >
        <h2>旧地址</h2>
        <ElForm labelWidth={'100'} rules={rules} ref={formRef} model={form}>
          <ElFormItem label="收件人">
            <ElInput v-model={row.flowRecvName} disabled></ElInput>
          </ElFormItem>
          <ElFormItem label="收件人电话">
            <ElInput v-model={row.flowRecvPhone} disabled></ElInput>
          </ElFormItem>
          <ElFormItem label="地址">
            <ElInput
              v-model={row.flowRecvAddress}
              type="textarea"
              rows={3}
              disabled
            ></ElInput>
          </ElFormItem>
          <ElFormItem label="详细地址">
            <ElInput
              v-model={row.flowRecvArea}
              type="textarea"
              rows={3}
              disabled
            ></ElInput>
          </ElFormItem>
          <div class="flex justify-between">
            <h2>新地址</h2>
            <ElButton
              class="col-span-3 w-3/12 ml-auto mb-2"
              type="warning"
              onClick={() => {
                console.log(23)
                smartParse()
              }}
            >
              智能识别地址
            </ElButton>
          </div>

          <ElFormItem label="收件人" prop="flowRecvName">
            <ElInput v-model={form.flowRecvName}></ElInput>
          </ElFormItem>
          <ElFormItem label="收件人电话" prop="flowRecvPhone">
            <ElInput v-model={form.flowRecvPhone}></ElInput>
          </ElFormItem>
          <ElFormItem label="地址" prop="flowRecvAddress">
            <ElInput
              v-model={form.flowRecvAddress}
              type="textarea"
              rows={3}
            ></ElInput>
          </ElFormItem>
          <ElFormItem label="详细地址" prop="flowRecvArea">
            <ElInput
              v-model={form.flowRecvArea}
              type="textarea"
              rows={3}
            ></ElInput>
          </ElFormItem>
        </ElForm>
      </QyDialog>
    )

    async function confirmUpdate() {
      const valid = await formRef.value.validate()

      if (!valid) return false
      const [err, res] = await to(
        ProduceAPI.updateFlowOrder({
          flowProduceNo: row.flowProduceNo,
          flowRecvArea: form.flowRecvArea,
          flowRecvAddress: form.flowRecvAddress,
          flowRecvPhone: form.flowRecvPhone,
          flowRecvName: form.flowRecvName,
          updateOrderRecord: {
            flowRecvName: {
              name: '收件人',
              oldValue: row.flowRecvName,
              newValue: form.flowRecvName
            },
            flowRecvPhone: {
              name: '收件人电话',
              oldValue: row.flowRecvPhone,
              newValue: form.flowRecvPhone
            },
            flowRecvAddress: {
              name: '省市区',
              oldValue: row.flowRecvAddress,
              newValue: form.flowRecvAddress
            },
            flowRecvArea: {
              name: '详细地址',
              oldValue: row.flowRecvArea,
              newValue: form.flowRecvArea
            }
          }
        })
      )
      if (!err) {
        ElMessage.success('更新成功')
        handleQuery()
        destroy()
      }
    }
  }

  function editTime(row) {
    const remark = ref('')
    for (const key in form) {
      form[key] = row[key]
    }
    const formRef = ref(null)
    const { destroy } = createInstance(
      <QyDialog
        title="编辑交期"
        width="750px"
        onCancel={() => destroy()}
        onConfirm={confirmUpdate}
      >
        <h2>旧计划完成时间</h2>
        <ElForm labelWidth={'100'} ref={formRef} model={form}>
          <ElFormItem label="货品名称">
            <ElInput
              v-model={row.productMain.flowProductName}
              disabled
            ></ElInput>
          </ElFormItem>
          <ElFormItem label="收件人">
            <ElInput v-model={row.flowRecvName} disabled></ElInput>
          </ElFormItem>
          <ElFormItem label="计划完成时间">
            <ElDatePicker
              v-model={row.orderPlanCompleteTime}
              type="datetime"
              disabled
            ></ElDatePicker>
          </ElFormItem>
          <div class="flex justify-between">
            <h2>新计划完成时间</h2>
          </div>
          <ElFormItem label="计划完成时间" prop="orderPlanCompleteTime">
            <ElDatePicker
              v-model={form.orderPlanCompleteTime}
              type="datetime"
            ></ElDatePicker>
          </ElFormItem>
        </ElForm>
      </QyDialog>
    )

    async function confirmUpdate() {
      const [err, res] = await to(
        ProduceAPI.updateFlowOrder({
          flowProduceNo: row.flowProduceNo,
          orderPlanCompleteTime: form.orderPlanCompleteTime
        })
      )
      if (!err) {
        ElMessage.success('修改成功')
        handleQuery()
        destroy()
      }
    }
  }

  function smartParse() {
    const address = ref('')
    const btnLoading = ref(false)
    const { destroy } = createInstance(
      <QyDialog
        width={600}
        modelValue={true}
        confirmProps={computed(() => ({
          loading: btnLoading.value
        }))}
        show-fullscreen={false}
        title="地址智能识别"
        onCancel={() => destroy()}
        onConfirm={async () => {
          btnLoading.value = true
          await handleConfirm()
          btnLoading.value = false
        }}
      >
        <div class="rounded bg-gray-100 text-gray-400 text-xs px-4 py-3 text-center">
          地址、姓名、电话、邮编用空格分开
        </div>
        <ElInput
          class="mt-2"
          type="textarea"
          rows={6}
          v-model={address.value}
        ></ElInput>
      </QyDialog>
    )

    async function handleConfirm() {
      const [
        err,
        {
          data: { express_extract: val }
        }
      ] = await to(addressParse(address.value))
      if (err) {
        return ElMessage.error('地址解析错误')
      }
      form.flowRecvAddress = `${val.prov ?? ''}${val.city ?? ''}${
        val.district ?? ''
      }${val.town ?? ''}`
      form.flowRecvArea = `${val.addr_info ?? ''}`
      form.flowRecvName = `${val.per ?? ''}`
      form.flowRecvPhone = `${val.tel ?? ''}`
      destroy()
    }
  }

  return [
    // {
    //   label: '编辑大单',
    //   function: ({ row }) => {
    //     edit(row)
    //   }
    // },
    {
      label: '驳回大单',
      permission: ['production:produce:cancelProduct'],
      function: ({ row }, { setLoading }) => {
        return cancelProduct(row)
      }
    },
    {
      label: '生产备注',
      permission: ['production:produce:ProduceRemark'],
      function({ row }) {
        ProduceRemark(row)
      }
    },
    {
      label: 'ERP备注',
      permission: ['production:produce:ERPRemark'],
      function({ row }) {
        ERPRemark(row)
      }
    },
    {
      label: '查找PDF',
      permission: ['production:produce:findPDF'],
      function: async ({ row }, { setLoading }) => {
        setLoading(true)
        const [err, res] = await to(
          TypesettingNewAPI.getTFileByOrder({
            orderNo: row.systemOrderNo
          })
        )
        if (!err) {
          findPDF(res.data, row.designList)
        }

        setLoading(false)
      }
    },
    {
      label: '编辑地址',
      permission: ['production:produce:editAddress'],
      function({ row }) {
        // editAddress(row)
        orderAddress(router, row)
      }
    },
    {
      label: '修改交期',
      permission: ['production:produce:editTime'],
      function({ row }) {
        editTime(row)
      }
    },
    {
      label: '拆分',
      permission: ['production:produce:chaifen'],
      function({ row }) {
        if (/^\[拆-(\d+)\](.*)/.test(row.productMain.flowProductName)) {
          ElMessage.error('该订单已拆分')
          return
        }
        chaifen(row)
      }
    },
    {
      label: '拉取文件',
      permission: ['production:produce:copyErpFile'],
     async function({ row }) {
       const [err,res]=await to(ProduceAPI.copyErpFile({produceFlowNo:row.flowProduceNo}))
       if(!err){
        ElMessage.success('拉取成功')
        handleQuery()
       }
      }
    }
  ]
}
