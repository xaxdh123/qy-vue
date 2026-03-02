export const SELECT_TYPES = {
  /**
   * 竖向选择
   */
  vertical: [-1, 2],
  /**
   * 横向选择
   */
  horizontal: [0, 1],
  /**
   * 单选
   */
  single: [-1, 0],
  /**
   * 多选
   */
  multi: [1, 2]
}

export const PARAMS_LABEL = {
  /**
   * 父级对象
   */
  PARENT: Symbol('__PARENT'),
  /**
   * 产品原模型
   */
  MODEL: '__model',
  /**
   * 属性原模型
   */
  ATTR_MODEL: Symbol('ATTR_MODEL'),
  /**
   * 属性的初始化标识
   */
  INITED: Symbol('__INITED'),
  /**
   * 属性差异对比
   */
  ATTR_DIFF: Symbol('ATTR_DIFF')
}

export const KEY_TYPE_ENUM = {
  INTEGER: 'GC-INTEGER',
  TEXT: 'GC-TEXT',
  SINGLE_LIST: 'GC-SINGLE-LIST',
  FROM_ATTRS: 'GC-FROM-ATTRS',
  FROM_MK: 'GC-FROM-MK',
  FROM_PRODUCT: 'GC-FROM-PRODUCT',
  FROM_CRAFT: 'GC-FROM-CRAFT'
}

export const EMITTER_EVENTS = {
  PROPRIETARY_ATTR_INPUT_CONFIRM: 'proprietaryAttrInputConfirm',
  ATTRIBUTE_CHANGE: 'attributeChange',
  CRAFT_CHANGE: 'craftChange',
  REMARK_CHANGE: 'remarkChange',
  RESET_ALL_WIDGET_VALUE: 'resetAllWidgetValue',
  PROPRIETARY_ATTR_INPUT_KEYDOWN: 'proprietaryAttrInputKeydown',
  READY: 'ready',
  _CHILD_EXPAND: '_childExpand',
  _PROPRIETARY_ATTR_INPUT_VALUE_CHANGE: '_PROPRIETARY_ATTR_INPUT_VALUE_CHANGE',
  _CLEAR_PROPRIETARY_ATTR_INPUT_VALUE: '_CLEAR_PROPRIETARY_ATTR_INPUT_VALUE',
  /**
   * 内部事件：重置所有组件数据
   */
  _RESET_ALL_WIDGET_VALUE: '_resetAllWidgetValue',
  /**
   * 设置attrInput值
   */
  _SET_VALUE_REMARK: '_setValueRemark',
  _SET_VALUE: '_setValue',
  _SET_DATA: '_setData',
  _PROPRIETARY_ATTR_INPUT_FOCUS: '_proprietaryAttrInputFocus',
  _SET_PROPRIETARY_ATTR_INPUT_VALUE: '_set_proprietary_attr_input_value'
}

export const PRODUCT_VIEW = {
  /**
   * 扁平化视图
   */
  FLAT: 'flat',
  /**
   * 弹窗视图
   */
  POPOVER: 'popover'
}

export const ATTR_VALUE_CHANGE_TYPE = {
  PROPRIETARY_ATTR_CHANGE: 'proprietaryAttrChange',
  MATERIAL_ATTR_CHANGE: 'materialAttrChange'
}

export const productInjectSymbol = Symbol('productInjectSymbol')
export const sizeInjectSymbol = Symbol('sizeInjectSymbol')
export const fromformPopupSymbol = Symbol('fromformPopupSymbol')
export const isFromformSymbol = Symbol('isFromformSymbol')
export const craftSortNoSymbol = Symbol('craftSortNo')
