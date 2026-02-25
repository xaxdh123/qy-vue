<template>
  <div>
    <div>
      <div class="flex justify-between items-center">
        <h2>拼版信息</h2>
        <div class="mx-auto w-10/12 flex">
          <el-input v-model="file.fileName" class="w-full"></el-input>
          <el-button
            type="primary"
            plain
            class="ml-2 w-[200px]"
            @click="copySelection"
            >复制</el-button
          >
          <el-button
            type="primary"
            plain
            class="ml-2 w-[200px]"
            @click="exportSelection"
            v-if="route.name === 'BgjFlows'"
            >导入</el-button
          >
        </div>
      </div>
      <div
        class="flex items-center mb-2"
        v-if="allFiles.filter((i) => i.fileName !== file.fileName).length"
      >
        <span> 复用大版 </span>
        <div class="ml-2">
          <el-button
            class="mb-1"
            size="small"
            v-for="f in allFiles.filter((i) => i.fileName !== file.fileName)"
            @click="reuseTypeset(f)"
          >
            {{ f.fileName }}
          </el-button>
        </div>
      </div>
      <el-radio-group
        v-model="selectGroup"
        class="w-full !block"
        @change="handleSelectGroupChange"
      >
        <div
          class="grid gap-2"
          :class="[
            widgetsGroup.length < 3
              ? 'grid-cols-1'
              : widgetsGroup.length < 7
                ? 'grid-cols-2'
                : 'grid-cols-3'
          ]"
        >
          <div
            class="bg-gray-50 rounded border border-solid border-gray-200 px-2 py-2"
            :class="[selectGroup === group.materialName && 'bg-blue-50']"
            v-for="group in widgetsGroup"
            :key="group.materialName"
          >
            <div class="text-center w-full">
              <el-radio
                size="large"
                :label="group.materialName"
                class="w-full justify-center"
              >
                <span class="!text-lg">
                  {{ group.materialName }}
                </span>
              </el-radio>
            </div>

            <el-table
              v-loading="loading"
              @selection-change="(val) => handleSelectChange(group, val)"
              border
              class="infoTable"
              :data="group.list"
              :key="group.list"
              max-height="500"
              row-key="widget.flowProductId"
              :ref="(el) => (group.ref = el)"
            >
              <cols />
            </el-table>
          </div>
        </div>
      </el-radio-group>
    </div>
    <div class="mt-4">
      <el-form label-width="110" ref="formRef" v-bind="getFormProps()">
        <div class="grid grid-cols-2 items-start mx-32">
          <form-item prop="typesetNo" />
          <div class="row-span-4">
            <el-form-item label="上传PDF：">
              <div class="flex">
                <el-checkbox
                  v-model="rectcos"
                  label="使用矩形pdf文件"
                  size="large"
                ></el-checkbox>
                <MaterialRemark
                  class="ml-2"
                  :rows="1"
                  size="small"
                  :defaultImage="modelForm.timg"
                  @change="tImgChange"
                />
              </div>
              <label
                v-if="rectcos"
                :ref="(el) => (dropzoneRef = el)"
                for="doc"
                class="bg-green-50 border-green-300 font-bold flex items-center w-full justify-center sm:w-full py-4 gap-3 rounded-md border border-dashed cursor-pointer"
              >
                <div
                  class="flex justify-between px-20 items-center w-full h-[120px]"
                >
                  rect.png
                </div>
              </label>

              <label
                v-else
                :ref="(el) => (dropzoneRef = el)"
                for="doc"
                class="font-bold flex items-center w-full justify-center sm:w-full py-4 gap-3 rounded-md border border-dashed cursor-pointer"
                :class="
                  selectFiles
                    ? 'bg-green-50 border-green-300'
                    : 'bg-gray-50 border-gray-300'
                "
              >
                <div class="flex justify-center items-center w-full h-[120px]">
                  <div class="text-base text-gray-600 truncate">
                    {{ selectFiles ? selectFiles.name : '点击选择文件' }}
                  </div>
                  <div v-if="!selectFiles" class="flex items-center ml-4">
                    <el-icon :size="32"><Files /></el-icon>
                  </div>
                </div>

                <input
                  @click="handleUploadInput"
                  ref="fileInput"
                  type="file"
                  id="doc"
                  name="doc"
                  hidden
                  @change="handleSelectFile"
                />
              </label>
            </el-form-item>
          </div>
          <form-item prop="materialId" />
          <el-form-item
            label="尺寸[长X宽]"
            prop="LW"
            class="flex w-full justify-between"
            :rules="rulesLW"
          >
            <div class="flex w-full justify-between">
              <div class="flex items-center space-x-1" style="width: 280px">
                <el-input
                  :key="Paste"
                  v-model="modelForm.length"
                  v-number-input="{ allowDecimal: true }"
                  @blur="changeRemark"
                  @paste="
                    (e) => {
                      handplePaste(e)
                      Paste = !Paste
                      changeRemark()
                    }
                  "
                ></el-input>
                <span>x</span>
                <el-input
                  v-model="modelForm.width"
                  v-number-input="{ allowDecimal: true }"
                  @blur="changeRemark"
                ></el-input>
              </div>
              <div>
                <el-segmented
                  v-model="radioData"
                  :options="radioOption"
                  @change="changeRemark"
                >
                  <template #default="{ item }">
                    <div class="flex">
                      <div class="max-w-[75px] truncate">
                        {{ item.angle + ':' + item.label }}
                      </div>
                    </div>
                  </template>
                </el-segmented>
              </div>
            </div>
          </el-form-item>
          <form-item prop="supply" />
          <div
            class="w-full col-span-2 h-[1px] bg-gray-200 mb-8 mt-4 mx-20"
          ></div>

          <form-item prop="craft" />
          <form-item prop="machineType" />
          <form-item prop="waste" />
          <form-item prop="total" />
          <form-item prop="remark" />
          <form-item prop="warehouseInfo" />
        </div>
      </el-form>
      <div>
        <div>
          <div class="flex justify-between">
            <h2>历史大版信息</h2>
          </div>
          <div>
            <el-table
              ref="typesettingNewFileListTableRef"
              border
              :data="historyTypeset"
            >
              <historyTypesetCols />
            </el-table>
          </div>
        </div>
      </div>
    </div>
    <!-- 材料属性弹窗，标准Vue模板语法 -->
    <qyDialog
      v-if="materialEditDialog"
      :title="materialEditTitle"
      width="520px"
      @cancel="materialEditDialog = false"
      @confirm="handleMaterialEditConfirm"
    >
      <div v-loading="materialEditLoading">
        <el-form>
          <el-form-item label="材料属性">
            <el-select
              v-model="materialEditSelected"
              placeholder="请选择材料属性"
              style="width: 100%"
            >
              <el-option
                v-for="attr in materialEditList"
                :key="attr.value"
                :label="attr.label"
                :value="attr.value"
              />
            </el-select>
          </el-form-item>
        </el-form>
      </div>
    </qyDialog>
  </div>
</template>
<script setup lang="jsx">
import { vNumberInput } from '@qiyin/directives/number-input'
import {
  useBottomBar,
  useCol,
  useCreateInstance,
  useFormItem,
  useRefresh
} from '@qiyin/hooks'
import {
  ElForm,
  ElTable,
  ElMessage,
  ElButton,
  ElTooltip,
  ElInputNumber,
  ElPopover,
  ElInput,
  ElFormItem
} from 'element-plus'
import { computed, isRef, nextTick, onMounted, reactive, ref, watch } from 'vue'
import SelectWidget from '@/views/index/selectOrder'
import { cloneDeep } from 'lodash-es'
import qyDialog from '@qiyin/components/qyDialog'
import { KEY_TYPE_ENUM } from '@qiyin/enum'
import { groupBy, uniq } from 'lodash-es'
import COS from 'cos-js-sdk-v5'
import useAppStore from '@/store/modules/app'
import useFileStore from '@/store/modules/file'
import to from 'await-to-js'
import {
  TypesettingNewAPI,
  MainAPI,
  OutgoAPI,
  ProduceAPI,
  RequestAPI
} from '@/api/__generated__'
import { useConfig } from '@/hooks'
import { useClipboard } from '@vueuse/core'
import content from '@/views/task/detail/content'
import append from '@/views/outgoMerchant/merchant/append/index.vue'
import { Close } from '@element-plus/icons-vue'
import MaterialRemark from '@qiyin/components/remarkImage/index.vue'
import { useRoute } from 'vue-router'
import { request } from '@qiyin/utils'
const { copy } = useClipboard()
const props = defineProps({
  file: {
    type: Object,
    default: null
  },

  allFiles: {
    type: Array,
    default: () => []
  },
  mapping: Object,
  widgets: Array,
  orders: Array,
  index: Number,
  fileHandler: [Object, null],
  fileNameArr: [],
  imgSrc: ''
})
const rectcos = ref(false)
const Paste = ref(false)
const radioData = ref(0)
const isQt = ref(false)
const radioOption = ref([
  { angle: '排版方向', label: '无', value: 0 },
  { angle: '横', label: '-', value: 1 },
  { angle: '竖', label: '-', value: 2 }
])
const supplyList = ref([])
const loading = ref(false)
const Refresh = useRefresh()
const dropzoneRef = ref()
const typesettingNewFileList = ref([])
const widgets = ref([])

const historyTypeset = ref([])
const widgetsTableRef = ref(null)
const typesettingNewFileListTableRef = ref(null)
const formRef = ref(null)
const crafts = ref([])
const isLocal = ref(false)
const widgetsGroup = ref([])
const selectGroup = ref()
const selectFiles = ref()
const bgjSelectFiles = ref('')
const selected = ref(false)
const fileInput = ref()

const isSupported = !!window.showOpenFilePicker
// 新增：材料属性弹窗逻辑
const materialEditDialog = ref(false)
const materialEditList = ref([])
const materialEditLoading = ref(false)
const materialEditTitle = ref('材料属性')
const materialEditSelected = ref()
const currentMaterialRow = ref(null) // 保存当前编辑的行数据

const { mapping, configs, getConfig } = useConfig(10)
const emit = defineEmits(['set-typeset-name', 'changeWidget', 'select-file'])

const route = useRoute()
const createInstance = useCreateInstance()

const emailForm = reactive({
  email: '',
  emailcontent: '',
  send: false,
  emaiAddress: ''
})

defineExpose({
  getWidgets() {
    const currentGroup = widgetsGroup.value.find(
      (i) => i.materialName === selectGroup.value
    )
    if (!currentGroup || !currentGroup.ref) return []
    return currentGroup.ref.getSelectionRows() || []
  },
  getFile() {
    return selectFiles.value
  },
  clearFiles() {
    selectFiles.value = null
  },
  getEmail() {
    return emailForm
  },
  getRectcos() {
    return rectcos.value
  },
  valid() {
    return formRef.value.validate()
  }
})

watch(
  () => props.widgets,
  () => {
    widgets.value = cloneDeep(props.widgets)
  },
  { immediate: true }
)

onMounted(() => {
  init()

  bindDropEvent()
  if (route.name === 'BgjFlows') {
    return
  }
  generateTypesetNo()
})

async function generateTypesetNo() {
  const [err, res] = await to(TypesettingNewAPI.creatTypesettingNo())
  if (!err) {
    modelForm.typesetNo = res.data
  }
}

function reuseTypeset(file) {
  for (let i in file.form) {
    if (!['typesetNo', 'materialId'].includes(i)) {
      modelForm[i] = file.form[i]
    }
  }
  modelForm.fileBody = file.fileBody
}

function bindDropEvent(cb) {
  dropzoneRef.value.addEventListener('dragover', function (event) {
    event.preventDefault() // 阻止默认行为
    event.dataTransfer.dropEffect = 'copy' // 设置可视效果
  })

  dropzoneRef.value.addEventListener('drop', (e) => {
    e.stopPropagation()
    e.preventDefault()

    const files = event.dataTransfer.files
    console.log(files, 'bindDropEvent')
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      selectFiles.value = file
    }
  })
}

const { cols } = useCol([
  {
    type: 'selection'
  },
  {
    label: '大单号',
    prop: 'widget.produceFlowNo',
    width: 60,
    showOverflowTooltip: false,
    render(h, { row }) {
      return (
        <span class={'text-xs w-[60px] text-center'}>
          {row.widget.produceFlowNo}
        </span>
      )
    }
  },
  {
    label: '设计图',
    width: 60,
    type: 'image',
    showOverflowTooltip: false,
    image: {
      formatter(data) {
        return data.map((i) => i.designImage)
      },
      size: 48,
      compressor: {
        w: 48,
        h: 48
      },
      watermark: ({ row }) => {
        return {
          content: row.widget.flow.systemOrderNo,
          font: {
            textBaseline: 'top',
            fontFamily: 'emoji'
          }
        }
      }
    },
    prop: 'widget.flow.designList'
  },
  {
    label: '部件名称',
    prop: 'widget.flowProductName',
    render(h, { row }) {
      return (
        <div>
          <div
            class={
              'max-w-[240px] text-xs text-ellipsis whitespace-nowrap overflow-hidden'
            }
          >
            {row.widget.flow.productMain.flowProductName}
          </div>
          <ElTooltip placement="top-start" effect="light" trigger="hover">
            {{
              content() {
                const showEdit = true // 业务判断条件后续补充
                if (row.widget.productType == 'GC-FP-TY-ADD') {
                  return (
                    <div>
                      <ElButton
                        type="danger"
                        onClick={() => {
                          deleteWidget(row)
                        }}
                      >
                        删除
                      </ElButton>
                      <ElButton
                        type="primary"
                        onClick={() => {
                          modifyWidget(row)
                        }}
                      >
                        改名
                      </ElButton>
                    </div>
                  )
                } else {
                  return (
                    <div>
                      <ElButton
                        type="primary"
                        plain
                        onClick={() => {
                          splitWidget(row)
                        }}
                      >
                        拆分
                      </ElButton>
                      <ElButton
                        type="primary"
                        plain
                        onClick={() => {
                          showMaterialEdit(row)
                        }}
                        v-show={showEdit}
                      >
                        修改
                      </ElButton>
                      <ElButton
                        type="primary"
                        plain
                        onClick={() => {
                          modifyWidget(row)
                        }}
                      >
                        改名
                      </ElButton>
                    </div>
                  )
                }
              },
              default() {
                return (
                  <div
                    class={
                      'max-w-[240px] text-center text-blue-600 font-bold cursor-pointer '
                    }
                  >
                    {row.widget.flowProductName}
                  </div>
                )
              }
            }}
          </ElTooltip>
        </div>
      )
    }
  },
  {
    label: '数量',
    prop: 'widget.produceFlowNo',
    width: 50,
    showOverflowTooltip: false,
    render(h, { row }) {
      return (
        <span class={'text-xs'}>
          {row.widget.planCount === -1
            ? row.widget.flow.productMain.productRealNum
            : row.widget.planCount}
        </span>
      )
    }
  },
  {
    label: '拼数',
    prop: 'widget.widgetCountEachTypesetting',
    width: 120,
    // type: 'edit-input',
    render(h, { row }) {
      return (
        <ElInputNumber
          size="small"
          class={'w-[100px]'}
          modelValue={row.widget.widgetCountEachTypesetting}
          onUpdate:modelValue={(val) => {
            row.widget.widgetCountEachTypesetting = val
          }}
          controls-position="right"
        />
      )
    }
  }
])

const { cols: designCols } = useCol(
  [
    {
      type: 'selection'
    },
    {
      label: '原始文件名',
      prop: 'fileName'
    },
    {
      label: '原始路径',
      prop: 'fileSrcPath'
    },
    {
      label: '文件路径',
      prop: 'filePath'
    },
    {
      label: '预览文件',
      prop: 'filePdfPath',
      type: 'menu-horizontal',
      width: 80,
      menus: [
        {
          label: '预览',
          function: async ({ row }, { setLoading }) => {
            const { destroy } = createInstance(
              <qyDialog
                title="预览文件"
                onCancel={() => destroy()}
                onOpened={() => {
                  const pdfElement = document.createElement('iframe')
                  pdfElement.setAttribute(
                    'src',
                    `${import.meta.env.VITE_APP_URL}/production-api/produce/downloadPDF/${row.originalFileId}/${row.originalFileId}.pdf`
                  )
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
        }
      ]
    },
    {
      label: '文件内容关键词',
      prop: 'fileContentKeyword'
    },
    {
      label: '文件颜色',
      prop: 'fileColor',
      render(h, { row }) {
        return (
          <div class="flex">
            {row.fileColor?.split(',').map((color) => {
              return (
                <ElTooltip content={color} placement="top">
                  <div
                    style={`background-color: ${color}`}
                    class="w-3 h-3 mr-1"
                  ></div>
                </ElTooltip>
              )
            })}
          </div>
        )
      },
      showOverflowTooltip: false
    },
    {
      label: '文件尺寸',
      prop: 'fileSize',
      formatter(r, c, v) {
        return (v / 1024 / 1024).toFixed(2) + 'MB'
      }
    },
    {
      label: '长',
      prop: 'fileLength',
      width: 75
    },
    {
      label: '宽',
      prop: 'fileWidth',
      width: 75
    },
    {
      label: '设计文件',
      prop: 'designInfo'
    },
    {
      label: '文件图片',
      prop: 'thumbBase64',
      type: 'image'
    }
  ],
  {
    showOverflowTooltip: true
  }
)

const { cols: historyTypesetCols } = useCol([
  {
    label: '名称',
    prop: 'typesettingWidgetName'
  },
  {
    label: '单板数量',
    prop: 'widgetCountEachTypesetting'
  },
  {
    label: '大单No',
    prop: 'flowTypesettingNo'
  },
  {
    label: '尺寸',
    prop: 'widgetSizeInfo'
  }
])

const { modelForm, formItem, getFormProps, formItems, reset } = useFormItem(
  computed(() => {
    return [
      {
        label: '大版号',
        key: 'typesetNo',
        type: 'string',
        props: {
          readonly: isLocal.value
        },
        rules: {
          required: true,
          message: '请输入大版号',
          trigger: 'change'
        },
        render(h, { Component }) {
          return (
            <div class="relative flex w-full">
              <Component class="w-full mr-1" />
              <ElButton
                type="primary"
                plain
                class=""
                onClick={() => generateTypesetNo()}
              >
                自动生成
              </ElButton>
            </div>
          )
        }
      },
      {
        label: '工艺',
        key: 'craft',
        type: 'select',
        props: {
          readonly: isLocal.value,
          multiple: true
        },
        options: [
          '印刷',
          '烫金',
          '凹凸',
          '刀',
          '菲林',
          '压纹',
          '电雕',
          '其他'
        ].map((i) => {
          return {
            label: i + '版',
            value: i + '版'
          }
        }),
        rules: {
          required: true,
          message: '请选择工艺',
          trigger: 'change'
        }
      },
      {
        label: '纸张类型',
        key: 'machineType',
        type: 'select',
        props: {
          readonly: isLocal.value
        },
        options: computed(() => {
          return configs.value.map((i) => {
            return {
              label: i.globalValue,
              value: i.globalKey
            }
          })
        })
      },
      {
        label: '原材料',
        key: 'materialId',
        type: 'select',
        props: {
          readonly: isLocal.value
        },
        rules: {
          required: true,
          message: '请选择原材料',
          trigger: 'change'
        },
        options: computed(() => {
          return widgetsGroup.value.map((i) => {
            return {
              label: i.materialName,
              value: i.materialName
            }
          })
        }),
        render(h, { modelForm, Component }) {
          return (
            <Component
              onChange={() => {
                selectGroup.value = modelForm.materialId
                handleSelectGroupChange()
              }}
            />
          )
        }
      },
      {
        label: '尺寸[长]',
        key: 'length',
        type: 'string',
        props: {
          readonly: isLocal.value
        },
        rules: {
          required: true,
          message: '请输入尺寸[长]',
          trigger: 'change'
        }
      },
      {
        label: '尺寸[宽]',
        key: 'width',
        type: 'string',
        props: {
          readonly: isLocal.value
        },
        rules: {
          required: true,
          message: '请输入尺寸[宽]',
          trigger: 'change'
        }
      },
      {
        label: '订单数量',
        key: 'count',
        type: 'string',
        props: {
          readonly: isLocal.value
        }
      },
      {
        label: '预估耗损',
        key: 'waste',
        type: 'string',
        props: {
          readonly: isLocal.value
        }
      },
      {
        label: '大版数量',
        key: 'total',
        type: 'string',
        props: {
          readonly: isLocal.value
        }
      },
      {
        label: '外发商',
        key: 'supply',
        type: 'select',
        options: computed(() => {
          return supplyList.value.map((i) => ({
            label: i.outgoMerchantName,
            value: i.outgoMerchantName
          }))
        }),
        props: {
          readonly: isLocal.value,
          clearable: true
        },
        render(h, { Component }) {
          return (
            <div class="flex justify-between w-full">
              <div class="flex" style="width:280px;">
                <Component onChange={changeRemark}></Component>
                <ElButton type="primary" text onClick={() => appendMerchant()}>
                  新增
                </ElButton>
              </div>
              <div>
                <span>
                  {emailForm.send
                    ? `已附带邮件：${emailForm.emailcontent.length}字 `
                    : ''}
                </span>

                {emailForm.send ? (
                  <ElButton
                    type="primary"
                    onClick={() => {
                      emailForm.send = false
                      emailForm.emailcontent = ''
                    }}
                  >
                    取消发送
                  </ElButton>
                ) : (
                  <ElButton type="primary" onClick={() => appendEmail()}>
                    解密并提醒
                  </ElButton>
                )}
              </div>
            </div>
          )
        }
      },
      {
        label: '备注',
        key: 'remark',
        type: 'string',
        props: {
          type: 'textarea',
          rows: 5,
          readonly: isLocal.value
        },
        render(h, { Component }) {
          return <Component onBlur={changeRemarkAuto}></Component>
        }
      },
      {
        label: '仓储信息',
        key: 'warehouseInfo',
        type: 'string',
        props: {
          type: 'textarea',
          rows: 5,
          readonly: isLocal.value
        }
      },
      {
        label: '生产数量',
        key: 'planCount',
        type: 'string',
        props: {
          readonly: isLocal.value
        }
      }
    ]
  }),
  {
    form: {
      fileBody: null,
      timg: null
    }
  }
)

const rulesLW = reactive([
  {
    asyncValidator: (rule, value) => {
      return new Promise((resolve, reject) => {
        if (!modelForm.length || !modelForm.width) {
          reject('请输入尺寸[长 X 宽]')
        } else {
          resolve()
        }
      })
    },
    required: true,
    message: '请输入尺寸',
    trigger: 'blur'
  }
])

function tImgChange(data) {
  console.log(data, 333)
  // 提取图片 url 辅助函数，传入类似'[url:xxx]'格式，返回 url 字符串
  function extractImageUrl(str) {
    const match = str.match(/\[url:(.*?)\]/)
    return match ? match[1] : ''
  }

  modelForm.timg =extractImageUrl(data)
  emit('setImg', data)
}

function handplePaste(e) {
  const val = e.clipboardData.getData('text').toUpperCase()

  if (val.indexOf('X') != -1) {
    modelForm.length = val.split('X')[0]
    modelForm.width = val.split('X')[1]
  } else {
    modelForm.length = val
  }
}

function appendMerchant() {
  const { destroy } = createInstance(
    <qyDialog
      title="添加外发商"
      width="1200px"
      onCancel={() => destroy()}
      layout={[]}
    >
      <append
        merchantType="0"
        onSuccess={(data) => {
          supplyList.value.push({
            outgoMerchantName: data.outgoMerchantName
          })
          destroy()
        }}
      ></append>
    </qyDialog>
  )
}

function appendEmail() {
  if (!modelForm.supply) {
    return ElMessage.warning('请选择外发商')
  }

  if (emailForm.emailcontent === '') {
    const group = widgetsGroup.value.find(
      (group) => group.materialName === selectGroup.value
    )
    const name = `大版号:${modelForm.typesetNo},\n材质:${modelForm.materialId ?? '-'},\n尺寸:${modelForm.length ?? '-'}x${modelForm.width ?? '-'},\n数量:${modelForm.total ?? '-'},\n大单合拼:${
      group
        ? uniq(group.list.map((i) => i.widget.flowProductName)) + '合拼'
        : ''
    },\n工艺:${modelForm.craft ? modelForm.craft : ''},\n备注:${modelForm.remark ?? '-'}`

    emailForm.emailcontent = name
  }
  emailForm.email = modelForm.supply
  emailForm.emaiAddress = supplyList.value.find(
    (val) => val.outgoMerchantName === emailForm.email
  ).merchantContactAreaCode
  const refFrom = ref()

  const { destroy } = createInstance(
    <qyDialog
      title="发送邮件"
      width="560px"
      onCancel={() => destroy()}
      onConfirm={async () => {
        const valid = await refFrom.value.validate()
        if (valid) {
          emailForm.send = true
          ElMessage.success('保存成功')
          destroy()
        }
      }}
    >
      <ElForm ref={refFrom} model={emailForm} labelWidth={'80'}>
        <ElFormItem label="邮箱">
          <ElInput
            modelValue={emailForm.emaiAddress}
            onUpdate:modelValue={(val) => {
              emailForm.emaiAddress = val
            }}
            disabled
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
              disabled
            >
              {supplyList.value.map((i) => (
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

function copySelection() {
  const group = widgetsGroup.value.find(
    (group) => group.materialName === selectGroup.value
  )
  const name = `${formatValue(modelForm.typesetNo, '')}${formatValue(modelForm.materialId)}${formatValue(modelForm.length)}${formatValue(modelForm.width, 'x')}${
    group
      ? formatValue(uniq(group.list.map((i) => i.widget.flowProductName))) +
        '合拼'
      : ''
  }${formatValue(modelForm.craft ? modelForm.craft : '')}${formatValue(modelForm.remark)}`
  copy(name)
  ElMessage.success('复制成功')
}

async function modifyWidget(data) {
  const modifyName = ref(data.widget.flowProductName)
  const refFrom = ref()
  const form = reactive({
    modifyName: data.widget.flowProductName
  })
  const { destroy } = createInstance(
    <qyDialog
      title="修改部件名称"
      width="520px"
      onCancel={() => destroy()}
      onConfirm={async () => {
        const valid = await refFrom.value.validate()
        if (valid) {
          const [err, res] = await to(
            MainAPI.updateProd({
              flowProductId: data.widget.flowProductId,
              flowProductName: form.modifyName
            })
          )
          if (!err) {
            ElMessage.success('修改成功')
            data.widget.flowProductName = form.modifyName
            destroy()
          }
        }
      }}
    >
      <ElForm class={'w-full'} ref={refFrom} model={form}>
        <ElFormItem label="原部件名称">
          <ElInput disabled modelValue={data.widget.flowProductName}></ElInput>
        </ElFormItem>
        <ElFormItem
          label="修改部件名称"
          rules={[
            {
              required: true,
              message: '请输入部件名称',
              trigger: 'blur'
            }
          ]}
          prop="modifyName"
        >
          <ElInput
            modelValue={form.modifyName}
            onUpdate:modelValue={(data) => {
              form.modifyName = data
            }}
          ></ElInput>
        </ElFormItem>
      </ElForm>
    </qyDialog>
  )
}

async function deleteWidget(data) {
  const currentGroup = widgetsGroup.value.find(
    (i) => i.materialName === selectGroup.value
  )
  selectedData.value = !currentGroup ? [] : currentGroup.ref.getSelectionRows()

  const [err, res] = await to(MainAPI.delSemiFinishedProd(data.widget))
  if (!err) {
    ElMessage.success('删除成功')
    loading.value = true
    let err1
    let res1
    if (props.fileNameArr.length == 0) {
      ;[err1, res1] = await to(MainAPI.getProductAttr(props.orders))
      if (err1) {
        loading.value = false
        throw new Error('获取货品详情错误')
      }
    } else {
      ;[err1, res1] = await to(
        TypesettingNewAPI.getProductByDesignFileName({
          designFileName: props.fileNameArr
        })
      )
      if (err1) {
        loading.value = false
        throw new Error('获取货品详情错误')
      }
    }
    const rootWidgets = res1.data
    //   获取大单详情
    const [err2, res2] = await to(
      ProduceAPI.getDetailsList(uniq(rootWidgets.map((i) => i.produceFlowNo)))
    )

    let data1 = rootWidgets.map((i) => ({
      ...i,
      widgetCountEachTypesetting: 1,
      flow: res2.data.find((i1) => i1.flowProduceNo == i.produceFlowNo)
    }))
    emit('changeWidget', data1)
    widgetsGroup.value = getWidgetsGroupByMaterial(data1)
    widgetsGroup.value.forEach((val) => {
      val.list.forEach((item) => {
        item.widget.widgetCountEachTypesetting = 1
      })
    })
    loading.value = false
  }

  nextTick(() => {
    // 先记录已选中的 再匹配表格里的数据 用表格里的数据来进行复选
    if (
      widgetsGroup.value.findIndex(
        (i) => i.materialName === selectGroup.value
      ) > -1
    ) {
      const cur = widgetsGroup.value.findIndex(
        (i) => i.materialName === selectGroup.value
      )
      selectedData.value.forEach((val) => {
        let data = widgetsGroup.value[cur].list.find(
          (item) => val.widget.flowProductId === item.widget.flowProductId
        )
        if (data) {
          widgetsGroup.value[cur].ref.toggleRowSelection(data, true)
        }
      })
    }
  })
}
const selectedData = ref([])

async function splitWidget(data) {
  const currentGroup = widgetsGroup.value.find(
    (i) => i.materialName === selectGroup.value
  )
  selectedData.value = !currentGroup ? [] : currentGroup.ref.getSelectionRows()

  const [err, res] = await to(MainAPI.addSemiFinishedProd(data.widget))
  if (!err) {
    ElMessage.success('拆分成功')
    loading.value = true
    let res1
    let err1
    if (props.fileNameArr.length == 0) {
      ;[err1, res1] = await to(MainAPI.getProductAttr(props.orders))
      if (err1) {
        loading.value = false
        throw new Error('获取货品详情错误')
      }
    } else {
      ;[err1, res1] = await to(
        TypesettingNewAPI.getProductByDesignFileName({
          designFileName: props.fileNameArr
        })
      )
      if (err1) {
        loading.value = false
        throw new Error('获取货品详情错误')
      }
    }

    const rootWidgets = res1.data
    //   获取大单详情
    const [err2, res2] = await to(
      ProduceAPI.getDetailsList(uniq(rootWidgets.map((i) => i.produceFlowNo)))
    )

    let data1 = rootWidgets.map((i) => ({
      ...i,
      widgetCountEachTypesetting: 1,
      flow: res2.data.find((i1) => i1.flowProduceNo == i.produceFlowNo)
    }))
    emit('changeWidget', data1)

    widgetsGroup.value = getWidgetsGroupByMaterial(data1)
    widgetsGroup.value.forEach((val) => {
      val.list.forEach((item) => {
        item.widget.widgetCountEachTypesetting = 1
      })
    })
    loading.value = false
  }

  nextTick(() => {
    // 先记录已选中的 再匹配表格里的数据 用表格里的数据来进行复选
    if (
      widgetsGroup.value.findIndex(
        (i) => i.materialName === selectGroup.value
      ) > -1
    ) {
      const cur = widgetsGroup.value.findIndex(
        (i) => i.materialName === selectGroup.value
      )
      selectedData.value.forEach((val) => {
        let data = widgetsGroup.value[cur].list.find(
          (item) => val.widget.flowProductId === item.widget.flowProductId
        )
        if (data) {
          widgetsGroup.value[cur].ref.toggleRowSelection(data, true)
        }
      })
    }
  })
}

// 新增：材料属性弹窗逻辑
async function showMaterialEdit(row) {
  currentMaterialRow.value = row // 保存当前编辑的行数据
  materialEditDialog.value = true
  materialEditLoading.value = true
  materialEditTitle.value = `${row.widget.flowProductName} 材料属性`
  // 收集所有部件的所有GC-FROM-MK材料属性，去重展示
  const allAttrs = (props.widgets || []).flatMap((item) =>
    (item.erpAttrsList || [])
      .filter((attr) => attr.flowProductAttrTypeFrom === 'GC-FROM-MK')
      .map((attr) => {
        let skuName = ''
        let spuCode = ''
        let selectedAttrValue = ''
        let original = null
        try {
          const val = JSON.parse(attr.flowProductSelectedAttrValue)
          if (Array.isArray(val) && val[0]) {
            skuName = val[0].material_sku_name
            spuCode = val[0].material_spu_code
            selectedAttrValue = attr.flowProductSelectedAttrValue
            // 检查 original 字段
            if (val[1] && val[1].original_material_sku_name) {
              original = {
                materialSkuName: val[1].original_material_sku_name,
                materialSpuCode: val[1].original_material_spu_code,
                originMaterialSkuCode: val[1].original_origin_material_sku_code,
                flowProductSelectedAttrValue: attr.flowProductSelectedAttrValue,
                isOriginal: true
              }
            }
          }
        } catch (e) {}
        return {
          ...attr,
          materialSkuName: skuName,
          materialSpuCode: spuCode,
          flowProductSelectedAttrValue: selectedAttrValue,
          original
        }
      })
  )
  // 用 materialSpuCode 去重
  const seen = new Set()
  let list = allAttrs.filter((attr) => {
    if (!attr.materialSpuCode) return false
    if (seen.has(attr.materialSpuCode)) return false
    seen.add(attr.materialSpuCode)
    return true
  })
  // 增加 original 字段可选项
  const originalOptions = allAttrs
    .map((attr) => attr.original)
    .filter(Boolean)
    .map((orig) => ({
      ...orig,
      value: '__original__' + orig.materialSpuCode,
      label: orig.materialSkuName + '（原始）'
    }))
  materialEditList.value = [
    ...list.map((attr) => ({
      ...attr,
      value: attr.materialSpuCode,
      label: attr.materialSkuName
    })),
    ...originalOptions
  ]
  materialEditLoading.value = false
}

// 1. 新增接口方法
async function updateMaterialAttrApi(params) {
  // 这里请根据实际API路径调整
  return await MainAPI.updateMaterialAttr(params)
}

// 2. 弹窗确定按钮事件
async function handleMaterialEditConfirm() {
  if (!materialEditSelected.value) {
    ElMessage.warning('请选择材料属性')
    return
  }
  let attr
  if (
    materialEditSelected.value.startsWith &&
    materialEditSelected.value.startsWith('__original__')
  ) {
    // 选择了 original 选项
    attr = materialEditList.value.find(
      (item) => item.value === materialEditSelected.value
    )
    // 构造新的 flowProductSelectedAttrValue，仅用 original 字段覆盖 material 字段
    const val = JSON.parse(attr.flowProductSelectedAttrValue)
    if (val[1]) {
      val[0].material_sku_name = val[1].original_material_sku_name
      val[0].material_spu_code = val[1].original_material_spu_code
      val[0].origin_material_sku_code = val[1].original_origin_material_sku_code
      // 其他字段如 remark 也可覆盖
      if (val[1].original_remark !== undefined) {
        val[0].remark = val[1].original_remark
      }
    }
    attr = {
      ...attr,
      flowProductSelectedAttrValue: JSON.stringify(val)
    }
  } else {
    attr = materialEditList.value.find(
      (item) => item.value === materialEditSelected.value
    )
  }
  if (!attr) {
    ElMessage.error('属性数据异常')
    return
  }
  // 找到当前部件下的材料属性ID
  const currentMaterialAttr = (
    currentMaterialRow.value.widget.erpAttrsList || []
  ).find((attr) => attr.flowProductAttrTypeFrom === 'GC-FROM-MK')
  const currentProductAttrId = currentMaterialAttr?.productAttrId
  // 组装参数
  const params = {
    flowProductId: currentMaterialRow.value.widget.flowProductId, // 当前部件ID
    productAttrId: currentProductAttrId, // 当前部件下的材料属性ID
    newMaterialAttrValue: attr.flowProductSelectedAttrValue // 新材料属性值
  }
  const [err, res] = await to(updateMaterialAttrApi(params))
  if (!err) {
    ElMessage.success('修改成功')
    materialEditDialog.value = false
    // 刷新数据回显
    loading.value = true
    let err1
    let res1
    if (props.fileNameArr.length == 0) {
      ;[err1, res1] = await to(MainAPI.getProductAttr(props.orders))
    } else {
      ;[err1, res1] = await to(
        TypesettingNewAPI.getProductByDesignFileName({
          designFileName: props.fileNameArr
        })
      )
    }

    if (!err1) {
      const rootWidgets = res1.data
      // 获取大单详情
      const [err2, res2] = await to(
        ProduceAPI.getDetailsList(uniq(rootWidgets.map((i) => i.produceFlowNo)))
      )
      let data1 = rootWidgets.map((i) => ({
        ...i,
        widgetCountEachTypesetting: 1,
        flow: res2.data.find((i1) => i1.flowProduceNo == i.produceFlowNo)
      }))
      emit('changeWidget', data1)
      widgetsGroup.value = getWidgetsGroupByMaterial(data1)
      widgetsGroup.value.forEach((val) => {
        val.list.forEach((item) => {
          item.widget.widgetCountEachTypesetting = 1
        })
      })
    }
    loading.value = false
  } else {
    ElMessage.error('修改失败: ' + (err.message || err))
  }
}

async function handleUploadInput(e) {
  if (isSupported) {
    e.preventDefault()
    const pickerOpts = {
      types: [
        {
          accept: {
            '*/*': []
          }
        }
      ],
      excludeAcceptAllOption: true,
      multiple: false
    }

    // 打开文件选择器
    const [fileHandle] = await window.showOpenFilePicker(pickerOpts)
    emit('create-file-handler', fileHandle)
    // 获取文件内容
    const fileData = await fileHandle.getFile()
    selectFiles.value = fileData
    console.log(fileData, 777777)
    emit('clearTypeSettingPath')
    if (route.name === 'BgjFlows') {
      setFormData(fileData.name)
    }

    return fileData
  }
}

function handleSelectFile(e, file) {
  console.log(e, file, 666666)
  selectFiles.value = e.target.files[0]
  props.file.file = e.target.files[0]
  emit('clearTypeSettingPath')
  if (route.name === 'BgjFlows') {
    setFormData(e.target.files[0].name)
  }
  emit('select-file', e.target.files[0])
}
const fileStore = useFileStore()

// fileStore.uploadTypesettingFiles()

function setForm(typesetDetail) {
  modelForm.typesetNo = typesetDetail?.typesetNo
  modelForm.craft = typesetDetail?.craft
  modelForm.count = typesetDetail?.count
  modelForm.materialId = typesetDetail?.materialId
  modelForm.machineType = typesetDetail?.machineType
  modelForm.length = typesetDetail?.length
  modelForm.width = typesetDetail?.width
  modelForm.waste = typesetDetail?.waste
  modelForm.total = typesetDetail?.total
  modelForm.supply = typesetDetail?.supply
  modelForm.remark = typesetDetail?.remark
  modelForm.warehouseInfo = typesetDetail?.warehouseInfo
  historyTypeset.value = typesetDetail.typesettingWidgetList
}
const remarkReg = new RegExp(
  /(【(卷筒宽幅:(横|竖)(\d+))?(\,)?(发(.*))?】)?(.*)/
)

function changeRemarkAuto() {
  const result = remarkReg.exec(modelForm.remark)
  if (result[3] == '横') {
    modelForm.length = result[4]
    radioData.value = 1
  } else if (result[3] == '竖') {
    modelForm.width = result[4]
    radioData.value = 2
  } else {
    radioData.value = 0
  }
  modelForm.supply = result[7]
}

function changeRemark() {
  radioOption.value[1]['label'] = modelForm.length ? modelForm.length : '-'
  radioOption.value[2]['label'] = modelForm.width ? modelForm.width : '-'
  const content = []
  if (radioData.value) {
    const t1 = radioData.value === 1 ? '横' : '竖'
    const t2 = radioData.value === 1 ? modelForm.length : modelForm.width
    content.push('卷筒宽幅:' + t1 + (t2 ?? 0))
  }
  if (modelForm.supply) content.push('发' + modelForm.supply)
  const result = remarkReg.exec(modelForm.remark ?? '')
  modelForm.remark =
    (content.length ? `【${content.join(',')}】` : '') + result[8]
}

function setFiles(files) {
  files.forEach((file) => {
    typesettingNewFileList.value.push({
      fileName: file.fileName,
      fileSrcPath: file.fileSrcPath,
      filePath: file.filePath,
      filePdfPath: file.filePdfPath,
      fileContentKeyword: file.fileContentKeyword,
      fileColor: file.fileColor,
      fileId: file.fileId,
      fileSize: file.fileSize,
      fileLength: file.fileLength,
      fileWidth: file.fileWidth,
      designInfo: file.designInfo,
      thumbBase64: file.thumbBase64,
      typesetNo: file.typesetNo,
      originalFileId: file.originalFileId
    })
  })
}

function getWidgetsGroupByMaterial(widgetsAll) {
  const widgets = widgetsAll
    .map((i) => {
      return {
        widget: i,
        material: i.erpAttrsList?.find(
          (attr) => attr.flowProductAttrTypeFrom === KEY_TYPE_ENUM.FROM_MK
        )
      }
    })
    .filter((i) => i.material)

  const group = groupBy(widgets, (i) => {
    return JSON.parse(i.material.flowProductSelectedAttrValue)[0]
      .origin_material_sku_code
  })

  return Object.values(group).map((i) => {
    return {
      list: i,
      materialName: JSON.parse(i[0].material.flowProductSelectedAttrValue)[0]
        .material_sku_name
    }
  })
}

watch(
  () => modelForm,
  () => {
    setTypesetName()
  },
  { deep: true }
)

function formatValue(val, d = '-') {
  return val ? `${d}${val}` : ''
}

function setTypesetName() {
  const group = widgetsGroup.value.find(
    (group) => group.materialName === selectGroup.value
  )

  const name = `${formatValue(modelForm.typesetNo, '')}${formatValue(modelForm.materialId)}${formatValue(modelForm.length)}${formatValue(modelForm.width, 'x')}${
    group
      ? formatValue(
          uniq(
            group.ref.getSelectionRows().map((i) => i.widget.flowProductName)
          )
        ) + '合拼'
      : ''
  }${formatValue(modelForm.craft ? modelForm.craft : '')}${formatValue(modelForm.remark)}`

  emit('set-typeset-name', name || '未命名', props.index)
}

function handleSelectChange(group, val) {
  if (selected.value) {
    const isCurrentGroup = group.materialName === selectGroup.value
    if (!isCurrentGroup) return
    const widgets = group.ref.getSelectionRows()
    crafts.value = uniq(
      widgets
        .map((widget) =>
          widget.widget.erpAttrsList.map((attr) =>
            attr.erpCraftList?.map((craft) => craft.craftAttrName)
          )
        )
        .flat(2)
        .filter(Boolean)
    )
  } else {
    // 未选中时清除选中 selectGroup
    if (
      !group.ref.getSelectionRows().length &&
      selectGroup.value === group.materialName
    ) {
      selectGroup.value = ''
      modelForm.materialId = ''
      props.file.widget = ''
      setTypesetName()
    }

    if (!group.ref.getSelectionRows().length) return

    selectGroup.value = group.materialName
    modelForm.materialId = group.materialName
    props.file.widget = selectGroup.value
    setTypesetName()

    widgetsGroup.value.forEach((groupItem) => {
      if (groupItem.materialName !== group.materialName) {
        groupItem?.ref.clearSelection()
      }
    })
  }
  selected.value = false
}

function handleSelectGroupChange() {
  selected.value = true
  props.file.widget = selectGroup.value
  widgetsGroup.value.forEach((group) => {
    group?.ref.clearSelection()
  })
  const group = widgetsGroup.value.find(
    (group) => group.materialName === selectGroup.value
  )
  group?.ref.toggleAllSelection()

  modelForm.materialId = selectGroup.value
  setTypesetName()
}

async function init() {
  getConfig()

  setForm(props.file.form ?? {})

  selectFiles.value = props.file.file ?? null

  setFiles(props.file.form?.typesettingNewFileList ?? [])
  Object.assign(props.file, {
    widget: selectGroup.value,
    file: route.name !== 'BgjFlows' ? selectFiles.value : props.file.file,
    typesettingNewFileList: typesettingNewFileList,
    form: modelForm
  })
  widgetsGroup.value = widgetsGroup.value.length
    ? widgetsGroup.value
    : getWidgetsGroupByMaterial(props.widgets)
  if (route.name !== 'BgjFlows') {
    widgetsGroup.value.forEach((val) => {
      val.list.forEach((item) => {
        item.widget.widgetCountEachTypesetting = 1
      })
    })
  }
  modelForm.timg = props.imgSrc
  if (route.name === 'BgjFlows' && props.file?.file?.name) {
    let str = props.file.file.name

    nextTick(() => {
      setFormData(str)
      if (modelForm.materialId) {
        selectGroup.value = modelForm.materialId
        handleSelectGroupChange()
      }
    })
  }
  const [err, res] = await to(OutgoAPI.getMerchantMainList({ merchantType: 0 }))
  supplyList.value = res.data

  if (window.QObject) {
    isQt.value = true
  } else {
    isQt.value = false
  }

  if (isQt.value) {
    new QWebChannel(qt.webChannelTransport, function (channel) {
      // 获取Python端注册的名为 'pyBridge' 的对象
      window.pyBridge = channel.objects.pyBridge
      // 找到按钮并添加点击事件监听器

      window.getData = async (fileNameArr, fileName, path) => {
        const res = await TypesettingNewAPI.getProductByDesignFileName({
          designFileName: fileNameArr
        })
        if (res.code == 200) {
          emit('setData', res.data, fileName, props.index, fileNameArr, path)
          setFormData(fileName)
        }
      }
      window.setTimg = async (base64) => {
        setTimg(base64)
      }
    })
  }
}
const exportSelection = () => {
  if (isQt.value) {
    window.pyBridge.on_web_button_clicked(
      JSON.stringify({
        event: 'importTypesettingFiles',
        data: modelForm.typesetNo
      })
    )
    return
  }
  // 创建文件选择器
  const input = document.createElement('input')
  input.type = 'file'
  input.multiple = true // 允许多选
  input.accept = '.pdf' // 设置可接受的文件类型

  // 添加change事件监听器
  input.addEventListener('change', async (event) => {
    let files = Array.from(event.target.files)
    if (!files.length) return
    const uniqueFiles = Array.from(new Set(files.map((file) => file.name))).map(
      (name) => files.find((file) => file.name === name)
    )
    files = uniqueFiles
    console.log(files)
    try {
      // 处理每个文件
      // 使用Set根据文件名去重

      let arr = files.map((i) => {
        let array = i.name.split('.')
        array.pop()
        return array.join('.')
      })

      const res = await TypesettingNewAPI.getProductByDesignFileName({
        designFileName: arr
      })

      if (res.code == 200) {
        emit('setData', res.data, null, null, arr)
      }
    } catch (error) {
    } finally {
      // 使用完后删除input元素
      input.remove()
    }
  })

  // 触发文件选择
  input.click()
}

const setFormData = (str) => {
  console.log(str, 888888)
  // let str='20251203-2003-10丝亮银不干胶-[模切,覆亮膜,模切成型,]-350X315-实数125张 损耗100张共225张-☆加急件 - 王 精英刀版-專板-5款 【模切成型-背刀】'
  selectGroup.value = null
  let arr = str.split('-')
  let length = arr[4].split('X')[0]
  let width = arr[4].split('X')[1]
  modelForm.typesetNo = arr[0] + '-' + arr[1]
  modelForm.materialId = arr[2]
  modelForm.length = length
  modelForm.width = width

  // 移除首尾的中括号和逗号

  modelForm.craft = ['印刷版']
  // 从字符串中提取“损耗”后面跟的数字
  changeRemark()
  const lossMatch = str.match(/损耗(\d+)张/)
  if (lossMatch && lossMatch[1]) {
    modelForm.waste = Number(lossMatch[1])
  }
  const lossMatch2 = str.match(/共(\d+)张/)
  if (lossMatch2 && lossMatch2[1]) {
    modelForm.total = Number(lossMatch2[1])
  }
  let num = 0
  const lossMatch3 = str.match(/实数(\d+)张/)
  if (lossMatch3 && lossMatch3[1]) {
    num = Number(lossMatch3[1])
  }
  widgetsGroup.value.forEach((group) => {
    group.ref.clearSelection()
    group.list.forEach((item) => {
      if (item.widget.planCount === -1) {
        item.widget.widgetCountEachTypesetting = Math.ceil(
          Number(item.widget.flow.productMain.productRealNum) / num
        )
      } else {
        item.widget.widgetCountEachTypesetting = Math.ceil(
          Number(item.widget.planCount) / num
        )
      }
    })
  })
}
// 将 base64 字符串转换为二进制 Blob 对象
function base64ToBlob(base64) {
  const arr = base64.split(',')
  // 兼容数据头不存在或格式不规范的情况，默认使用'image/png'
  let mime = 'image/png'
  if (arr[0] && arr[0].indexOf(':') > -1 && arr[0].indexOf(';') > -1) {
    const match = arr[0].match(/:(.*?);/)
    if (match && match[1]) {
      mime = match[1]
    }
  }
  const bstr = atob(arr[1] || arr[0])
  let n = bstr.length
  const u8arr = new Uint8Array(n)
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n)
  }
  return new Blob([u8arr], { type: mime })
}

const setTimg = async (base64) => {
  // 假设图片类型均为png。可根据实际需求调整扩展名或从base64中解析
  const blob = base64ToBlob(base64)
  // 创建File对象以及提供文件名，如果后台有需求可以传递File对象，否则可直接传Blob对象
  const file = new File([blob], 'image.png', { type: blob.type })
  // 确保传递的是二进制文件
  const formData = new FormData()
  formData.append('files', file)
  const [err, res] = await to(
    request({
      url: '/permission-api/common/uploads',
      method: 'POST',
      data: formData
    })
  )
  if (res.code == 200) {
    modelForm.timg = res.urls
    emit('setImg', res.urls)
  }
}
</script>
<style scoped>
:deep(.el-table .cell) {
  box-sizing: border-box;
  line-height: 23px;
  overflow: hidden;
  overflow-wrap: break-word;
  padding: 0 2px !important;
  text-overflow: ellipsis;
  white-space: normal;
}
:deep(.el-table--default .cell) {
  padding: 0 2px !important;
  display: flex;
  justify-content: center;
}
</style>
