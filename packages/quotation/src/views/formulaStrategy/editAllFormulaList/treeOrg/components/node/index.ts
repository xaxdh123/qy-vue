// 功能插件
import log from '../../utils/log'
import focus from '../../directives/focus'
import { vShow, h, resolveDirective, withDirectives, ref } from 'vue'
import type { DirectiveArguments } from 'vue'
import type { INode } from '../../utils/types'
import vDraggable from '../../directives/v-draggable'
import { ElTooltip } from 'element-plus'

const EVENTS = {
  onClick: 'onNodeClick',
  onDblclick: 'onNodeDblclick',
  onContextmenu: 'onNodeContextmenu',
  onMouseenter: 'onNodeMouseenter',
  onMouseleave: 'onNodeMouseleave'
}

function createListener(handler: any, node: INode) {
  if (typeof handler === 'function') {
    return function (e: MouseEvent) {
      const target = e.target as HTMLElement
      if (target.className.indexOf('org-tree-node-btn') > -1) return
      handler(e, node)
    }
  }
}
// 判断是否叶子节点
const isLeaf = (data: INode, prop: string, lazy: boolean) => {
  const hasChild = Array.isArray(data[prop]) && data[prop].length > 0
  return (!hasChild && !lazy) || data.isLeaf
}

// 创建 node 节点
export const renderNode = (h: any, data: INode, context: any): any => {
  const { attrs } = context
  const cls = ['tree-org-node']
  const childNodes = []
  const { expand, children, id } = data
  // 如果是叶子节点则追加leaf事件
  if (isLeaf(data, 'children', attrs.lazy)) {
    cls.push('is-leaf')
  } else if (attrs.collapsable && expand) {
    // 追加是否展开class
  }
  if (data.moving) {
    cls.push('tree-org-node__moving')
  }
  if (data.label == '暂无数据' || data.label == '暂无实际入参') {
    cls.push('unMoving')
  }

  

  const renderLabelInstance = renderLabel(h, data, context)

  // 渲染label块
  childNodes.push(renderLabelInstance)
  if (!attrs.collapsable || expand) {
    childNodes.push(renderChildren(h, children, context))
  }
  return withDirectives(
    h(
      'div',
      {
        class: cls,
        key: id,
        'data-list': JSON.stringify(data['$$data'])
      },
      childNodes
    ),
    [[vShow, !data.hidden]]
  )
}

// 创建展开折叠按钮
export const renderBtn = (h: any, node: INode, context: any) => {
  const { attrs } = context
  const expandHandler = attrs.onOnExpand
  const cls = ['tree-org-node__expand']
  if (node.expand) {
    cls.push('expanded')
  }
  const children = []
  if (context.slots.expand) {
    children.push(context.slots.expand({ node }))
  } else {
    children.push(h('span', { class: 'tree-org-node__expand-btn' }))
  }
  return h(
    'span',
    {
      class: cls,
      id: `expand${node.id}`,
      onMousedown: (e: MouseEvent) => {
        e.stopPropagation()
      },
      onDblclick: (e: MouseEvent) => {
        e.stopPropagation()
      },
      onClick: (e: MouseEvent) => {
        e.stopPropagation()
        expandHandler && expandHandler(e, node)
      }
    },
    children
  )
}

// 创建 label 节点
export const renderLabel = (h: any, node: INode, context: any) => {
  const { attrs } = context
  const defaultProps = attrs.props
  const renderContent = attrs.renderContent
  // const { directives } = context.data
  const { label } = node

  const childNodes = []
  if (context.slots.default) {
    childNodes.push(context.slots.default({ node }))
  } else if (typeof renderContent === 'function') {
    log.warning(
      'scoped-slot header is easier to use. We recommend users to use scoped-slot header.'
    )
    const vnode = renderContent(h, node)
    vnode && childNodes.push(vnode)
  } else {
    let formatStr = ''
    if (
      label != 'undefined' &&
      !label?.includes('暂无') &&
      (node.type == 'formulaCombinationVOList' ||
        node.type == 'actuallyInput' ||
        node.type == 'rangeVOList' ||
        node.type == 'selfDefineConfigList' ||
        node.type == 'formModelVOList' ||
        node.type == 'formVOList' ||
        node.type == 'GC_FP_FORMULA' ||
        node.type == 'GC_NOR_PARAM' ||
        node.type == 'GC_FP_RANGE' ||
        node.type == 'GC_FP_FUNCTION' ||
        node.type == 'GC_FP_MODEL' ||
        node.type == 'GC_FP_FORM')
    ) {
      if (
        node.children &&
        node.children.length > 0 &&
        !node.children[0].label.includes('暂无')
      ) {
        node.children.forEach((child, index) => {
          formatStr += child.label
          if (
            (node.type == 'GC_NOR_PARAM' || node.type == 'actuallyInput') &&
            index < node.children.length - 1
          ) {
            formatStr += ','
          }
        })
      }
    }

    const tooltipRef = ref(null)
    childNodes.push(
      h(
        'div',
        {
          class: 'tree-org-node__text moveable',
          onClick: () => {
            if (tooltipRef.value) {
              tooltipRef.value.hide()
            }
          }
        },
        [
          node.$$data.type === 'symbol' || label?.includes('暂无')
            ? h('div', label)
            : h(
                ElTooltip,
                {
                  content:
                    node.$$data.typeName +
                    (formatStr ? `：(${formatStr})` : ''),
                  placement: 'bottom',
                  effect: 'dark',
                  'show-after': 500,
                  ref: tooltipRef // 将 ref 绑定到 ElTooltip
                },
                {
                  default: () => h('div', label)
                }
              )
        ]
      )
    )
  }
  if (attrs.collapsable && !isLeaf(node, 'children', attrs.lazy)) {
    childNodes.push(renderBtn(h, node, context))
  }

  const cls = ['tree-org-node__inner']
  let { labelStyle, labelClassName, selectedClassName, selectedKey } = attrs
  if (typeof labelClassName === 'function') {
    labelClassName = labelClassName(node)
  }

  labelClassName && cls.push(labelClassName)
  node.className && cls.push(node.className)
  // add selected class and key from props
  if (typeof selectedClassName === 'function') {
    selectedClassName = selectedClassName(node)
  }
  if (selectedKey !== undefined) {
    selectedKey = Array.isArray(selectedKey) ? selectedKey : [selectedKey]
  }

  selectedClassName &&
    selectedKey &&
    selectedKey.includes(node.id) &&
    cls.push(selectedClassName)

  const nodeLabelClass = ['tree-org-node__content']
  if (node.$$root) {
    nodeLabelClass.push(`is-root_${attrs.suffix}`)
  }
  if (!node.label) {
    nodeLabelClass.push('is-empty')
  }
  if (node.$$focused) {
    nodeLabelClass.push('is-edit')
  }

  const cloneDirs = <DirectiveArguments>[]

  // event handlers
  const NODEEVENTS = {}
  for (const EKEY in EVENTS) {
    if (Object.prototype.hasOwnProperty.call(EVENTS, EKEY)) {
      const EVENT = EVENTS[EKEY]
      const handler = attrs[EVENT]
      if (handler) {
        NODEEVENTS[EKEY] = createListener(handler, node)
      }
    }
  }
  const vFocus = resolveDirective('focus')
  const directives = <DirectiveArguments>[[vShow, node.$$focused]]
  if (vFocus) {
    directives.push([vFocus, node.$$focused])
  }

  return h(
    'div',
    {
      class: nodeLabelClass,
      id: `node${node.id}`
    },
    [
      withDirectives(
        h(
          'div',
          {
            class: cls,
            style: node.style ? node.style : labelStyle,
            ...NODEEVENTS
          },
          childNodes
        ),
        cloneDirs
      )
    ]
  )
}

// 创建 node 子节点
export const renderChildren = (h: any, list: any, context: any) => {
  const { attrs } = context

  if (Array.isArray(list) && list.length) {
    const children = list
      .filter((item) => !item.$$hidden)
      .map((item) => {
        return renderNode(h, item, context)
      })
    const draggableOptions = attrs.draggableOptions || {}
    const dataList = JSON.stringify(list.map((item) => item.$$data))
    return withDirectives(
      h(
        'div',
        {
          class: 'tree-org-node__children',
          'data-group': attrs.groupId || 'default-group', // 这里要给 groupId，否则会警告
          'data-list': dataList
        },
        children
      ),
      [
        [
          vDraggable,
          {
            options: draggableOptions
          }
        ]
      ]
    )
  }
  return ''
}

export const TreeOrgNode = (props: any, context: any) => {
  if (!props.data || Object.keys(props.data).length === 0) return ''
  props.data.$$root = !props.isClone
  return renderNode(h, props.data, context)
}

TreeOrgNode.directives = {
  // 自定义指令
  focus,
  draggable: vDraggable
}

export default TreeOrgNode
